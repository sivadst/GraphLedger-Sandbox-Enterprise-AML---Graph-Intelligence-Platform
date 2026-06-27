from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import sqlite3
import os
from database import get_db, DB_PATH
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import json
import asyncio
from ai_service import generate_ai_report
from generator import generate_all
from analytics import build_graph
import networkx as nx
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.path.exists(DB_PATH):
        print("Database not found. Initializing and generating synthetic data...")
        generate_all()
    else:
        print("Database found. Skipping initial generation.")
    yield

app = FastAPI(title="GraphLedger Sandbox API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to GraphLedger Sandbox API"}

@app.get("/api/stats")
def get_stats():
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) as count FROM transactions")
    total_tx = cursor.fetchone()["count"]
    
    cursor.execute("SELECT COUNT(*) as count FROM transactions WHERE is_fraud=1")
    total_fraud = cursor.fetchone()["count"]
    
    cursor.execute("SELECT COUNT(*) as count FROM customers")
    total_customers = cursor.fetchone()["count"]
    
    conn.close()
    
    return {
        "total_transactions": total_tx,
        "total_fraud_alerts": total_fraud,
        "total_customers": total_customers,
        "active_investigations": total_fraud // 2
    }

@app.get("/api/graph/subset")
def get_graph_subset(limit: int = 150):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT * FROM transactions 
        ORDER BY is_fraud DESC, date DESC 
        LIMIT ?
    """, (limit,))
    
    transactions = [dict(row) for row in cursor.fetchall()]
    
    node_ids = set()
    for tx in transactions:
        node_ids.add(tx["source_id"])
        node_ids.add(tx["target_id"])
        
    nodes = []
    
    for nid in node_ids:
        if nid.startswith("CUST_"):
            cursor.execute("SELECT * FROM customers WHERE id=?", (nid,))
            c = cursor.fetchone()
            if c:
                nodes.append({"data": {"id": nid, "label": c["name"], "type": "customer", "risk_score": c["risk_score"]}})
        elif nid.startswith("MERCH_"):
            cursor.execute("SELECT * FROM merchants WHERE id=?", (nid,))
            m = cursor.fetchone()
            if m:
                nodes.append({"data": {"id": nid, "label": m["name"], "type": "merchant", "risk_score": m["risk_score"]}})
    
    edges = [
        {"data": {
            "id": tx["id"], 
            "source": tx["source_id"], 
            "target": tx["target_id"], 
            "amount": tx["amount"],
            "is_fraud": tx["is_fraud"]
        }} for tx in transactions
    ]
    
    conn.close()
    return {"elements": {"nodes": nodes, "edges": edges}}

@app.get("/api/entities/{entity_id}")
def get_entity(entity_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    data = None
    if entity_id.startswith("CUST_"):
        cursor.execute("SELECT * FROM customers WHERE id=?", (entity_id,))
        row = cursor.fetchone()
        if row: data = dict(row)
    elif entity_id.startswith("MERCH_"):
        cursor.execute("SELECT * FROM merchants WHERE id=?", (entity_id,))
        row = cursor.fetchone()
        if row: data = dict(row)
        
    if not data:
        raise HTTPException(status_code=404, detail="Entity not found")
        
    cursor.execute("""
        SELECT * FROM transactions 
        WHERE source_id=? OR target_id=? 
        ORDER BY date DESC LIMIT 10
    """, (entity_id, entity_id))
    
    data["recent_transactions"] = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    return data

@app.get("/api/transactions")
def get_transactions(limit: int = 50, offset: int = 0):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT * FROM transactions 
        ORDER BY date DESC 
        LIMIT ? OFFSET ?
    """, (limit, offset))
    
    transactions = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return transactions

