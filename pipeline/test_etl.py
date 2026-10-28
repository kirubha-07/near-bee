"""
Unit and Integration Tests for Near-Bee ETL Pipeline.
Validates deduplication, schema normalization, imputation rules, and daily demand aggregations.
"""

import pytest
import numpy as np
import pandas as pd
from pipeline.etl import transform, CATEGORY_BASE_PRICES


@pytest.fixture
def sample_raw_df():
    """Create a controlled sample dataset with intentional dirty patterns."""
    return pd.DataFrame([
        # Row 1: Valid clean completed booking (Food)
        {
            "booking_id": "b001",
            "booking_date": "2025-05-10",  # Saturday
            "state": "Karnataka",
            "district": "Bengaluru",
            "service_category": "Cook Service",
            "service_group": "Food",
            "provider_id": "prov_ben_01",
            "customer_id": "cust_101",
            "booking_value_inr": 450.0,
            "status": "completed",
            "rating": 5.0,
            "response_time_mins": 12.0,
            "is_weekend": 1,
            "month": 5,
        },
        # Row 2: Duplicate of b001
        {
            "booking_id": "b001",
            "booking_date": "2025-05-10",
            "state": "Karnataka",
            "district": "Bengaluru",
            "service_category": "Cook Service",
            "service_group": "Food",
            "provider_id": "prov_ben_01",
            "customer_id": "cust_101",
            "booking_value_inr": 450.0,
            "status": "completed",
            "rating": 5.0,
            "response_time_mins": 12.0,
            "is_weekend": 1,
            "month": 5,
        },
        # Row 3: Dirty casing, dirty whitespace, cancelled booking (Water)
        {
            "booking_id": "b002",
            "booking_date": "2025-05-10",
            "state": "  tamil nadu ",
            "district": "  chennai  ",
            "service_category": "water tank cleaning",
            "service_group": "Other",  # Deliberately mismatched group, should become 'Water'
            "provider_id": "prov_che_01",
            "customer_id": None,  # Missing customer
            "booking_value_inr": None,  # Missing price, should impute 1250.0
            "status": "CANCELLED",
            "rating": 4.0,  # Should be cleared since it was cancelled
            "response_time_mins": 75.0,  # Delayed response
            "is_weekend": 0,
            "month": 5,
        },
        # Row 4: Same date & district as b002, completed (Water)
        {
            "booking_id": "b003",
            "booking_date": "2025-05-10",
            "state": "Tamil Nadu",
            "district": "Chennai",
            "service_category": "Water Tank Cleaning",
            "service_group": "Water",
            "provider_id": "prov_che_02",
            "customer_id": "cust_102",
            "booking_value_inr": 1300.0,
            "status": "completed",
            "rating": 4.5,
            "response_time_mins": None,  # Missing response time
            "is_weekend": 1,
            "month": 5,
        },
        # Row 5: Different service category (Other)
        {
            "booking_id": "b004",
            "booking_date": "2025-05-11",
            "state": "Kerala",
            "district": "Kochi",
            "service_category": "Pest Control",
            "service_group": "Other",
            "provider_id": "prov_koc_01",
            "customer_id": "cust_103",
            "booking_value_inr": 850.0,
            "status": "pending",
            "rating": None,
            "response_time_mins": 20.0,
            "is_weekend": 1,
            "month": 5,
        },
    ])


def test_deduplication(sample_raw_df):
    """Verify that duplicate booking IDs are removed."""
    clean_df, _ = transform(sample_raw_df)
    assert len(clean_df) == 4
    assert clean_df["booking_id"].duplicated().sum() == 0


def test_casing_and_whitespace_normalization(sample_raw_df):
    """Verify that district, state, and status strings are cleaned and canonicalized."""
    clean_df, _ = transform(sample_raw_df)
    row_b002 = clean_df[clean_df["booking_id"] == "b002"].iloc[0]

    assert row_b002["district"] == "Chennai"
    assert row_b002["state"] == "Tamil Nadu"
    assert row_b002["service_category"] == "Water Tank Cleaning"
    assert row_b002["service_group"] == "Water"  # Corrected from raw 'Other'
    assert row_b002["status"] == "cancelled"


def test_null_imputation(sample_raw_df):
    """Verify missing values are imputed according to documented rules."""
    clean_df, _ = transform(sample_raw_df)
    row_b002 = clean_df[clean_df["booking_id"] == "b002"].iloc[0]
    row_b003 = clean_df[clean_df["booking_id"] == "b003"].iloc[0]

    # customer_id imputation
    assert row_b002["customer_id"] == "cust_unknown"

    # booking_value_inr imputation from category base price
    assert row_b002["booking_value_inr"] == CATEGORY_BASE_PRICES["Water Tank Cleaning"]

    # Cancelled rating must be NaN
    assert np.isnan(row_b002["rating"])

    # response_time_mins should be imputed with non-null value
    assert not np.isnan(row_b003["response_time_mins"])


def test_derived_features(sample_raw_df):
    """Verify calendar and operational derived columns."""
    clean_df, _ = transform(sample_raw_df)
    row_b001 = clean_df[clean_df["booking_id"] == "b001"].iloc[0]
    row_b002 = clean_df[clean_df["booking_id"] == "b002"].iloc[0]

    # Saturday is weekend
    assert row_b001["is_weekend"] == 1
    assert row_b001["day_of_week"] == "Saturday"

    # Response time delayed flag (>30 mins)
    assert row_b001["is_delayed_response"] == 0  # 12 mins
    assert row_b002["is_delayed_response"] == 1  # 75 mins

    # Realized revenue (0.0 for cancelled)
    assert row_b001["revenue_realized"] == 450.0
    assert row_b002["revenue_realized"] == 0.0


def test_daily_demand_aggregation(sample_raw_df):
    """Verify accuracy of aggregated metrics in daily_demand_df."""
    _, daily_df = transform(sample_raw_df)

    # Check required columns
    expected_cols = [
        "booking_date", "service_group", "district", "state", "total_bookings",
        "completed_bookings", "cancelled_bookings", "cancellation_rate",
        "total_revenue", "avg_rating", "is_weekend", "month"
    ]
    for col in expected_cols:
        assert col in daily_df.columns, f"Missing column {col} in daily_demand_df"

    # Check Chennai Water Tank Cleaning on 2025-05-10 (has 2 bookings: 1 completed @1300, 1 cancelled)
    chennai_water = daily_df[
        (daily_df["booking_date"] == "2025-05-10") &
        (daily_df["district"] == "Chennai") &
        (daily_df["service_group"] == "Water")
    ]
    assert len(chennai_water) == 1
    row = chennai_water.iloc[0]
    assert row["total_bookings"] == 2
    assert row["completed_bookings"] == 1
    assert row["cancelled_bookings"] == 1
    assert row["cancellation_rate"] == 0.5
    assert row["total_revenue"] == 1300.0  # Only completed booking revenue
    assert row["avg_rating"] == 4.5


def test_empty_dataframe():
    """Verify transform handles empty input gracefully without errors."""
    empty_df = pd.DataFrame()
    clean_df, daily_df = transform(empty_df)
    assert clean_df.empty
    assert daily_df.empty
    assert "total_bookings" in daily_df.columns
