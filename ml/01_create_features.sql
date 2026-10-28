-- =============================================================================
-- Near-Bee Hyperlocal Demand Analytics
-- Step 1: Feature Engineering & Dataset Split for BigQuery ML
-- Target Problem: Predict daily service demand (total_bookings) across districts
-- Focus Domains: Food (Cooks) and Water (Water Tank Cleaning)
-- =============================================================================

-- 1. Create or replace the modeling feature table
CREATE OR REPLACE TABLE `${PROJECT_ID}.nearbee.features_daily_demand` AS
SELECT
    booking_date,
    district,
    state,
    service_group,
    month,
    is_weekend,
    total_revenue,
    avg_rating,
    cancellation_rate,
    -- Target variable for regression
    total_bookings,
    -- Train/Test partition split: 80% Train (< Oct 2025), 20% Evaluation (>= Oct 2025)
    CASE 
        WHEN booking_date < '2025-10-01' THEN 'TRAIN'
        ELSE 'EVAL'
    END AS split_label
FROM `${PROJECT_ID}.nearbee.daily_demand`;

-- 2. Create the daily time-series aggregation table for ARIMA_PLUS
CREATE OR REPLACE TABLE `${PROJECT_ID}.nearbee.features_timeseries_daily` AS
SELECT
    PARSE_TIMESTAMP('%Y-%m-%d', booking_date) AS booking_timestamp,
    service_group,
    SUM(total_bookings) AS daily_total_demand,
    SUM(total_revenue) AS daily_total_revenue
FROM `${PROJECT_ID}.nearbee.daily_demand`
GROUP BY booking_timestamp, service_group
ORDER BY booking_timestamp ASC;
