import sqlite3
import random
import uuid
from datetime import datetime, timedelta
import pandas as pd
from database import get_db, init_db

# Configuration
NUM_CUSTOMERS = 10000
NUM_MERCHANTS = 500
NUM_BANKS = 100
NUM_COUNTRIES = 50
NUM_TRANSACTIONS = 50000

COUNTRIES = [f"Country_{i}" for i in range(1, NUM_COUNTRIES + 1)]
CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD"]
MERCHANT_CATEGORIES = ["Retail", "Electronics", "Travel", "Digital Goods", "Gaming", "Crypto", "Services"]

def calculate_synthetic_risk(account_age_days: int, country: str, is_merchant: bool = False) -> float:
    # Synthetic rule-based risk scoring
    base_risk = 10.0
    
    # Newer accounts are riskier
    if account_age_days < 30:
        base_risk += 40.0
    elif account_age_days < 90:
        base_risk += 20.0
        
    # High risk countries (simulated)
    if country in [COUNTRIES[0], COUNTRIES[10], COUNTRIES[40]]:
        base_risk += 35.0
        
    if is_merchant:
        base_risk += 10.0
        
    # Add some random variance
    variance = random.uniform(-10.0, 10.0)
    final_risk = base_risk + variance
    
    return max(0.0, min(100.0, final_risk))

def generate_base_entities():
    print("Initializing Database...")
    init_db()
    conn = get_db()
    cursor = conn.cursor()

    print(f"Generating {NUM_CUSTOMERS} customers...")
    customers = []
    for i in range(NUM_CUSTOMERS):
        age = random.randint(1, 3650)
        country = random.choice(COUNTRIES)
        risk = calculate_synthetic_risk(age, country, False)
        customers.append((
            f"CUST_{uuid.uuid4().hex[:8]}",
            f"Customer {i}",
            country,
            age,
            round(risk, 2)
        ))
    cursor.executemany("INSERT INTO customers VALUES (?, ?, ?, ?, ?)", customers)

    print(f"Generating {NUM_MERCHANTS} merchants...")
    merchants = []
    for i in range(NUM_MERCHANTS):
        country = random.choice(COUNTRIES)
        risk = calculate_synthetic_risk(365, country, True) # Merchants assumed stable age for now
        merchants.append((
            f"MERCH_{uuid.uuid4().hex[:8]}",
            f"Merchant {i}",
            random.choice(MERCHANT_CATEGORIES),
            country,
            round(risk, 2)
        ))
    cursor.executemany("INSERT INTO merchants VALUES (?, ?, ?, ?, ?)", merchants)

    print(f"Generating {NUM_BANKS} banks...")
    banks = []
    for i in range(NUM_BANKS):
        banks.append((
            f"BANK_{uuid.uuid4().hex[:8]}",
            f"Bank {i}",
            random.choice(COUNTRIES)
        ))
    cursor.executemany("INSERT INTO banks VALUES (?, ?, ?)", banks)

    print(f"Generating {NUM_TRANSACTIONS} base transactions...")
    transactions = []
    customer_ids = [c[0] for c in customers]
    merchant_ids = [m[0] for m in merchants]
    
    start_date = datetime.now() - timedelta(days=30)

    for i in range(NUM_TRANSACTIONS):
        transactions.append((
            f"TXN_{uuid.uuid4().hex[:12]}",
            random.choice(customer_ids),
            random.choice(merchant_ids),
            round(random.uniform(5.0, 5000.0), 2),
            random.choice(CURRENCIES),
            (start_date + timedelta(seconds=random.randint(0, 30*24*60*60))).isoformat(),
            f"DEV_{uuid.uuid4().hex[:6]}",
            f"{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}.{random.randint(1,255)}",
            0,
            None
        ))
    cursor.executemany("INSERT INTO transactions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", transactions)
    
    conn.commit()
    conn.close()
    print("Base entities and transactions generated successfully.")


def inject_fraud_patterns():
    print("Injecting complex fraud patterns...")
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM customers")
    customers = [row['id'] for row in cursor.fetchall()]
    
    cursor.execute("SELECT id FROM merchants")
    merchants = [row['id'] for row in cursor.fetchall()]
    
    transactions = []
    
    # 1. Smurfing
    smurf_merchant = random.choice(merchants)
    smurf_users = random.sample(customers, 20)
    for user in smurf_users:
        for _ in range(5):
            transactions.append((
                f"TXN_{uuid.uuid4().hex[:12]}",
                user,
                smurf_merchant,
                round(random.uniform(10.0, 50.0), 2),
                "USD",
                datetime.now().isoformat(),
                f"DEV_{uuid.uuid4().hex[:6]}",
                "192.168.1.100",
                1,
                "Smurfing"
            ))
            
    # 2. Circular Transfers
    circ_users = random.sample(customers, 5)
    circ_merchants = random.sample(merchants, 2)
    for _ in range(30):
        transactions.append((
            f"TXN_{uuid.uuid4().hex[:12]}",
            random.choice(circ_users),
            random.choice(circ_merchants),
            round(random.uniform(500.0, 2000.0), 2),
            "EUR",
            datetime.now().isoformat(),
            f"DEV_{uuid.uuid4().hex[:6]}",
            "10.0.0.50",
            1,
            "Circular Transfers"
        ))

    # 3. Star Topology
    star_user = random.choice(customers)
    star_merchants = random.sample(merchants, 15)
    for merchant in star_merchants:
        transactions.append((
            f"TXN_{uuid.uuid4().hex[:12]}",
            star_user,
            merchant,
            round(random.uniform(100.0, 500.0), 2),
            "GBP",
            datetime.now().isoformat(),
            f"DEV_{uuid.uuid4().hex[:6]}",
            "172.16.0.10",
            1,
            "Star Topology"
        ))
        
    cursor.executemany("INSERT INTO transactions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", transactions)
    conn.commit()
    conn.close()
    print(f"Injected {len(transactions)} fraudulent transactions.")

def generate_all():
    generate_base_entities()
    inject_fraud_patterns()

if __name__ == "__main__":
    generate_all()
