import sqlite3
import os

DB_PATH = "graphledger.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        name TEXT,
        country TEXT,
        account_age_days INTEGER,
        risk_score REAL
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS merchants (
        id TEXT PRIMARY KEY,
        name TEXT,
        category TEXT,
        country TEXT,
        risk_score REAL
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS banks (
        id TEXT PRIMARY KEY,
        name TEXT,
        country TEXT
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        source_id TEXT,
        target_id TEXT,
        amount REAL,
        currency TEXT,
        date TEXT,
        device_id TEXT,
        ip_address TEXT,
        is_fraud INTEGER,
        fraud_pattern TEXT,
        FOREIGN KEY(source_id) REFERENCES customers(id),
        FOREIGN KEY(target_id) REFERENCES merchants(id)
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS alerts (
        id TEXT PRIMARY KEY,
        entity_id TEXT,
        alert_type TEXT,
        description TEXT,
        severity TEXT,
        created_at TEXT
    )
    ''')
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized.")
