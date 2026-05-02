# InsightBoard AI with Multimodal Chart Analysis — Complete Setup Guide

## Quick Start

This guide covers running InsightBoard AI with the new **Multimodal Chart-to-Text** feature enabled.

### What's New

✨ **Chart-to-Text Multimodal Analysis**:
- Upload chart images (PNG/JPG)
- Visual pattern analysis with Groq
- Chart insights integrated into executive summaries
- See MULTIMODAL_CHART_FEATURE.md for detailed documentation

---

## Prerequisites

### System Requirements

- **Python 3.9+** (for backend)
- **Node.js 16+** and **npm 8+** (for frontend)
- **4GB RAM** minimum
- **Internet connection** (for Groq API calls)

### API Key Required

You need a **Groq API Key**:
1. Visit https://console.groq.com
2. Sign up (free tier available)
3. Generate API key
4. Keep it safe

---

## Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Create Python Virtual Environment

**On Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**On macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

**Note**: `requirements.txt` now includes:
- `Pillow>=10.0.0` — for chart image processing
- `groq>=0.9.0` — Groq LLM API client
- All existing dependencies

### Step 4: Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# Copy the example
cp .env.example .env

# Edit .env with your Groq API key
# GROQ_API_KEY=gsk_YOUR_KEY_HERE
```

**Contents of `.env`**:
```
GROQ_API_KEY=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
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
PORT=8000
```

⚠️ **SECURITY**: Never commit `.env` to version control. It contains sensitive API keys.

### Step 5: Verify Installation

Test that imports work:

```bash
python -c "import pandas; import numpy; import groq; import PIL; print('✓ All dependencies installed')"
```

### Step 6: Run Backend Server

```bash
uvicorn main:app --reload --port 8000
```

**Expected Output**:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

✅ **Backend is ready** when you see the server running.

---

## Frontend Setup

### Step 1: Navigate to Frontend Directory

```bash
cd ../frontend  # If in backend, go up then into frontend
# Or: cd frontend  # If in project root
```

### Step 2: Install Dependencies

```bash
npm install
```

This installs all packages from `package.json`:
- React 18
- Vite (bundler)
- Chart.js (charting)
- Tailwind CSS (styling)
- React Dropzone (file upload)

### Step 3: Configure API URL

Create `.env.local` file in `frontend/` (optional):

```
VITE_API_URL=  # Leave empty for development (uses Vite proxy)
```

For production, set this to your backend URL:
```
VITE_API_URL=https://your-api.com
```

### Step 4: Run Development Server

```bash
npm run dev
```

**Expected Output**:
```
  VITE v5.4.8  ready in 123 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

✅ **Frontend is ready** — open browser to http://localhost:5173

---

## Full System Startup (Single Terminal)

### Using Concurrent Process Manager

**Option 1: Using `npm-run-all` (recommended)**

From project root:

```bash
# Install global if not present
npm install -g npm-run-all

# Add script to frontend/package.json:
# "dev:full": "npm-run-all -p dev:backend dev:frontend"
# "dev:backend": "cd ../backend && uvicorn main:app --reload"
# "dev:frontend": "npm run dev"

npm run dev:full
```

**Option 2: Using Two Terminals (easiest for beginners)**

Terminal 1 - Backend:
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn main:app --reload --port 8000
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

---

## Testing the System

### Test 1: Basic Data Analysis

1. **Open browser**: http://localhost:5173
2. **Tab 1 (Data Input)**:
   - Click "📈 Monthly Sales" sample
   - Click "Run Analysis"
3. **Tab 2 (Analysis)**:
   - See KPI cards, line chart, stats table, anomalies
   - ✅ Data processing working
4. **Tab 3 (AI Summary)**:
   - Click "Generate AI Insights"
   - Should see summary + actions + follow-up queries
   - ✅ Groq LLM working

### Test 2: Multimodal Chart Analysis (NEW)

1. **Continue in Tab 2 (Analysis)**:
   - Line chart is visible showing revenue trends
   - Take screenshot of chart (or use browser DevTools to save as image)

2. **Go to Tab 3 (AI Summary)**:
   - Click new button: **"📊 Add Chart Insights"**
   - Chart upload panel appears

3. **Upload Chart**:
   - Drag chart image into dropzone OR click to browse
   - Fill in metadata:
     - Chart Type: `line`
     - Metric: `revenue`
     - Period: `Jan-Dec 2024`
   - Click "Analyze with Groq"

4. **See Results**:
   - Loading spinner appears (2-4 seconds)
   - Chart insights narrative displayed
   - ✅ Multimodal analysis working

5. **Generate Enhanced Summary**:
   - Click "Generate AI Insights"
   - Summary now incorporates both data stats AND visual chart patterns
   - ✅ Full multimodal pipeline working

