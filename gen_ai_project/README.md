# InsightBoard AI — Executive Performance Narrator

A production-grade full-stack web application that transforms structured business KPI data (CSV) into executive-level insights using AI.

## Architecture

```
Data Ingestion → Validation → Statistical Analysis → Anomaly Detection → AI Narrative → API → Frontend
```

## Project Structure

```
gen_ai_project/
├── backend/
│   ├── main.py                    # FastAPI application & 3 REST endpoints
│   ├── models/schemas.py          # Pydantic request/response models
│   ├── services/
│   │   ├── analysis.py            # Statistical analysis (mean, min, max, MoM growth)
│   │   ├── anomalies.py           # Z-score anomaly detection
│   │   └── llm.py                 # GROQ integration with retry logic
│   ├── utils/validators.py        # CSV validation & data quality checks
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── App.jsx                # Main shell with tab orchestration
    │   ├── api.js                 # Centralised API client
    │   ├── sampleData.js          # 3 built-in sample datasets
    │   ├── components/            # Reusable UI components
    │   │   ├── Header.jsx
    │   │   ├── TabNav.jsx
    │   │   ├── KpiCard.jsx
    │   │   ├── LineChart.jsx
    │   │   ├── AnomalyPanel.jsx
    │   │   └── Spinner.jsx
    │   └── tabs/
    │       ├── DataInputTab.jsx   # Tab 1: CSV upload & samples
    │       ├── AnalysisTab.jsx    # Tab 2: KPIs, charts, stats table
    │       └── SummaryTab.jsx     # Tab 3: AI summary & action cards
    ├── package.json
    └── vite.config.js
```

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload-csv` | Parse CSV, compute summary stats & MoM growth |
| POST | `/detect-anomalies` | Z-score anomaly detection (threshold: \|z\| > 1.5) |
| POST | `/generate-summary` | GROQ AI executive summary + action cards |
| GET  | `/health` | Health check |

## Features

- **3-tab Dashboard**: Data Input → Analysis & Charts → AI Summary
- **Statistical Analysis**: Mean, min, max, totals, std dev, MoM growth %
- **Z-score Anomaly Detection**: Spikes (green), drops (amber), severe drops (red)
- **AI-Powered Insights**: GROQ generates executive summary + 4 action cards + 3 follow-up queries
- **Prompt Chaining**: Follow-up queries build on existing analysis context
- **3 Sample Datasets**: Monthly Sales, E-commerce KPIs, SaaS Metrics
- **Data Quality**: Handles missing values, type coercion, schema validation

## Environment Variables

### Backend (`.env`)
```
GROQ_API_KEY=your_key_here
ALLOWED_ORIGINS=http://localhost:5173
```

### Frontend (`.env`)
```
VITE_API_URL=   # leave empty for dev (uses Vite proxy)
```

## Deployment

- **Backend**: Railway / Render — set `GROQ_API_KEY` and `ALLOWED_ORIGINS`
- **Frontend**: Vercel — set `VITE_API_URL` to your backend URL
