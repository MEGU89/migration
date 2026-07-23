# AI-Assisted Database Migration Intelligence Prototype

Working prototype for MSSQL-to-MSSQL known database migration intelligence. The operator provides source and target connection strings in the UI, tests both connections, discovers schemas, reviews mappings, and runs validation/dry-run/prototype migration actions from the dashboard.

## Structure

- `backend/` - FastAPI service with modular schema discovery, profiling, matching, graph, and confidence modules.
- `frontend/` - Vite + React + TypeScript dashboard with schema explorer, mapping review, entity matching, relationship graph, and summary.

## Quick Start

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:5173` and the backend defaults to `http://localhost:8000`.

## Prototype Notes

The system includes a demo analysis path so the full dashboard works without live database credentials. Live SQL Server connection-string testing plus SQLAlchemy schema discovery hooks are included for extension and early integration.

Semantic matching is BGE-ready through `sentence-transformers` and `BAAI/bge-large-en-v1.5`. Set `MIGRATION_USE_LOCAL_BGE=1` before starting the backend to use a locally cached BGE model. Without that flag, the backend falls back to deterministic TF-IDF similarity so the prototype does not block on a large model download during first-run demos.