### Test 3: Without Chart (Backward Compatibility)

1. **Load CSV data** as before
2. **Tab 3**: Click "Generate AI Insights" WITHOUT uploading chart
3. **Expected**: Summary works fine (backward compatible)
4. ✅ Old workflow still functional

---

## System Architecture

### API Endpoints

```
Backend (http://localhost:8000)
├── GET  /health              — Health check
├── POST /upload-csv          — Parse CSV, compute stats
├── POST /detect-anomalies    — Z-score anomaly detection
├── POST /analyze-chart       — NEW: Chart image analysis (multimodal)
└── POST /generate-summary    — AI narrative (now with chart support)
```

### Data Flow

```
Frontend (http://localhost:5173)
├── Tab 1: DataInputTab
│   └─ Upload CSV → /upload-csv & /detect-anomalies
│
├── Tab 2: AnalysisTab
│   └─ Display stats, charts, anomalies (local rendering)
│
└── Tab 3: SummaryTab
    ├─ NEW: ChartUploadComponent
    │  └─ Upload chart → /analyze-chart
    │     ├─ Visual analysis
    │     └─ Groq narrative → ChartInsight
    │
    └─ generateSummary() with chart_insights
       └─ /generate-summary (Groq + multimodal context)
          └─ Enhanced summary + actions + follow-ups
```

---

## Troubleshooting

### Backend Won't Start

**Error**: `ModuleNotFoundError: No module named 'groq'`

**Solution**:
```bash
# Ensure venv is activated
source venv/bin/activate  # or venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

**Error**: `GROQ_API_KEY not found in environment`

**Solution**:
```bash
# Check .env file exists in backend/ directory
ls -la backend/.env

# Verify GROQ_API_KEY is set
cat backend/.env

# If missing, create it:
echo "GROQ_API_KEY=gsk_YOUR_KEY" > backend/.env
```

### Frontend Won't Start

**Error**: `npm ERR! code ERESOLVE`

**Solution**:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
npm run dev
```

### API Connection Fails

**Error**: `Failed to fetch from localhost:8000`

**Solution**:
```bash
# Check backend is running
curl http://localhost:8000/health
# Should return: {"status":"ok","service":"InsightBoard AI"}

# Check CORS settings in backend/.env
# ALLOWED_ORIGINS should include http://localhost:5173
```

### Groq API Errors

**Error**: `GROQ_API_KEY is not set`

**Solution**: Add key to `.env` (see Configuration section)

**Error**: `429 Rate Limit` or `503 Service Unavailable`

**Solution**: 
- Wait 60 seconds (automatic retry)
- Check Groq API status at https://console.groq.com
- Upgrade to paid tier if needed

### Chart Analysis Fails

**Error**: `Chart analysis failed: Unable to analyze image`

**Solution**:
```bash
# Check Pillow is installed
pip list | grep Pillow

# Reinstall if missing
pip install Pillow>=10.0.0

# Verify image format (must be PNG or JPG)
# Try different chart image
```

---

## Production Deployment

### Backend Deployment (Railway/Render)

1. **Set Environment Variables**:
   ```
   GROQ_API_KEY=gsk_...
   ALLOWED_ORIGINS=https://your-frontend.com
   PORT=8000
   ```

2. **Build Command**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Start Command**:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

### Frontend Deployment (Vercel/Netlify)

1. **Set Environment Variable**:
   ```
   VITE_API_URL=https://your-backend.com
   ```

2. **Build Command**:
   ```bash
   npm install && npm run build
   ```

3. **Output Directory**:
   ```
   dist/
   ```

### Docker Deployment (Optional)

**Dockerfile** (backend):
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install -r requirements.txt

COPY backend/ .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Build & Run**:
```bash
docker build -t insightboard-backend .
docker run -e GROQ_API_KEY=gsk_... -p 8000:8000 insightboard-backend
```

---

## Development Tips

### Frontend Development

**Hot Reload**: Changes auto-reload in browser (Vite feature)

```bash
# Make changes to src/components/ChartUploadComponent.jsx
# Browser automatically refreshes
```

**Debug Mode**: Open browser DevTools (F12)
- Console: See API calls and errors
- Network: Inspect API requests
- Sources: Step through JavaScript

### Backend Development

**Auto-Reload**: Changes auto-reload server (uvicorn reload mode)

```bash
# Make changes to backend/services/chart_analysis.py
# Server automatically restarts
```

**Debug Mode**: Add print statements
```python
import logging
logger = logging.getLogger(__name__)
logger.info(f"Chart analysis result: {result}")
```

View logs in terminal running uvicorn.

### Testing APIs Manually

