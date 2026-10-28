# Near-Bee: Hyperlocal Home Services Marketplace & Cloud Analytics

Near-Bee is a full-stack, multi-sided hyperlocal home services platform built with TanStack Start, React 19, Vite, and Supabase, augmented with an end-to-end data analytics and machine learning pipeline on **Google Cloud Platform (GCP)**.

---

## 1. Problem Statement

> **"Demand forecasting for hyperlocal home services (with focus on Food: home cooks, and Water: water-tank cleaning) across districts of Tamil Nadu, Karnataka and Kerala, so providers and the platform can plan supply and reduce unfulfilled bookings."**

In urban centres, home-services marketplaces experience severe localized imbalances:

- **Food (`Cook Service`)**: Demand surges sharply on weekends and major cultural festivals (Pongal in TN, Onam in Kerala, Diwali).
- **Water (`Water Tank Cleaning`)**: Demand spikes drastically during summer pre-monsoon heatwaves (March to May) and post-monsoon sanitization windows.
- **Provider Latency & Cancellations**: Prolonged provider response times (>30 minutes) correlate with cancellation rates exceeding 50%, resulting in unfulfilled orders and revenue loss.

By streaming booking transactions to Google Cloud Storage, running serverless ETL transformations, and executing **BigQuery ML** forecasting models, Near-Bee enables dynamic provider scheduling and supply optimization.

---

## 2. End-to-End Cloud Architecture

```
[Near-Bee Marketplace] ---> [Google Cloud Storage]
(TanStack + Supabase)         (gs://nearbee-raw-bookings/)
                                       |
                                       v
                              [Cloud Functions 2nd Gen]
                              (Event-driven Python 3.11 ETL)
                                       |
                                       v
                             [Google BigQuery]
                             - nearbee.bookings_clean
                             - nearbee.daily_demand
                                       |
                   +-------------------+-------------------+
                   |                                       |
                   v                                       v
          [BigQuery ML Models]                   [Looker Studio Dashboard]
          - Model A: LINEAR_REG                  - Demand Heatmaps
          - Model B: BOOSTED_TREE_REGRESSOR      - 30-Day Forecast Trends
          - Model C: ARIMA_PLUS (30-day forecast)- Cancellation Risk KPIs
                   |                                       |
                   +-------------------+-------------------+
                                       |
                                       v
                         [Admin Analytics Portal]
                         (Embedded in Near-Bee App)
```

Detailed architectural diagrams and component specifications are available in [docs/architecture.md](docs/architecture.md).

---

## 3. Project Directory Structure

```text
├── .github/workflows/
│   ├── ci.yml                     # Continuous Integration: Lint, Pytest, Docker Build
│   └── deploy-function.yml        # Continuous Deployment: GCF 2nd Gen deployment
├── cloud_function/
│   ├── main.py                    # GCS Event-triggered Cloud Function (2nd Gen)
│   └── requirements.txt           # Cloud Function dependencies
├── data/
│   ├── raw/                       # Staging directory for generated raw bookings CSV
│   └── processed/                 # Staging directory for cleaned transactions & demand
├── docs/
│   └── architecture.md            # Comprehensive architecture documentation & Mermaid diagram
├── ml/
│   ├── 01_create_features.sql     # BQML feature engineering and train/eval splits
│   ├── 02_train_models.sql        # Linear Regression, Boosted Trees, ARIMA+ training
│   ├── 03_evaluate.sql            # Evaluation comparison matrix (MAE, RMSE, R2)
│   ├── 04_forecast.sql            # 30-day forward forecast and scenario predictions
│   └── README.md                  # BigQuery ML documentation & execution runbook
├── pipeline/
│   ├── generate_dataset.py        # Synthetic dataset generator (~12,000 rows with anomalies)
│   ├── etl.py                     # Pure transform() function & batch CLI
│   └── test_etl.py                # Pytest unit and integration test suite
├── src/                           # Near-Bee web application (TanStack Start + Supabase)
├── supabase/                      # Database initialization (setup.sql schema, RLS policies, and seed data)
├── Dockerfile                     # Multi-stage production container build (Bun + Slim runtime)
├── docker-compose.yml             # Local containerized orchestration
├── run-project.sh                 # Local developer launch script
├── SECURITY_NOTES.md              # Security audit findings, exposed keys, and remediation
└── package.json                   # Web application dependencies & scripts
```

