"""
Google Cloud Functions (2nd Gen, Python 3.11) Cloud Storage Trigger.
Event-driven serverless ingestion:
1. Triggered on google.cloud.storage.object.v1.finalized (CSV landing in bucket).
2. Streams raw CSV from GCS into memory.
3. Executes Near-Bee ETL transformation and anomaly cleansing.
4. Loads clean transactions into BigQuery `nearbee.bookings_clean`.
5. Loads daily demand aggregations into BigQuery `nearbee.daily_demand`.
"""

import os
import io
import logging
from typing import Tuple
import functions_framework
import numpy as np
import pandas as pd
from google.cloud import storage, bigquery

# Configure structured logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("nearbee-etl-function")

# Cloud Environment Configuration with Sensible Defaults
PROJECT_ID = os.getenv("GCP_PROJECT", os.getenv("GOOGLE_CLOUD_PROJECT", "nearbee-analytics"))
DATASET_ID = os.getenv("BQ_DATASET", "nearbee")
TABLE_CLEAN = os.getenv("TABLE_CLEAN_BOOKINGS", "bookings_clean")
TABLE_DEMAND = os.getenv("TABLE_DAILY_DEMAND", "daily_demand")
WRITE_DISPOSITION = os.getenv("BQ_WRITE_DISPOSITION", "WRITE_TRUNCATE")  # Or WRITE_APPEND

# Domain constants aligned with nearbee application
CATEGORY_BASE_PRICES = {
    "Cook Service": 450.0,
    "Water Tank Cleaning": 1250.0,
    "House Cleaning": 550.0,
    "Bathroom Deep Cleaning": 750.0,
    "Pest Control": 850.0,
    "Pet Care": 380.0,
    "Movers & Packers": 1600.0,
    "Car Washing": 320.0,
    "Housekeeping": 520.0,
    "Laundry & Ironing": 270.0,
    "Plant Maintenance": 320.0,
    "Home Organizing": 480.0,
}

CANONICAL_DISTRICTS = {
    "chennai": ("Chennai", "Tamil Nadu"),
    "coimbatore": ("Coimbatore", "Tamil Nadu"),
    "madurai": ("Madurai", "Tamil Nadu"),
    "salem": ("Salem", "Tamil Nadu"),
    "bengaluru": ("Bengaluru", "Karnataka"),
    "mysuru": ("Mysuru", "Karnataka"),
    "kochi": ("Kochi", "Kerala"),
    "thiruvananthapuram": ("Thiruvananthapuram", "Kerala"),
}

VALID_STATUSES = {"completed", "cancelled", "pending"}


