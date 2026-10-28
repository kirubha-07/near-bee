# Near-Bee End-to-End Cloud Analytics Architecture

## 1. System Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientApp["Near-Bee Full-Stack Marketplace (TanStack Start + Vite)"]
        UI_User["Customer Portal (Bookings, Reviews, Invoices)"]
        UI_Prov["Provider Portal (Requests, Jobs, Earnings)"]
        UI_Admin["Admin Analytics Portal (Looker Studio Embedded)"]
    end

    subgraph DataGen["Data Ingestion Layer"]
        DB_Supa[("Supabase PostgreSQL\n(Realtime OLTP)")]
        Gen_Script["Synthetic Generator\n(pipeline/generate_dataset.py)"]
        GCS_Bucket[("Google Cloud Storage\ngs://nearbee-raw-bookings/")]
    end

    subgraph ServerlessETL["Serverless Ingestion & ETL"]
        CF_Trigger["GCS Event: object.v1.finalized"]
        CF_Function["Google Cloud Function 2nd Gen\n(cloud_function/main.py)"]
    end

    subgraph DataWarehouse["Google BigQuery Data Warehouse"]
        BQ_Raw["Raw Buffer Table"]
        BQ_Clean[("nearbee.bookings_clean\n(Deduplicated, Cleaned OLAP)")]
        BQ_Demand[("nearbee.daily_demand\n(Aggregated by Date, Group, District)")]
    end

    subgraph ManagedML["BigQuery Machine Learning (BQML)"]
        ML_Features["ml/01_create_features.sql"]
        ML_LinReg["Model A: LINEAR_REG\n(Linear Baseline)"]
        ML_BTree["Model B: BOOSTED_TREE_REGRESSOR\n(Regional Non-linear Interactions)"]
        ML_Arima["Model C: ARIMA_PLUS\n(30-Day Multi-Horizon Seasonality)"]
        ML_Forecast[("nearbee.forecast_30_days\n(Forecasts & 90% Confidence Bounds)")]
        ML_Scenario[("nearbee.scenario_predictions\n(Festival & Summer Scenarios)")]
    end

    subgraph Visualization["Cloud Business Intelligence"]
        Looker["Google Looker Studio Dashboard\n(Demand Heatmaps, Trends, KPIs)"]
    end

    subgraph DevOps["DevOps & Containerization"]
        GH_Repo["GitHub Source Repository"]
        GH_CI["GitHub Actions CI Workflow\n(.github/workflows/ci.yml)"]
        GH_CD["Deploy Cloud Function CD\n(.github/workflows/deploy-function.yml)"]
        Docker_Build["Docker Multi-Stage Container\n(Dockerfile & docker-compose.yml)"]
    end

    %% Flow Connections
    UI_User -->|OLTP Transactions| DB_Supa
    UI_Prov -->|Job State Updates| DB_Supa
    DB_Supa -.->|Scheduled CSV Export| GCS_Bucket
    Gen_Script -->|Raw 12-Month Batch CSV| GCS_Bucket
    GCS_Bucket -->|Cloud Storage Trigger| CF_Trigger
    CF_Trigger --> CF_Function
    CF_Function -->|Clean Transactions| BQ_Clean
    CF_Function -->|Daily Demand Aggregation| BQ_Demand

    BQ_Demand --> ML_Features
    ML_Features --> ML_LinReg
    ML_Features --> ML_BTree
    ML_Features --> ML_Arima

    ML_Arima --> ML_Forecast
    ML_BTree --> ML_Scenario

    BQ_Demand --> Looker
    ML_Forecast --> Looker
    Looker -->|Embedded Iframe| UI_Admin

    GH_Repo --> GH_CI
    GH_Repo --> GH_CD
    GH_CI -->|Lint, Pytest, Docker Build| Docker_Build
    GH_CD -->|gcloud deploy| CF_Function
```

---

## 2. Component Breakdown

### 2.1 Hyperlocal Marketplace Core

- **Customer & Provider Lifecycles**: Customers book services via location filtering (`Tamil Nadu`, `Karnataka`, `Kerala`). Providers manage real-time status (`accepted`, `on_the_way`, `in_progress`, `completed`), view earnings, and submit invoices.
- **Relational Backend**: Hosted Supabase PostgreSQL handles real-time operational transactions, authentication (RBAC), and image storage (ID proofs, avatars, work gallery).

### 2.2 Data Ingestion Layer

- **Raw Transaction Extraction**: Historical or synthetic operational logs are compiled into CSV format with schema `booking_id, booking_date, state, district, service_category, service_group, provider_id, customer_id, booking_value_inr, status, rating, response_time_mins, is_weekend, month`.
- **Google Cloud Storage (GCS)**: Acts as the staging lakehouse buffer at `gs://nearbee-raw-bookings-bucket/`.

### 2.3 Serverless Cloud Function (2nd Gen)

- **Event-Driven Execution**: Triggered automatically upon `google.cloud.storage.object.v1.finalized` events.
- **In-Memory Transformation**:
  - Removes duplicate records.
  - Normalizes district names and states against canonical location hierarchies.
  - Categorizes records into `Food` (Cooks), `Water` (Water Tank Cleaning), and `Other`.
  - Imputes missing prices, ratings, and response times.
  - Aggregates daily demand metrics (total bookings, cancellation rate, realized revenue).
- **Direct BigQuery Ingestion**: Streams output into `nearbee.bookings_clean` and `nearbee.daily_demand`.

### 2.4 BigQuery ML (BQML) Engine

- **`nearbee.model_linear_reg`**: Regularized linear baseline for continuous demand prediction.
- **`nearbee.model_boosted_tree`**: Gradient boosted tree regressor modelling complex non-linear relationships (e.g. festive surges in Bengaluru or monsoon drops).
- **`nearbee.model_arima_plus`**: Automated time-series decomposition modeling weekly periodicity, baseline trends, and holiday spikes, outputting 30-day forward predictions with 90% confidence intervals.

### 2.5 Visualization & Governance

- **Google Looker Studio**: Visualizes historical demand vs. predicted forecasts, district volume distribution, cancellation risk hot-spots, and revenue metrics.
- **Embedded Admin Dashboard**: The Looker Studio report is directly surfaced in the Near-Bee Admin Portal for platform managers.

### 2.6 CI/CD & Containerization

- **Multi-Stage Dockerfile**: Uses Bun for build and a minimal non-root runtime image for deployment.
- **GitHub Actions CI/CD**: Automatically runs linter, executes pytest suites for ETL logic, validates Docker builds, and deploys serverless Cloud Functions.
