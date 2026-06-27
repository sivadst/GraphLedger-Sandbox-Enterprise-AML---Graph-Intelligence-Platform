import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to GraphLedger Sandbox API"}

def test_get_stats():
    response = client.get("/api/stats")
    assert response.status_code == 200
    data = response.json()
    assert "total_transactions" in data
    assert "total_customers" in data
    assert "total_fraud_alerts" in data

def test_get_transactions():
    response = client.get("/api/transactions?limit=5")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) <= 5

def test_execute_query():
    # Test valid query
    response = client.post("/api/query", json={"query": "SELECT * FROM banks LIMIT 1"})
    assert response.status_code == 200
    data = response.json()
    assert "columns" in data
    assert "rows" in data

    # Test invalid query (non-select)
    response = client.post("/api/query", json={"query": "DELETE FROM banks"})
    assert response.status_code == 400
    assert "Only SELECT queries are allowed" in response.json()["detail"]
