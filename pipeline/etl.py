"""
ETL Pipeline for Near-Bee Hyperlocal Booking Data.
Provides pure transformation logic, schema normalization, anomaly cleansing,
and aggregated daily demand generation for Cloud Analytics and BigQuery ML.
"""

import os
from typing import Tuple
import numpy as np
import pandas as pd

# Canonical service pricing map for imputation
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

# Canonical state-district hierarchy from src/lib/locations.ts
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
    """
    Pure transformation function for raw bookings data.

    Cleansing Rules:
    1. Deduplication: Drops exact duplicates and duplicate booking_ids (retaining first occurrence).
    2. Casing & Whitespace: Trims all text columns and maps to canonical title-casing.
    3. Date Normalization: Converts booking_date to standard YYYY-MM-DD string and validates bounds.
    4. Categorization: Re-evaluates service_group (Food, Water, Other) strictly based on canonical category.
    5. Missing Value Imputation:
       - customer_id: Imputed with 'cust_unknown'
       - response_time_mins: Imputed with district-level median (or platform median of 18 mins)
       - booking_value_inr: Imputed with canonical category base price
       - rating: Retained as NaN for non-completed bookings; completed records imputed with category median
    6. Derived Features:
       - day_of_week: Full name of day (e.g. 'Saturday')
       - is_delayed_response: Binary flag (1 if response_time_mins > 30 else 0)
       - revenue_realized: booking_value_inr for 'completed' bookings, 0.0 for cancelled/pending

    Aggregation:
    - Produces daily_demand_df grouped by (booking_date, service_group, district) with demand and revenue KPIs.

    Returns:
        (clean_bookings_df, daily_demand_df)
    """
    if df.empty:
        empty_clean = pd.DataFrame(columns=[
            "booking_id", "booking_date", "state", "district", "service_category",
            "service_group", "provider_id", "customer_id", "booking_value_inr",
            "status", "rating", "response_time_mins", "is_weekend", "month",
            "day_of_week", "is_delayed_response", "revenue_realized"
        ])
        empty_daily = pd.DataFrame(columns=[
            "booking_date", "service_group", "district", "state", "total_bookings",
            "completed_bookings", "cancelled_bookings", "cancellation_rate",
            "total_revenue", "avg_rating", "is_weekend", "month"
        ])
        return empty_clean, empty_daily

    clean = df.copy()

    # Rule 1: Remove exact and ID-based duplicates
    clean = clean.drop_duplicates(subset=["booking_id"], keep="first").reset_index(drop=True)

    # Rule 2: Whitespace and casing normalization
    text_cols = ["booking_id", "state", "district", "service_category", "service_group", "status", "customer_id"]
    for col in text_cols:
        if col in clean.columns:
            clean[col] = clean[col].astype(str).str.strip()

    # Canonical district and state resolution
    def resolve_district_state(row):
        d_raw = str(row.get("district", "")).lower()
        if d_raw in CANONICAL_DISTRICTS:
            return CANONICAL_DISTRICTS[d_raw]
        # Fallback to title case
        return row.get("district", "Unknown").title(), row.get("state", "Unknown").title()

    resolved = clean.apply(resolve_district_state, axis=1)
    clean["district"] = [r[0] for r in resolved]
    clean["state"] = [r[1] for r in resolved]

    # Canonical service category resolution
    category_lookup = {k.lower(): k for k in CATEGORY_BASE_PRICES.keys()}
    clean["service_category"] = clean["service_category"].apply(
        lambda s: category_lookup.get(str(s).lower(), str(s).title())
    )

    # Rule 4: Canonical service group assignment
    def assign_group(cat: str) -> str:
        if cat == "Cook Service":
            return "Food"
        elif cat == "Water Tank Cleaning":
            return "Water"
        return "Other"

    clean["service_group"] = clean["service_category"].apply(assign_group)

    # Status validation and normalization
    clean["status"] = clean["status"].str.lower()
    clean["status"] = clean["status"].apply(lambda s: s if s in VALID_STATUSES else "pending")

    # Rule 3: Date Parsing and Calendar Derivations
    clean["parsed_date"] = pd.to_datetime(clean["booking_date"], errors="coerce")
    # Drop rows where date could not be parsed
    clean = clean.dropna(subset=["parsed_date"]).copy()
    clean["booking_date"] = clean["parsed_date"].dt.strftime("%Y-%m-%d")
    clean["month"] = clean["parsed_date"].dt.month
    clean["is_weekend"] = clean["parsed_date"].dt.weekday.isin([5, 6]).astype(int)
    clean["day_of_week"] = clean["parsed_date"].dt.day_name()

    # Rule 5: Missing value imputations
    # Customer ID imputation
    clean["customer_id"] = clean["customer_id"].replace(["nan", "None", ""], np.nan)
    clean["customer_id"] = clean["customer_id"].fillna("cust_unknown")

    # Booking value imputation based on service category base price
    clean["booking_value_inr"] = pd.to_numeric(clean["booking_value_inr"], errors="coerce")
    for cat, base_p in CATEGORY_BASE_PRICES.items():
        mask = (clean["service_category"] == cat) & (clean["booking_value_inr"].isna())
        clean.loc[mask, "booking_value_inr"] = base_p
    # Generic fallback
    clean["booking_value_inr"] = clean["booking_value_inr"].fillna(500.0).round(2)

    # Response time imputation (median per district)
    clean["response_time_mins"] = pd.to_numeric(clean["response_time_mins"], errors="coerce")
    district_medians = clean.groupby("district")["response_time_mins"].transform("median")
    clean["response_time_mins"] = clean["response_time_mins"].fillna(district_medians).fillna(18.0).round(1)

    # Rating handling
    clean["rating"] = pd.to_numeric(clean["rating"], errors="coerce")
    # Non-completed bookings should not have ratings
    clean.loc[clean["status"] != "completed", "rating"] = np.nan
    # Completed bookings missing rating imputed with category median
    completed_cat_medians = clean[clean["status"] == "completed"].groupby("service_category")["rating"].transform("median")
    clean.loc[clean["status"] == "completed", "rating"] = clean.loc[clean["status"] == "completed", "rating"].fillna(completed_cat_medians).fillna(4.5).round(1)

    # Rule 6: Derived columns
    clean["is_delayed_response"] = (clean["response_time_mins"] > 30.0).astype(int)
    clean["revenue_realized"] = np.where(clean["status"] == "completed", clean["booking_value_inr"], 0.0)

    # Drop temporary parsing column
    clean = clean.drop(columns=["parsed_date"]).reset_index(drop=True)

    # ================= DAILY DEMAND AGGREGATION =================
    agg_spec = {
        "booking_id": "count",
        "revenue_realized": "sum",
        "rating": lambda x: float(np.nanmean(x)) if not x.dropna().empty else 0.0,
        "is_weekend": "first",
        "month": "first",
        "state": "first",
    }

    # Grouping key
    grp = clean.groupby(["booking_date", "service_group", "district"])

    # Base aggregate
    daily = grp.agg(agg_spec).reset_index()
    daily.rename(columns={
        "booking_id": "total_bookings",
        "revenue_realized": "total_revenue",
        "rating": "avg_rating",
    }, inplace=True)

    # Status counts per group
    completed_s = clean[clean["status"] == "completed"].groupby(["booking_date", "service_group", "district"])["booking_id"].count()
    cancelled_s = clean[clean["status"] == "cancelled"].groupby(["booking_date", "service_group", "district"])["booking_id"].count()

    daily = daily.set_index(["booking_date", "service_group", "district"])
    daily["completed_bookings"] = completed_s
    daily["cancelled_bookings"] = cancelled_s
    daily["completed_bookings"] = daily["completed_bookings"].fillna(0).astype(int)
    daily["cancelled_bookings"] = daily["cancelled_bookings"].fillna(0).astype(int)

    # Calculated rates
    daily["cancellation_rate"] = (daily["cancelled_bookings"] / daily["total_bookings"]).round(4)
    daily["total_revenue"] = daily["total_revenue"].round(2)
    daily["avg_rating"] = daily["avg_rating"].round(2)

    daily = daily.reset_index()

    # Reorder daily demand columns
    daily = daily[[
        "booking_date", "service_group", "district", "state", "total_bookings",
        "completed_bookings", "cancelled_bookings", "cancellation_rate",
        "total_revenue", "avg_rating", "is_weekend", "month"
    ]].sort_values(by=["booking_date", "district", "service_group"]).reset_index(drop=True)

    return clean, daily


def main():
    root = os.path.dirname(os.path.dirname(__file__))
    raw_path = os.path.join(root, "data", "raw", "bookings.csv")
    out_dir = os.path.join(root, "data", "processed")
    os.makedirs(out_dir, exist_ok=True)

    if not os.path.exists(raw_path):
        raise FileNotFoundError(f"Raw dataset not found at {raw_path}. Run generate_dataset.py first.")

    print(f"[*] Reading raw bookings from {raw_path}...")
    raw_df = pd.read_csv(raw_path)
    print(f"[+] Loaded raw dataset: {len(raw_df):,} rows")

    clean_df, daily_df = transform(raw_df)

    clean_path = os.path.join(out_dir, "clean_bookings.csv")
    daily_path = os.path.join(out_dir, "daily_demand.csv")

    clean_df.to_csv(clean_path, index=False)
    daily_df.to_csv(daily_path, index=False)

    print(f"[+] Cleaned transactions: {len(clean_df):,} rows -> {clean_path}")
    print(f"[+] Aggregated daily demand: {len(daily_df):,} rows -> {daily_path}")
    print("\n--- Daily Demand Sample ---")
    print(daily_df.head(5))


if __name__ == "__main__":
    main()
