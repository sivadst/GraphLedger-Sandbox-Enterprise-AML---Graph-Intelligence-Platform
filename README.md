# GraphLedger Sandbox

An enterprise-grade AI-powered financial crime detection platform and synthetic data sandbox.

## Overview
GraphLedger Sandbox is an interactive financial intelligence platform that generates a synthetic financial network and allows investigators to detect suspicious transaction patterns using graph analytics and AI-assisted investigations. 

## Features
- **Transaction Graph:** Force-directed network graph visualizing users, merchants, and transactions.
- **Fraud Detection:** Hidden fraud patterns (Smurfing, Circular Transfers, Star Topologies) injected into normal synthetic data.
- **AI Investigation Assistant:** Simulated streaming AI analysis of entities to suggest evidence, confidence scores, and remediation steps.
- **Investigation Dashboard:** High-level metrics on transaction volumes, active cases, and risk distribution.
- **Query Console:** Built-in Monaco editor for safe, read-only SQL querying against the internal database.
- **Entity Explorer:** Detailed views of customers and merchants including their recent transaction histories and risk scores.

## Tech Stack
- **Frontend:** Next.js 15, React 19, TailwindCSS, shadcn/ui, Cytoscape.js, Recharts, Monaco Editor
- **Backend:** Python 3.12, FastAPI, NetworkX, Pandas, SQLite
- **Deployment:** Docker & Docker Compose

## Getting Started

### Manual Setup
**Backend:**
1. \`cd backend\`
2. \`pip install -r requirements.txt\`
3. \`python -m uvicorn main:app --port 8000\`

**Frontend:**
1. \`cd frontend\`
2. \`npm install\`
3. start the Next.js app on port 3000