---

## 4. How to Run Each Stage

### Prerequisites

- Python 3.10+ with `pandas`, `numpy`, and `pytest`.
- Node.js 20+ or Bun runtime (for web frontend).
- Google Cloud SDK (`gcloud` CLI) authenticated to your GCP project.

---

### Stage 1: Generate Synthetic Dataset

Generates 12,000+ booking transactions covering 12 months with realistic seasonal spikes (summer water tank cleaning, festive home cooks) and intentional data quality anomalies:

```bash
python pipeline/generate_dataset.py
```

Output: `data/raw/bookings.csv`

---

### Stage 2: Run & Test ETL Transformation

Execute the unit and integration tests to verify deduplication, casing normalization, and daily demand aggregations:

```bash
# Run test suite
python -m pytest pipeline/test_etl.py -v

# Run local batch ETL
python pipeline/etl.py
```

Outputs:

- `data/processed/clean_bookings.csv`
- `data/processed/daily_demand.csv`

---

### Stage 3: Serverless Cloud Function (GCS $\rightarrow$ BigQuery)

Deploy the 2nd Gen Cloud Function to ingest raw CSVs landing in Cloud Storage:

```bash
gcloud functions deploy nearbee-csv-etl \
  --gen2 \
  --runtime=python311 \
  --region=asia-south1 \
  --source=cloud_function \
  --entry-point=process_gcs_csv \
  --trigger-event-filters="type=google.cloud.storage.object.v1.finalized" \
  --trigger-event-filters="bucket=YOUR_GCS_BUCKET_NAME" \
  --set-env-vars="GCP_PROJECT=YOUR_PROJECT_ID,BQ_DATASET=nearbee,TABLE_CLEAN_BOOKINGS=bookings_clean,TABLE_DAILY_DEMAND=daily_demand" \
  --memory=512Mi \
  --timeout=120s
```

---

### Stage 4: BigQuery ML Training & Forecasting

Execute the SQL pipeline sequentially in the BigQuery Console:

1. `ml/01_create_features.sql`: Partitions features into train/test sets and creates daily time series.
2. `ml/02_train_models.sql`: Trains Linear Regression, Boosted Trees, and ARIMA+ models.
3. `ml/03_evaluate.sql`: Generates comparison metrics (MAE, RMSE, $R^2$).
4. `ml/04_forecast.sql`: Generates 30-day demand forecast (`nearbee.forecast_30_days`).

Refer to [ml/README.md](ml/README.md) for detailed model parameters and interpretation.

---

### Stage 5: Containerization & Web Application

Run the marketplace web application inside Docker:

```bash
# Build and run with Docker Compose
docker compose up --build -d

# Or run locally via Bun / Node
bun install
bun run dev
```

The application will be live at `http://localhost:3000`.

---

## 5. CI/CD & GitHub Secrets Configuration

The repository includes automated CI/CD workflows:

- `.github/workflows/ci.yml`: Runs on `push` and `pull_request` to run linters, execute ETL pytest test suites, and build the multi-stage Docker container.
- `.github/workflows/deploy-function.yml`: Manual workflow dispatch to deploy the Cloud Function to GCP.

### Required GitHub Repository Secrets & Variables

To enable automated CI and GCP deployment, configure the following in **Settings > Secrets and variables > Actions**:

#### Repository Secrets (`secrets.*`):

- `GCP_PROJECT_ID`: Your Google Cloud Project ID (e.g., `nearbee-analytics`).
- `GCP_SA_KEY`: Service Account JSON key with `Cloud Functions Admin`, `Storage Object Viewer`, and `BigQuery Data Editor` roles.
- `GCS_INGESTION_BUCKET`: The GCS bucket name receiving booking CSVs.

#### Repository Variables (`vars.*`):

Client-side `VITE_*` environment variables are baked into static assets during `docker build`:

- `VITE_SUPABASE_URL`: Your Supabase Project URL (e.g., `https://xyz.supabase.co`).
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase Anon/Publishable Key.
- `VITE_SUPABASE_PROJECT_ID`: Your Supabase Project reference ID.
- `VITE_LOOKER_EMBED_URL`: (Optional) URL for the embedded Google Looker Studio dashboard.

