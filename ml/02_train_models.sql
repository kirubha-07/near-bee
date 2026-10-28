-- =============================================================================
-- Near-Bee Hyperlocal Demand Analytics
-- Step 2: Model Training via BigQuery ML
-- Models Trained:
--   1. Model A: Linear Regression Baseline (LINEAR_REG)
--   2. Model B: Gradient Boosted Trees (BOOSTED_TREE_REGRESSOR)
--   3. Model C: Univariate / Multivariant Time Series (ARIMA_PLUS)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Model A: Linear Regression
-- Fast, interpretable linear baseline predicting daily bookings
-- -----------------------------------------------------------------------------
CREATE OR REPLACE MODEL `${PROJECT_ID}.nearbee.model_linear_reg`
OPTIONS(
    model_type = 'LINEAR_REG',
    input_label_cols = ['total_bookings'],
    l1_reg = 0.1,
    l2_reg = 0.1,
    max_iterations = 20,
    data_split_method = 'NO_SPLIT'
) AS
SELECT
    district,
    service_group,
    month,
    is_weekend,
    total_bookings
FROM `${PROJECT_ID}.nearbee.features_daily_demand`
WHERE split_label = 'TRAIN';


-- -----------------------------------------------------------------------------
-- Model B: Boosted Tree Regressor
-- Captures non-linear interactions between festivals (months), weekends, and districts
-- -----------------------------------------------------------------------------
CREATE OR REPLACE MODEL `${PROJECT_ID}.nearbee.model_boosted_tree`
OPTIONS(
    model_type = 'BOOSTED_TREE_REGRESSOR',
    input_label_cols = ['total_bookings'],
    max_iterations = 50,
    tree_method = 'HIST',
    subsample = 0.85,
    learn_rate = 0.08,
    data_split_method = 'NO_SPLIT'
) AS
SELECT
    district,
    service_group,
    month,
    is_weekend,
    total_bookings
FROM `${PROJECT_ID}.nearbee.features_daily_demand`
WHERE split_label = 'TRAIN';


-- -----------------------------------------------------------------------------
-- Model C: Time-Series Forecasting with ARIMA_PLUS
-- Automatically detects trend, holiday spikes, and weekly seasonality
-- -----------------------------------------------------------------------------
CREATE OR REPLACE MODEL `${PROJECT_ID}.nearbee.model_arima_plus`
OPTIONS(
    model_type = 'ARIMA_PLUS',
    time_series_timestamp_col = 'booking_timestamp',
    time_series_data_col = 'daily_total_demand',
    time_series_id_col = 'service_group',
    horizon = 30,
    auto_arima = TRUE,
    data_frequency = 'DAILY',
    clean_spikes_and_dips = TRUE
) AS
SELECT
    booking_timestamp,
    service_group,
    daily_total_demand
FROM `${PROJECT_ID}.nearbee.features_timeseries_daily`
WHERE booking_timestamp < '2025-10-01 00:00:00 UTC';