@app.get("/api/network_analytics")
def get_network_analytics():
    try:
        G = build_graph()
        
        degree_cent = nx.degree_centrality(G)
        pagerank = nx.pagerank(G, weight='weight')
        
        top_degree = sorted(degree_cent.items(), key=lambda x: x[1], reverse=True)[:10]
        top_pagerank = sorted(pagerank.items(), key=lambda x: x[1], reverse=True)[:10]
        
        return {
            "top_degree": [{"id": k, "score": v} for k, v in top_degree],
            "top_pagerank": [{"id": k, "score": v} for k, v in top_pagerank]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class AIRequest(BaseModel):
    entity_id: str

@app.post("/api/ai/investigate")
async def investigate_entity(req: AIRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT is_fraud, fraud_pattern FROM transactions 
        WHERE source_id=? OR target_id=? 
        ORDER BY is_fraud DESC LIMIT 1
    """, (req.entity_id, req.entity_id))
    row = cursor.fetchone()
    conn.close()
    
    context = {}
    if row:
        context["is_fraud"] = bool(row["is_fraud"])
        context["fraud_pattern"] = row["fraud_pattern"]

    async def event_generator():
        yield f"data: {json.dumps({'status': 'Collecting transaction history...'})}\n\n"
        await asyncio.sleep(0.5)
        
        yield f"data: {json.dumps({'status': 'Building relationship graph...'})}\n\n"
        await asyncio.sleep(0.5)
        
        yield f"data: {json.dumps({'status': 'Identifying unusual patterns...'})}\n\n"
        await asyncio.sleep(0.5)
        
        yield f"data: {json.dumps({'status': 'Comparing against known fraud scenarios...'})}\n\n"
        await asyncio.sleep(0.5)
        
        yield f"data: {json.dumps({'status': 'Calculating risk score...'})}\n\n"
        await asyncio.sleep(0.5)
        
        yield f"data: {json.dumps({'status': 'Preparing investigation summary...'})}\n\n"
        
        report = await generate_ai_report(req.entity_id, context)
        yield f"data: {json.dumps({'status': 'complete', 'report': report})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.post("/api/system/regenerate")
def regenerate_dataset():
    try:
        generate_all()
        return {"message": "Dataset regenerated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class QueryRequest(BaseModel):
    query: str

@app.post("/api/query")
def execute_query(req: QueryRequest):
    if not req.query.strip().upper().startswith("SELECT"):
        raise HTTPException(status_code=400, detail="Only SELECT queries are allowed.")
        
    try:
        ro_conn = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
        ro_conn.row_factory = sqlite3.Row
        cursor = ro_conn.cursor()
        
        cursor.execute(req.query)
        columns = [description[0] for description in cursor.description]
        rows = cursor.fetchall()
        
        results = []
        for row in rows:
            results.append(dict(zip(columns, row)))
            
        ro_conn.close()
        return {"columns": columns, "rows": results[:100]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
        
@app.get("/api/timeline/{entity_id}")
def get_timeline(entity_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    events = []
    
    cursor.execute("SELECT id, name FROM customers WHERE id=?", (entity_id,))
    customer = cursor.fetchone()
    if not customer:
        cursor.execute("SELECT id, name FROM merchants WHERE id=?", (entity_id,))
        customer = cursor.fetchone()
        
    if not customer:
        raise HTTPException(status_code=404, detail="Entity not found")

    events.append({
        "id": "evt_create", "title": "Account Created", "date": "2023-01-01T00:00:00Z", 
        "icon": "CheckCircle2", "color": "text-green-500", "bg": "bg-green-500/10"
    })
    
    cursor.execute("""
        SELECT * FROM transactions 
        WHERE source_id=? OR target_id=? 
        ORDER BY date ASC LIMIT 50
    """, (entity_id, entity_id))
    
    txs = cursor.fetchall()
    
    if txs:
        events.append({
            "id": "evt_first_tx", "title": "First Transaction", "date": txs[0]["date"], 
            "icon": "Clock", "color": "text-blue-500", "bg": "bg-blue-500/10"
        })
        
        fraud_txs = [tx for tx in txs if tx["is_fraud"]]
        if fraud_txs:
            first_fraud = fraud_txs[0]
            events.append({
                "id": "evt_fraud_alert", "title": f"High-Risk Alert: {first_fraud['fraud_pattern']}", 
                "date": first_fraud["date"], "icon": "AlertTriangle", "color": "text-red-500", "bg": "bg-red-500/10"
            })
            events.append({
                 "id": "evt_ai_inv", "title": "AI Investigation Completed", 
                 "date": first_fraud["date"], "icon": "Play", "color": "text-purple-500", "bg": "bg-purple-500/10"
            })
            events.append({
                 "id": "evt_sar", "title": "SAR Generated", 
                 "date": first_fraud["date"], "icon": "FileText", "color": "text-orange-500", "bg": "bg-orange-500/10"
            })
    
    conn.close()
    return events