**Using curl**:
```bash
# Health check
curl http://localhost:8000/health

# Upload CSV
curl -X POST -F "csv_text=month,revenue\nJan-2024,100000" \
  http://localhost:8000/upload-csv

# Analyze chart (requires base64 image)
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{
    "image_base64": "iVBORw0KGgoAAAANSUhEUg...",
    "chart_type": "line",
    "metric_name": "revenue",
    "period": "Jan-Dec 2024"
  }' \
  http://localhost:8000/analyze-chart
```

**Using Postman**:
1. Download Postman (https://www.postman.com)
2. Import API requests from your IDE
3. Test each endpoint with sample data

---

## Code Structure Reference

### Key Files for Chart Feature

**Backend**:
- `backend/services/chart_analysis.py` — Visual analysis + Groq integration
- `backend/models/schemas.py` — Chart-related Pydantic models
- `backend/main.py` — `/analyze-chart` endpoint

**Frontend**:
- `frontend/src/components/ChartUploadComponent.jsx` — Chart upload UI
- `frontend/src/tabs/SummaryTab.jsx` — Integration with summary
- `frontend/src/api.js` — `analyzeChart()` function

### Data Flow in Code

1. User uploads chart → `ChartUploadComponent` (React state)
2. Calls `analyzeChart()` from `api.js`
3. Sends to `/analyze-chart` endpoint in `main.py`
4. `chart_analysis.analyze_chart_from_file()` processes image
5. Returns `ChartInsight` object
6. Frontend displays insights
7. User generates summary with `generateSummary(..., chartInsight)`
8. `/generate-summary` receives chart context
9. Groq generates multimodal summary
10. Display enhanced results

---

## Next Steps

### Quick Wins

- [ ] Test entire system end-to-end
- [ ] Upload custom CSV data
- [ ] Export charts and analyze them
- [ ] Share results with team

### Enhancements

- [ ] Add more chart types (bar, scatter, area)
- [ ] Implement chart export to PDF
- [ ] Add custom analysis prompts
- [ ] Implement prompt caching for performance
- [ ] Add user authentication
- [ ] Store analysis history in database

### Scaling

- [ ] Deploy backend to Railway/Render
- [ ] Deploy frontend to Vercel
- [ ] Set up CI/CD pipeline
- [ ] Add monitoring/logging
- [ ] Implement rate limiting

---

## Support & Documentation

### Main Documentation

- **Project Overview**: `README.md`
- **Multimodal Feature Details**: `MULTIMODAL_CHART_FEATURE.md` (this file!)
- **API Reference**: Swagger UI at `http://localhost:8000/docs`

### API Docs

When backend is running, visit:
```
http://localhost:8000/docs          — Interactive Swagger UI
http://localhost:8000/redoc         — ReDoc documentation
```

All endpoints, schemas, and examples documented automatically.

### Getting Help

1. **Check logs**: Look at terminal output for errors
2. **Read error messages**: They usually indicate what went wrong
3. **Review documentation**: MULTIMODAL_CHART_FEATURE.md has troubleshooting
4. **Check API docs**: Swagger UI shows expected request/response formats
5. **Test manually**: Use curl or Postman to debug API calls

---

## Final Checklist

Before using in production:

- [ ] Groq API key is valid and has quota
- [ ] Backend environment variables set correctly
- [ ] Frontend environment variables set correctly
- [ ] Dependencies installed (`pip install`, `npm install`)
- [ ] Backend runs without errors
- [ ] Frontend loads in browser
- [ ] Can upload and analyze CSV
- [ ] Can generate summaries
- [ ] Can upload and analyze charts (NEW)
- [ ] Multimodal summaries work correctly (NEW)

---

## Quick Reference

### Start System
```bash
# Terminal 1
cd backend && source venv/bin/activate && uvicorn main:app --reload

# Terminal 2
cd frontend && npm run dev
```

### Access Points
```
Frontend:  http://localhost:5173
Backend:   http://localhost:8000
API Docs:  http://localhost:8000/docs
```

### Useful Commands

```bash
# Python
python -m venv venv          # Create virtual environment
source venv/bin/activate      # Activate (macOS/Linux)
pip install -r requirements.txt  # Install dependencies
pip list                      # Check installed packages

# npm
npm install                  # Install dependencies
npm run dev                  # Start development server
npm run build                # Build for production

# Database
sqlite3                      # Query database (if using)
```

---

## Congratulations! 🎉

You now have a fully functional **InsightBoard AI** system with **Multimodal Chart-to-Text Analysis**!

Enjoy creating AI-powered business insights with both quantitative and visual analysis.

For questions or issues, refer to the comprehensive troubleshooting section above or review MULTIMODAL_CHART_FEATURE.md.
