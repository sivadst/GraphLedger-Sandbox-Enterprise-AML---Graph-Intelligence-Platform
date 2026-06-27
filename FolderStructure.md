# Folder Structure

```
GraphLedger Sandbox/
├── backend/                  # Python API and AI Simulation Engine
│   ├── ai_service.py         # Simulates LLM analysis and report generation
│   ├── analytics.py          # NetworkX graph analysis logic
│   ├── database.py           # SQLite schema and initialization
│   ├── generator.py          # Synthetic data and fraud ring generator
│   ├── main.py               # FastAPI application and route definitions
│   └── requirements.txt      # Python dependencies
├── frontend/                 # Next.js Application
│   ├── public/               # Static assets
│   └── src/
│       ├── app/              # Next.js App Router (pages)
│       │   ├── alerts/       # Investigation Timeline
│       │   ├── graph/        # Cytoscape integration
│       │   ├── query/        # Monaco SQL Editor
│       │   ├── settings/     # Dataset Regeneration & Exports
│       │   └── transactions/ # Filterable Table View
│       ├── components/       # Reusable React/shadcn UI components
│       └── lib/              # Utility functions
├── docker-compose.yml        # Orchestration
└── README.md                 # Project Overview
```