#### Building Docker Locally:

```bash
docker build -t near-bee \
  --build-arg VITE_SUPABASE_URL="https://your-project.supabase.co" \
  --build-arg VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-key" \
  --build-arg VITE_SUPABASE_PROJECT_ID="your-project-id" \
  --build-arg VITE_LOOKER_EMBED_URL="https://lookerstudio.google.com/embed/..." \
  .
```

---

## 6. Security & Hardening Notes

Please review [SECURITY_NOTES.md](SECURITY_NOTES.md) for critical security audit findings:

- `.env` has been added to `.gitignore` to prevent secret leakage.
- Admin sign-in backdoor alias and fake secret key field were permanently removed from `src/routes/auth.admin-signin.tsx`.
- Historical secrets committed in initial Git history must be rotated in the Supabase Dashboard.

---

## 7. Supabase Setup for Fresh Project

Follow these steps to connect Near-Bee to a fresh Supabase project:

### Step 1: Create a Supabase Project

1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Note your **Project Reference ID**, **Project URL**, **Anon/Publishable Key**, and **Service Role Key** (under **Project Settings > API**).

### Step 2: Run the Setup SQL Schema

1. Open your Supabase project dashboard and navigate to the **SQL Editor**.
2. Open [supabase/setup.sql](supabase/setup.sql) from this repository.
3. Paste the contents into the SQL Editor and click **Run**.
4. This script sets up:
   - Extensions (`uuid-ossp`, `pgcrypto`) and the `private` schema.
   - Custom ENUM types (`app_role`, `provider_status`, `booking_status`, `invoice_status`, `complaint_status`).
   - Tables with Row-Level Security: `profiles`, `user_roles`, `service_categories`, `providers`, `bookings`, `invoices`, `reviews`, `complaints`, `provider_gallery`.
   - Security helper functions (`private.has_role`) and triggers (`handle_new_user`, `update_updated_at_column`).
   - Storage buckets (`avatars`, `id-proofs`, `gallery`) and storage security policies.
   - Seed data for all 30 canonical service categories with default base prices.

### Step 3: Configure Authentication Settings in Supabase Dashboard

1. **URL Configuration** (**Authentication > URL Configuration**):
   - **Site URL**: `http://localhost:3000` (or your production URL).
   - **Redirect URLs**:
     - `http://localhost:3000/**`
     - `http://localhost:3000/dashboard`
     - `http://localhost:3000/auth/user-signin`
     - `http://localhost:3000/auth/provider-signin`
     - `https://your-domain.com/**` (for production)
2. **Email Auth** (**Authentication > Providers > Email**):
   - Enable Email provider.
   - (Optional for development) Toggle off **Confirm email** if you want immediate logins without email verification links.
3. **Google OAuth** (**Authentication > Providers > Google**) *(Optional)*:
   - Enable Google provider, and supply your Google Cloud OAuth Client ID and Secret if you want Google Sign-In enabled.

### Step 4: Configure Local `.env`

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your Supabase credentials:

```dotenv
# Client-side (Vite)
VITE_SUPABASE_PROJECT_ID="your-project-id"
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-key"
VITE_LOOKER_EMBED_URL="https://lookerstudio.google.com/embed/..."

# Server-side (Node / Nitro SSR)
SUPABASE_PROJECT_ID="your-project-id"
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_PUBLISHABLE_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

### Step 5: Create Your Admin Account

1. Start the app (`bun run dev`) and register an account at `http://localhost:3000/auth/user-signup` (or invite a user directly via the Supabase Auth dashboard).
2. Open [supabase/make_admin.sql](supabase/make_admin.sql).
3. Replace `'YOUR_EMAIL_HERE'` with your registered email address.
4. Run the script in the **Supabase SQL Editor**.
5. You can now log into the admin portal at `/auth/admin-signin`.

### Step 6: Provider Onboarding & Approval Flow

1. Service providers register at `/auth/provider-signup` and submit their service category, experience, ID proof, and photo.
2. New provider accounts are saved with `status = 'pending'` for security.
3. An administrator can review and approve provider applications via the Admin Dashboard at `/admin/providers` (or run `UPDATE public.providers SET status = 'approved' WHERE id = '...';`).
4. Once approved, the provider can sign in at `/auth/provider-signin` and begin receiving booking requests.

