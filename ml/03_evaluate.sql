-- =============================================================================
-- Near-Bee Hyperlocal Demand Analytics
-- Step 3: Model Evaluation & Metric Comparison
-- Computes MAE, RMSE, and R2 across Test Set (EVAL partition)
-- =============================================================================

-- Comparison table across Linear Regression and Boosted Tree Regressor
SELECT
    'Linear Regression Baseline' AS model_name,
    ROUND(mean_absolute_error, 4) AS mae,
    ROUND(mean_squared_error, 4) AS mse,
    ROUND(root_mean_squared_error, 4) AS rmse,
    ROUND(r2_score, 4) AS r2_score
FROM ML.EVALUATE(
    MODEL `${PROJECT_ID}.nearbee.model_linear_reg`,
    (
        SELECT district, service_group, month, is_weekend, total_bookings
        FROM `${PROJECT_ID}.nearbee.features_daily_demand`
        WHERE split_label = 'EVAL'
    )
)

UNION ALL

SELECT
    'Boosted Tree Regressor' AS model_name,
    ROUND(mean_absolute_error, 4) AS mae,
    ROUND(mean_squared_error, 4) AS mse,
    ROUND(root_mean_squared_error, 4) AS rmse,
    ROUND(r2_score, 4) AS r2_score
FROM ML.EVALUATE(
    MODEL `${PROJECT_ID}.nearbee.model_boosted_tree`,
    (
        SELECT district, service_group, month, is_weekend, total_bookings
        FROM `${PROJECT_ID}.nearbee.features_daily_demand`
        WHERE split_label = 'EVAL'
    )
);

-- -----------------------------------------------------------------------------
-- Time-Series Evaluation for ARIMA_PLUS (Seasonality & Trend Metrics)
-- -----------------------------------------------------------------------------
SELECT
    service_group,
    non_seasonal_p,
    non_seasonal_d,
    non_seasonal_q,
    has_drift,
    log_likelihood,
    AIC,
    variance
FROM ML.ARIMA_EVALUATE(MODEL `${PROJECT_ID}.nearbee.model_arima_plus`);
