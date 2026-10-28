"""
Synthetic Dataset Generator for Near-Bee Hyperlocal Services.
Generates realistic 12-month booking transactions across Tamil Nadu, Karnataka, and Kerala.
Domain focus: Food (Cook Service) and Water (Water Tank Cleaning).
Includes realistic temporal/seasonal dynamics and deliberate data quality anomalies for ETL.
"""

import os
import random
import uuid
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

# Fix seed for reproducible datasets
RANDOM_SEED = 42
random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)

# Geographic mappings aligned with src/lib/locations.ts
DISTRICTS = {
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],
    "Karnataka": ["Bengaluru", "Mysuru"],
    "Kerala": ["Kochi", "Thiruvananthapuram"],
}

# Population weights for district sampling
DISTRICT_WEIGHTS = {
    "Bengaluru": 0.28,
    "Chennai": 0.24,
    "Coimbatore": 0.12,
    "Kochi": 0.10,
    "Thiruvananthapuram": 0.08,
    "Madurai": 0.07,
    "Mysuru": 0.06,
    "Salem": 0.05,
}

# Service categories aligned with src/lib/services.ts
SERVICES = {
    "Cook Service": {"group": "Food", "base_price": 450, "price_std": 80, "weight": 0.22},
    "Water Tank Cleaning": {"group": "Water", "base_price": 1250, "price_std": 200, "weight": 0.18},
    "House Cleaning": {"group": "Other", "base_price": 550, "price_std": 90, "weight": 0.12},
    "Bathroom Deep Cleaning": {"group": "Other", "base_price": 750, "price_std": 110, "weight": 0.08},
    "Pest Control": {"group": "Other", "base_price": 850, "price_std": 130, "weight": 0.07},
    "Pet Care": {"group": "Other", "base_price": 380, "price_std": 60, "weight": 0.06},
    "Movers & Packers": {"group": "Other", "base_price": 1600, "price_std": 300, "weight": 0.05},
    "Car Washing": {"group": "Other", "base_price": 320, "price_std": 50, "weight": 0.06},
    "Housekeeping": {"group": "Other", "base_price": 520, "price_std": 70, "weight": 0.05},
    "Laundry & Ironing": {"group": "Other", "base_price": 270, "price_std": 40, "weight": 0.04},
    "Plant Maintenance": {"group": "Other", "base_price": 320, "price_std": 45, "weight": 0.04},
    "Home Organizing": {"group": "Other", "base_price": 480, "price_std": 65, "weight": 0.03},
}

# Helper reverse lookup for State given District
DISTRICT_TO_STATE = {}
for state, dist_list in DISTRICTS.items():
    for d in dist_list:
        DISTRICT_TO_STATE[d] = state


