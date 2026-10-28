-- =============================================================================
-- Near-Bee Hyperlocal Demand Analytics
-- Step 4: Inference, 30-Day Time-Series Forecasting, and Scenario Predictions
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. 30-Day Multi-Horizon Demand Forecast (ARIMA_PLUS)
-- Forecasts daily booking demand across Food, Water, and Other service groups
-- with 90% confidence prediction intervals (lower_bound and upper_bound).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE TABLE `${PROJECT_ID}.nearbee.forecast_30_days` AS
SELECT
    service_group,
    forecast_timestamp,
    ROUND(forecast_value, 1) AS predicted_daily_demand,
    ROUND(prediction_interval_lower_bound, 1) AS lower_bound_90_pct,
    ROUND(prediction_interval_upper_bound, 1) AS upper_bound_90_pct
FROM ML.FORECAST(
    MODEL `${PROJECT_ID}.nearbee.model_arima_plus`,
    STRUCT(30 AS horizon, 0.90 AS confidence_level)
)
ORDER BY service_group, forecast_timestamp;


-- -----------------------------------------------------------------------------
-- 2. Scenario-Based District & Service Predictions (Boosted Tree Regressor)
-- Predicts expected daily demand for upcoming operational scenarios
-- e.g. High festival weekend demand for Home Cooks vs Summer Water Tank Cleaning
-- -----------------------------------------------------------------------------
CREATE OR REPLACE TABLE `${PROJECT_ID}.nearbee.scenario_predictions` AS
SELECT
    district,
    service_group,
    month,
    is_weekend,
    ROUND(predicted_total_bookings, 1) AS expected_demand
FROM ML.PREDICT(
    MODEL `${PROJECT_ID}.nearbee.model_boosted_tree`,
    (
        SELECT 'Bengaluru' AS district, 'Food' AS service_group, 10 AS month, 1 AS is_weekend
        UNION ALL
        SELECT 'Chennai' AS district, 'Water' AS service_group, 5 AS month, 0 AS is_weekend
        UNION ALL
        SELECT 'Kochi' AS district, 'Food' AS service_group, 8 AS month, 1 AS is_weekend
        UNION ALL
        SELECT 'Coimbatore' AS district, 'Other' AS service_group, 3 AS month, 0 AS is_weekend
        UNION ALL
        SELECT 'Thiruvananthapuram' AS district, 'Water' AS service_group, 4 AS month, 1 AS is_weekend
    )
);
