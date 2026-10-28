# Near-Bee Hyperlocal Demand Forecasting with BigQuery ML

## 1. Overview & Problem Statement

Hyperlocal service marketplaces face sharp demand volatility across micro-markets (districts) and temporal cycles (weekends vs. weekdays, summer vs. monsoon, and regional festivals). Unmet demand leads to unfulfilled bookings and customer churn, while unguided provider dispatch results in idle capacity.

This module implements managed cloud machine learning models in **Google BigQuery ML** to forecast demand (daily bookings) across South Indian districts (Bengaluru, Chennai, Coimbatore, Kochi, etc.) with a focused analysis on:

- **Food (`Cook Service`)**: Highly sensitive to weekends, festivals (Pongal, Onam, Diwali), and holiday periods.
- **Water (`Water Tank Cleaning`)**: Experiences steep seasonal spikes during pre-monsoon summer months (March - May) and post-monsoon hygiene intervals.

---

## 2. Model Architecture & Comparison

| Model                           | BigQuery ML Type         | Target / Objective                   | Key Features Used                                          | Role in Pipeline                                                                              |
| ------------------------------- | ------------------------ | ------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Model A: Linear Baseline**    | `LINEAR_REG`             | Continuous demand (`total_bookings`) | `district`, `service_group`, `month`, `is_weekend`         | Baseline model for benchmarking error and linear trends                                       |
| **Model B: Boosted Tree**       | `BOOSTED_TREE_REGRESSOR` | Continuous demand (`total_bookings`) | `district`, `service_group`, `month`, `is_weekend`         | Captures non-linear regional interactions and seasonal peaks                                  |
| **Model C: Time-Series ARIMA+** | `ARIMA_PLUS`             | Multi-horizon daily demand forecast  | `booking_timestamp`, `daily_total_demand`, `service_group` | Decomposes trend, weekly seasonality, holiday spikes, and generates 30-day forecast intervals |

---

## 3. SQL Pipeline Execution Order

Execute the SQL scripts sequentially in BigQuery Web Console or via the `bq` CLI:

### Step 1: Feature Engineering & Dataset Partitioning

```bash
bq query --use_legacy_sql=false \
  --parameter=PROJECT_ID:STRING:your-gcp-project \
  "$(cat ml/01_create_features.sql)"
```

- Creates `${PROJECT_ID}.nearbee.features_daily_demand` partitioned into `TRAIN` (< Oct 2025) and `EVAL` (>= Oct 2025).
- Creates `${PROJECT_ID}.nearbee.features_timeseries_daily` aggregating daily total demand per service group.

### Step 2: Model Training

```bash
bq query --use_legacy_sql=false \
  --parameter=PROJECT_ID:STRING:your-gcp-project \
  "$(cat ml/02_train_models.sql)"
```

- Trains `nearbee.model_linear_reg` with L1/L2 regularization.
- Trains `nearbee.model_boosted_tree` with histogram-based gradient boosting.
- Fits `nearbee.model_arima_plus` time-series models for each service group.

### Step 3: Model Evaluation & Metric Comparison

```bash
bq query --use_legacy_sql=false \
  --parameter=PROJECT_ID:STRING:your-gcp-project \
  "$(cat ml/03_evaluate.sql)"
```

- Produces a unified comparison table of **Mean Absolute Error (MAE)**, **Root Mean Squared Error (RMSE)**, and **$R^2$ Score** on the unseen evaluation partition.
- Evaluates ARIMA orders ($p, d, q$), Akaike Information Criterion (AIC), and variance.

### Step 4: 30-Day Multi-Horizon Forecasting & Scenarios

```bash
bq query --use_legacy_sql=false \
  --parameter=PROJECT_ID:STRING:your-gcp-project \
  "$(cat ml/04_forecast.sql)"
```

- Populates `nearbee.forecast_30_days` with point predictions and 90% confidence lower/upper prediction intervals.
- Generates `nearbee.scenario_predictions` for operational planning (e.g. festival weekend surge in Bengaluru for Cook Service).

---

## 4. Looker Studio Integration

The outputs of `ml/04_forecast.sql` (`nearbee.forecast_30_days` and `nearbee.daily_demand`) directly power the interactive Google Looker Studio dashboard:

1. **Time-Series Chart**: Actual daily bookings vs. 30-day ARIMA forecast with confidence bands.
2. **District Heatmap**: Daily booking distribution by district and service group.
3. **KPI Scorecards**: Cancellation rate, completed orders, and realized revenue.