def generate_synthetic_bookings(target_clean_rows: int = 10000) -> pd.DataFrame:
    """Generate raw bookings dataset with realistic patterns and intentional dirty rows."""
    start_date = datetime(2025, 1, 1)
    end_date = datetime(2025, 12, 31)
    total_days = (end_date - start_date).days + 1

    # Pool of simulated customer and provider IDs
    customers = [f"cust_{i:04d}" for i in range(1, 1200)]
    providers = {
        d: [f"prov_{d[:3].lower()}_{i:03d}" for i in range(1, 45)]
        for d in DISTRICT_WEIGHTS.keys()
    }

    records = []
    service_names = list(SERVICES.keys())
    dist_names = list(DISTRICT_WEIGHTS.keys())
    dist_probs = [DISTRICT_WEIGHTS[d] for d in dist_names]

    # Generate daily bookings across 365 days
    current_date = start_date
    while current_date <= end_date:
        month = current_date.month
        weekday = current_date.weekday()
        is_weekend = 1 if weekday in (5, 6) else 0

        # Base bookings per day ~25-30
        daily_base = 27

        # Day-of-week multiplier: weekends surge +35%
        weekend_mult = 1.35 if is_weekend else 1.0

        # Monthly seasonal multipliers:
        # Festive months (Oct/Nov Diwali, Jan Pongal, Aug/Sep Onam)
        festival_mult = 1.0
        if month in (10, 11):
            festival_mult = 1.30
        elif month in (1, 8, 9):
            festival_mult = 1.18

        expected_bookings_today = int(np.random.poisson(daily_base * weekend_mult * festival_mult))

        for _ in range(expected_bookings_today):
            district = np.random.choice(dist_names, p=dist_probs)
            state = DISTRICT_TO_STATE[district]

            # Service selection with seasonal adjustments
            service_probs = []
            for s_name in service_names:
                w = SERVICES[s_name]["weight"]
                # Summer spike for Water Tank Cleaning (March - May)
                if s_name == "Water Tank Cleaning" and month in (3, 4, 5):
                    w *= 2.8
                # Festival & Weekend surge for Cook Service
                elif s_name == "Cook Service":
                    if is_weekend:
                        w *= 1.45
                    if month in (1, 8, 9, 10, 11):
                        w *= 1.35
                service_probs.append(w)
            
            # Normalize probabilities
            total_w = sum(service_probs)
            service_probs = [p / total_w for p in service_probs]

            chosen_service = np.random.choice(service_names, p=service_probs)
            svc_meta = SERVICES[chosen_service]
            service_group = svc_meta["group"]

            # Response time (minutes)
            # Log-normal distribution: typical is 10-25 mins, occasionally longer
            resp_time = int(np.clip(np.random.lognormal(mean=2.8, sigma=0.65), 3, 180))

            # Cancellation probability strongly correlated with slow response time
            if resp_time > 60:
                cancel_prob = 0.55
                pending_prob = 0.05
            elif resp_time > 30:
                cancel_prob = 0.25
                pending_prob = 0.08
            else:
                cancel_prob = 0.06
                pending_prob = 0.04

            status_roll = random.random()
            if status_roll < cancel_prob:
                status = "cancelled"
            elif status_roll < cancel_prob + pending_prob:
                status = "pending"
            else:
                status = "completed"

            # Rating only exists for completed jobs (occasionally missing even if completed)
            if status == "completed":
                # Quick response and food/water services generally get high ratings
                if resp_time < 20:
                    rating = float(np.random.choice([4, 5, 5, 4, 3], p=[0.25, 0.60, 0.10, 0.04, 0.01]))
                else:
                    rating = float(np.random.choice([1, 2, 3, 4, 5], p=[0.10, 0.15, 0.35, 0.30, 0.10]))
            else:
                rating = np.nan

            # Booking value in INR with reasonable variance
            val = float(np.clip(
                np.random.normal(svc_meta["base_price"], svc_meta["price_std"]),
                svc_meta["base_price"] * 0.6,
                svc_meta["base_price"] * 2.2
            ))
            # Round to nearest 10
            val = round(val / 10.0) * 10.0

            customer_id = random.choice(customers)
            provider_id = random.choice(providers[district])

            records.append({
                "booking_id": str(uuid.uuid4())[:8],
                "booking_date": current_date.strftime("%Y-%m-%d"),
                "state": state,
                "district": district,
                "service_category": chosen_service,
                "service_group": service_group,
                "provider_id": provider_id,
                "customer_id": customer_id,
                "booking_value_inr": val,
                "status": status,
                "rating": rating,
                "response_time_mins": resp_time,
                "is_weekend": is_weekend,
                "month": month,
            })

        current_date += timedelta(days=1)

    df = pd.DataFrame(records)

    # Inject dirty data anomalies (~4% total)
    n_rows = len(df)
    dirty_indices = np.random.choice(n_rows, size=int(n_rows * 0.04), replace=False)

    # 1. Dirty casing & whitespace
    casing_idx = dirty_indices[:len(dirty_indices)//3]
    for idx in casing_idx:
        field = random.choice(["district", "service_category", "status"])
        val = str(df.at[idx, field])
        choice = random.choice(["upper", "lower", "whitespace"])
        if choice == "upper":
            df.at[idx, field] = val.upper()
        elif choice == "lower":
            df.at[idx, field] = val.lower()
        else:
            df.at[idx, field] = f"  {val}  "

    # 2. Missing/null values in key columns
    null_idx = dirty_indices[len(dirty_indices)//3 : 2*len(dirty_indices)//3]
    for idx in null_idx:
        field = random.choice(["booking_value_inr", "response_time_mins", "customer_id"])
        df.at[idx, field] = np.nan

    # 3. Duplicate rows (~100 duplicates appended)
    dup_rows = df.sample(n=120, random_state=RANDOM_SEED)
    df = pd.concat([df, dup_rows], ignore_index=True)

    return df


def main():
    output_dir = os.path.join(os.path.dirname(__file__), "..", "data", "raw")
    os.makedirs(output_dir, exist_ok=True)
    csv_path = os.path.join(output_dir, "bookings.csv")

    print("[*] Generating synthetic bookings dataset...")
    df = generate_synthetic_bookings()
    df.to_csv(csv_path, index=False)

    print(f"[+] Dataset written successfully to: {csv_path}")
    print(f"[+] Total rows generated: {len(df):,}")
    print("\n--- Columns & Sample ---")
    print(df.info())
    print("\n--- Service Group Distribution ---")
    print(df["service_group"].value_counts(dropna=False))
    print("\n--- District Distribution ---")
    print(df["district"].str.strip().str.title().value_counts())
    print("\n--- Status Distribution ---")
    print(df["status"].str.strip().str.lower().value_counts(dropna=False))
    print("\n--- Sample 3 Rows ---")
    print(df.head(3))


if __name__ == "__main__":
    main()