def transform(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Pure transformation and aggregation logic for incoming bookings data."""
    if df.empty:
        return pd.DataFrame(), pd.DataFrame()

    clean = df.copy()

    # 1. Deduplication
    clean = clean.drop_duplicates(subset=["booking_id"], keep="first").reset_index(drop=True)

    # 2. Casing & whitespace normalization
    text_cols = ["booking_id", "state", "district", "service_category", "service_group", "status", "customer_id"]
    for col in text_cols:
        if col in clean.columns:
            clean[col] = clean[col].astype(str).str.strip()

    def resolve_district_state(row):
        d_raw = str(row.get("district", "")).lower()
        if d_raw in CANONICAL_DISTRICTS:
            return CANONICAL_DISTRICTS[d_raw]
        return row.get("district", "Unknown").title(), row.get("state", "Unknown").title()

    resolved = clean.apply(resolve_district_state, axis=1)
    clean["district"] = [r[0] for r in resolved]
    clean["state"] = [r[1] for r in resolved]

    # Service category and group canonicalization
    category_lookup = {k.lower(): k for k in CATEGORY_BASE_PRICES.keys()}
    clean["service_category"] = clean["service_category"].apply(
        lambda s: category_lookup.get(str(s).lower(), str(s).title())
    )

    def assign_group(cat: str) -> str:
        if cat == "Cook Service":
            return "Food"
        elif cat == "Water Tank Cleaning":
            return "Water"
        return "Other"

    clean["service_group"] = clean["service_category"].apply(assign_group)
    clean["status"] = clean["status"].str.lower()
    clean["status"] = clean["status"].apply(lambda s: s if s in VALID_STATUSES else "pending")

    # Date normalization
    clean["parsed_date"] = pd.to_datetime(clean["booking_date"], errors="coerce")
    clean = clean.dropna(subset=["parsed_date"]).copy()
    clean["booking_date"] = clean["parsed_date"].dt.strftime("%Y-%m-%d")
    clean["month"] = clean["parsed_date"].dt.month
    clean["is_weekend"] = clean["parsed_date"].dt.weekday.isin([5, 6]).astype(int)
    clean["day_of_week"] = clean["parsed_date"].dt.day_name()

    # Imputation rules
    clean["customer_id"] = clean["customer_id"].replace(["nan", "None", ""], np.nan).fillna("cust_unknown")

    clean["booking_value_inr"] = pd.to_numeric(clean["booking_value_inr"], errors="coerce")
    for cat, base_p in CATEGORY_BASE_PRICES.items():
        mask = (clean["service_category"] == cat) & (clean["booking_value_inr"].isna())
        clean.loc[mask, "booking_value_inr"] = base_p
    clean["booking_value_inr"] = clean["booking_value_inr"].fillna(500.0).round(2)

    clean["response_time_mins"] = pd.to_numeric(clean["response_time_mins"], errors="coerce")
    district_medians = clean.groupby("district")["response_time_mins"].transform("median")
    clean["response_time_mins"] = clean["response_time_mins"].fillna(district_medians).fillna(18.0).round(1)

    clean["rating"] = pd.to_numeric(clean["rating"], errors="coerce")
    clean.loc[clean["status"] != "completed", "rating"] = np.nan
    completed_medians = clean[clean["status"] == "completed"].groupby("service_category")["rating"].transform("median")
    clean.loc[clean["status"] == "completed", "rating"] = clean.loc[clean["status"] == "completed", "rating"].fillna(completed_medians).fillna(4.5).round(1)

    # Derived fields
    clean["is_delayed_response"] = (clean["response_time_mins"] > 30.0).astype(int)
    clean["revenue_realized"] = np.where(clean["status"] == "completed", clean["booking_value_inr"], 0.0)
    clean = clean.drop(columns=["parsed_date"]).reset_index(drop=True)

    # Aggregated daily demand
    agg_spec = {
        "booking_id": "count",
        "revenue_realized": "sum",
        "rating": lambda x: float(np.nanmean(x)) if not x.dropna().empty else 0.0,
        "is_weekend": "first",
        "month": "first",
        "state": "first",
    }
    grp = clean.groupby(["booking_date", "service_group", "district"])
    daily = grp.agg(agg_spec).reset_index()
    daily.rename(columns={
        "booking_id": "total_bookings",
        "revenue_realized": "total_revenue",
        "rating": "avg_rating",
    }, inplace=True)

    completed_s = clean[clean["status"] == "completed"].groupby(["booking_date", "service_group", "district"])["booking_id"].count()
    cancelled_s = clean[clean["status"] == "cancelled"].groupby(["booking_date", "service_group", "district"])["booking_id"].count()

    daily = daily.set_index(["booking_date", "service_group", "district"])
    daily["completed_bookings"] = completed_s.fillna(0).astype(int)
    daily["cancelled_bookings"] = cancelled_s.fillna(0).astype(int)
    daily["cancellation_rate"] = (daily["cancelled_bookings"] / daily["total_bookings"]).round(4)
    daily["total_revenue"] = daily["total_revenue"].round(2)
    daily["avg_rating"] = daily["avg_rating"].round(2)
    daily = daily.reset_index()

    daily = daily[[
        "booking_date", "service_group", "district", "state", "total_bookings",
        "completed_bookings", "cancelled_bookings", "cancellation_rate",
        "total_revenue", "avg_rating", "is_weekend", "month"
    ]].sort_values(by=["booking_date", "district", "service_group"]).reset_index(drop=True)

    return clean, daily


@functions_framework.cloud_event
def process_gcs_csv(cloud_event):
    """
    Triggered when a file lands in Google Cloud Storage.
    Event payload: CloudEvent format for Storage 2nd Gen triggers.
    """
    event_data = cloud_event.data
    bucket_name = event_data.get("bucket")
    file_name = event_data.get("name")

    logger.info("Processing event for bucket: %s, file: %s", bucket_name, file_name)

    if not file_name or not file_name.endswith(".csv"):
        logger.info("Ignoring non-CSV file: %s", file_name)
        return "Ignored non-CSV file"

    # Avoid infinite loops if written to processed subfolder in same bucket
    if "processed/" in file_name:
        logger.info("Ignoring file in processed directory: %s", file_name)
        return "Ignored processed file"

    storage_client = storage.Client(project=PROJECT_ID)
    bq_client = bigquery.Client(project=PROJECT_ID)

    # 1. Download CSV into memory
    bucket = storage_client.bucket(bucket_name)
    blob = bucket.blob(file_name)
    csv_bytes = blob.download_as_bytes()
    logger.info("Downloaded %d bytes from gs://%s/%s", len(csv_bytes), bucket_name, file_name)

    raw_df = pd.read_csv(io.BytesIO(csv_bytes))
    logger.info("Loaded raw CSV with %d rows", len(raw_df))

    # 2. Run ETL transformation
    clean_df, daily_df = transform(raw_df)
    logger.info("Transform completed: %d clean transactions, %d daily demand rows", len(clean_df), len(daily_df))

    # 3. Load into BigQuery tables
    clean_table_ref = f"{PROJECT_ID}.{DATASET_ID}.{TABLE_CLEAN}"
    demand_table_ref = f"{PROJECT_ID}.{DATASET_ID}.{TABLE_DEMAND}"

    job_config = bigquery.LoadJobConfig(
        write_disposition=getattr(bigquery.WriteDisposition, WRITE_DISPOSITION, bigquery.WriteDisposition.WRITE_TRUNCATE),
        autodetect=True,
    )

    logger.info("Loading clean bookings into BigQuery table: %s", clean_table_ref)
    load_job_clean = bq_client.load_table_from_dataframe(clean_df, clean_table_ref, job_config=job_config)
    load_job_clean.result()  # Wait for table load to complete
    logger.info("Successfully loaded %d rows to %s", len(clean_df), clean_table_ref)

    logger.info("Loading daily demand aggregations into BigQuery table: %s", demand_table_ref)
    load_job_demand = bq_client.load_table_from_dataframe(daily_df, demand_table_ref, job_config=job_config)
    load_job_demand.result()
    logger.info("Successfully loaded %d rows to %s", len(daily_df), demand_table_ref)

    return f"Successfully processed {file_name}: {len(clean_df)} clean, {len(daily_df)} demand records loaded."
