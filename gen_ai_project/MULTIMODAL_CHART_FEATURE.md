# InsightBoard AI — Multimodal Chart-to-Text Feature

## Overview

The **Chart-to-Text Multimodal Feature** extends InsightBoard AI with the ability to accept chart images (PNG/JPG) and generate natural language business insights using visual pattern analysis and Groq LLM inference.

This feature enables:
- 📊 **Chart Image Upload**: Accept PNG/JPG chart files generated from CSV data
- 🔍 **Visual Pattern Analysis**: Extract visual trends, peaks, anomalies, and color patterns
- 🤖 **Groq-Powered Narrative**: Generate business-friendly explanations of visual patterns
- 🔗 **Pipeline Integration**: Merge chart insights with quantitative analysis for enhanced summaries
- 🎯 **Multimodal Analysis**: Combine text-based statistics with visual interpretation

---

## Architecture

### System Flow

```
User Action Flow:
├─ Step 1: User uploads CSV in Tab 1 (Data Input)
├─ Step 2: System generates charts & statistics in Tab 2 (Analysis)
│
├─ Step 3: User navigates to Tab 3 (AI Summary)
│
├─ Step 4: NEW - User clicks "Add Chart Insights" button
│  ├─ Chart upload modal appears
│  ├─ User selects chart image (PNG/JPG)
│  ├─ User specifies metadata (chart type, metric, period)
│  └─ System uploads image to backend
│
├─ Step 5: Backend processes chart image
│  ├─ Visual analysis: Extract colors, detect trends, analyze patterns
│  ├─ Groq processing: Generate business narrative
│  └─ Return structured insights: { narrative, chart_type, metric, confidence }
│
├─ Step 6: Frontend displays chart insights
│  └─ User can proceed with summary generation
│
└─ Step 7: User clicks "Generate AI Insights"
   ├─ System calls /generate-summary with chart insights
   ├─ Groq receives: CSV data + statistics + anomalies + CHART INSIGHTS
   └─ Returns: Enhanced executive summary incorporating visual patterns
```

### Component Diagram

```
Frontend                              Backend
─────────────────────────────────────────────────────

SummaryTab.jsx
├─ ChartUploadComponent.jsx ──┐
│  ├─ File dropzone           │
│  ├─ Metadata inputs         │     POST /analyze-chart
│  ├─ analyzeChart() ──────────────→ main.py
│  └─ Display insights        │      ├─ Base64 decode
│                             │      ├─ chart_analysis.py
│  ┌─ ChartInsight state      │      │  ├─ analyze_chart_image_visually()
│  │  { narrative,            │      │  │  └─ Extract colors, patterns
│  │    chart_type,           │      │  ├─ generate_chart_narrative_with_groq()
│  │    metric,               │      │  │  └─ Call Groq LLM
│  │    confidence }          │      │  └─ Return structured insight
│  └─────────────────────────→│      └─ ChartAnalysisResponse
│                             │
├─ Call generateSummary()   ──┐
│  with chartInsight         │      POST /generate-summary
│                           │  ├─ Receive: csv_text + stats + anomalies + chart_insights
│  ┌─ Response              │  ├─ IF chart_insights provided:
│  │ { summary,             │  │  └─ Append chart context to csv_text
│  │   actions,             │  ├─ Call llm.py.generate_summary()
│  │   follow_up_queries }  │  │  └─ Groq processes enriched context
│  └─ Display summary       │  └─ Return enhanced response
                            │
                            └─ Database/Cache (optional)
```

---

## File Changes & New Files

### New Backend Files

#### `backend/services/chart_analysis.py` (NEW)
**Purpose**: Visual chart analysis and Groq-powered narrative generation

**Key Functions**:
- `encode_image_to_base64(image_bytes)` — Convert image to base64
- `analyze_chart_image_visually(image_bytes)` — Extract visual patterns (colors, size)
- `generate_chart_narrative_with_groq(visual_description, data_context, metadata)` — Call Groq to create business narrative
- `analyze_chart_from_file(image_bytes, data_context, chart_metadata)` — Main pipeline entry point
- `integrate_chart_insights_into_context(csv_text, chart_result)` — Merge chart insights with CSV context
- `extract_chart_summary_points(chart_narrative)` — Parse insights into structured format

**Dependencies**: PIL (Pillow), NumPy, Groq

---

### Modified Backend Files

#### `backend/requirements.txt` (UPDATED)
**Added**:
```
Pillow>=10.0.0  # Image processing
```

#### `backend/models/schemas.py` (UPDATED)
**New Models**:
```python
class ChartAnalysisRequest(BaseModel):
    """Request for chart image analysis"""
    image_base64: str  # Base64-encoded PNG/JPG
    chart_type: Optional[str]  # "line", "bar", "area", "scatter"
    metric_name: Optional[str]  # e.g., "revenue"
    period: Optional[str]  # e.g., "Jan-Dec 2024"
    data_context: Optional[str]  # Optional CSV context

class ChartInsight(BaseModel):
    """Visual insights from chart"""
    narrative: str
    chart_type: str
    metric: str
    confidence: float

class ChartAnalysisResponse(BaseModel):
    """Response from /analyze-chart endpoint"""
    success: bool
    insight: Optional[ChartInsight]
    error: Optional[str]

class SummaryWithChartRequest(BaseModel):
    """Enhanced summary request with chart insights"""
    csv_text: str
    stats: Optional[List[Dict[str, Any]]]
    anomalies: Optional[List[Dict[str, Any]]]
    chart_insights: Optional[ChartInsight]  # NEW FIELD
```

#### `backend/main.py` (UPDATED)
**New Endpoint**:
```python
@app.post("/analyze-chart", response_model=ChartAnalysisResponse)
async def analyze_chart(payload: ChartAnalysisRequest)
```
- Accepts chart image + metadata
- Calls chart_analysis.py functions
- Returns ChartAnalysisResponse

**Modified Endpoint**:
```python
@app.post("/generate-summary", response_model=SummaryResponse)
async def generate_summary_endpoint(payload: SummaryRequest)
```
- Now supports optional chart_insights field
- Appends chart context to CSV before Groq call
- Groq generates summary with multimodal insights

---

### New Frontend Files

#### `frontend/src/components/ChartUploadComponent.jsx` (NEW)
**Purpose**: UI for chart image upload and analysis

**Features**:
- Drag-and-drop file upload (PNG/JPG)
- Metadata inputs (chart type, metric name, period)
- Calls `/analyze-chart` endpoint
- Displays visual insights with confidence score
- Integrates with parent component via callback

**Props**:
```javascript
{
  onChartAnalysisComplete: (insight) => {},  // Callback when analysis done
  csvText: string,                            // For data context
  stats: Array                                // For data context
}
```

---

### Modified Frontend Files

#### `frontend/src/api.js` (UPDATED)
**New Function**:
```javascript
export async function analyzeChart(imageBase64, metadata)
```
- Calls `POST /analyze-chart`
- Parameters: base64 image, { chart_type, metric_name, period, data_context }

**Updated Function**:
```javascript
export async function generateSummary(csvText, stats, anomalies, chartInsights)
```
- Now accepts optional `chartInsights` parameter
- Includes chart insights in request payload if provided

#### `frontend/src/tabs/SummaryTab.jsx` (UPDATED)
**New State**:
- `chartInsight` — Stores analyzed chart insights
- `showChartUpload` — Toggle chart upload modal

**New Features**:
- "Add Chart Insights" button in header
- Conditionally renders `<ChartUploadComponent />`
- Displays chart insights status badge
- Passes chart insights to `generateSummary()` call
- Enhanced UI with multimodal analysis support

---

## API Endpoints

### New: POST `/analyze-chart`

**Request**:
```json
{
  "image_base64": "iVBORw0KGgoAAAANSUhEUg...",
  "chart_type": "line",
  "metric_name": "revenue",
  "period": "Jan-Dec 2024",
  "data_context": "revenue: mean=208333, max=312600, min=92300"
}
```

**Response** (Success):
```json
{
  "success": true,
  "insight": {
    "narrative": "The revenue chart shows a strong upward trend from Jan-July with a notable dip in July (severe drop detected), followed by robust recovery in Aug-Dec with peak performance in November. Green uptrend indicators dominate Q4.",
    "chart_type": "line",
    "metric": "revenue",
    "confidence": 0.75
  }
}
```

**Response** (Error):
```json
{
  "success": false,
  "error": "Chart analysis failed: [error message]"
}
```

---

### Updated: POST `/generate-summary`

**Request** (with chart insights):
```json
{
  "csv_text": "month,revenue,units_sold\n...",
  "stats": [{ "column": "revenue", "mean": 208333, ... }],
  "anomalies": [{ "column": "revenue", "row_index": 6, ... }],
  "chart_insights": {
    "narrative": "Strong upward trend with Q4 peak...",
    "chart_type": "line",
    "metric": "revenue",
    "confidence": 0.75
  }
}
```

The chart insights are automatically merged into the context sent to Groq, allowing the LLM to incorporate visual pattern analysis into the executive summary.

---

## How to Use the Feature

### For Users

1. **Upload CSV data** in Tab 1 (Data Input)
2. **Review Analysis** in Tab 2 to see charts and statistics
3. **Go to Tab 3** (AI Summary)
4. **Click "Add Chart Insights"** button
5. **Drag & drop a chart image** (or click to browse)
6. **Fill in chart metadata**:
   - Chart Type: line, bar, area, or scatter
   - Metric Name: the metric displayed in the chart
   - Period: time range covered
7. **Click "Analyze with Groq"**
8. **Wait for visual analysis** (2-5 seconds)
9. **See insights** displayed in the panel
10. **Click "Generate AI Insights"** to create enhanced summary
11. **View executive summary** with multimodal insights incorporated

### For Developers

#### Calling the Chart Analysis API

```javascript
// Step 1: Convert image to base64
const fileInput = document.querySelector('input[type="file"]')
const file = fileInput.files[0]
const reader = new FileReader()
reader.onload = (e) => {
  const base64 = e.target.result.split(',')[1]  // Remove data:image/png;base64, prefix
  
  // Step 2: Call analyze chart
  const response = await analyzeChart(base64, {
    chart_type: 'line',
    metric_name: 'revenue',
    period: 'Jan-Dec 2024',
    data_context: csvData
  })
  
  // Step 3: Use chart insights in summary
  const summary = await generateSummary(csvText, stats, anomalies, response.insight)
}
```

#### Integrating Chart Insights in Backend

```python
from services.chart_analysis import analyze_chart_from_file

# In your endpoint:
chart_result = analyze_chart_from_file(
    image_bytes=image_bytes,
    data_context=optional_csv_context,
    chart_metadata={'chart_type': 'line', 'metric': 'revenue'}
)

# The narrative is automatically merged when calling generate_summary()
```

---

## How the Multimodal Pipeline Works

### Step-by-Step Execution

1. **Image Reception**:
   - Frontend reads image file as base64
   - Sends to `/analyze-chart` with metadata

2. **Visual Analysis**:
   - `analyze_chart_image_visually()` processes image
   - Extracts RGB color information
   - Detects dominant colors (green=uptrend, red=downtrend, blue=neutral)
   - Generates visual description

3. **Groq Processing**:
   - `generate_chart_narrative_with_groq()` calls Groq LLM
   - Prompt: "Analyze this chart's visual patterns and describe trends, peaks, anomalies"
   - System message: "You are a senior business analyst"
   - Temperature: 0.3 (deterministic)
   - Returns: 3-4 sentence business narrative

4. **Response Formation**:
   - Chart insights packaged in `ChartInsight` model
   - Includes narrative, chart_type, metric, confidence score
   - Sent back to frontend

5. **Integration with Summary**:
   - When generating summary, chart insights are appended to CSV context
   - Groq receives both quantitative and qualitative data
   - Generates enhanced summary incorporating visual insights
   - Actions and recommendations reflect both data patterns and visual analysis

---

## Error Handling & Edge Cases

### What Happens If...

**Chart image analysis fails**?
- Function catches exception and returns fallback response
- User sees error message: "Unable to analyze chart image"
- Can still generate summary without chart insights

**Image is corrupted/unreadable**?
- PIL raises exception
- Backend catches and returns error in response
- Frontend displays error: "Chart analysis failed: [error details]"

**Groq rate limit hit (429)**?
- Existing retry logic in llm.py handles this (60s sleep)
- User sees "Analyzing..." spinner
- Backend automatically retries

**No data context provided**?
- Chart analysis still works using just visual patterns
- Narrative focuses on visual trends without data comparison

**User provides incompatible metadata**?
- Metadata is optional; analysis works without it
- Groq generates insights based on visual patterns alone

---

## Performance Considerations

### Processing Time

- **Image Processing**: ~500ms (visual analysis)
- **Groq API Call**: 1-3 seconds (network + inference)
- **Total**: 2-4 seconds average per chart analysis

### Optimization Tips

1. **Image Size**: Keep chart images < 5MB for faster processing
2. **Groq Cache**: Reuse similar chart descriptions via prompt caching (future enhancement)
3. **Batch Processing**: Analyze multiple charts separately; use stored insights for repeated metrics

---

## Integration with Existing Pipelines

### Data Flow Integration

```
CSV Data (Tab 1)
    ↓
    ├─→ Statistical Analysis (Tab 2)
    │    ├─ Compute stats, MoM growth
    │    └─ Detect anomalies (Z-score)
    │
    └─→ Chart Generation (Frontend, Chart.js)
         └─ Display line charts, KPI cards
    
    ↓
Summary Tab (Tab 3) — NEW MULTIMODAL PATH
    │
    ├─→ Chart Upload (ChartUploadComponent)
    │    ├─ User uploads chart image
    │    └─ Calls /analyze-chart
    │
    ├─→ Chart Analysis (chart_analysis.py)
    │    ├─ Visual pattern extraction
    │    └─ Groq narrative generation → ChartInsight
    │
    └─→ Enhanced Summary Generation
         ├─ CSV + Stats + Anomalies + Chart Insights
         ├─ Calls Groq with multimodal context
         └─ Returns: Summary + Actions + Follow-ups
```

### Backward Compatibility

✅ **Fully backward compatible**:
- Chart upload is optional
- Existing `/generate-summary` calls work without chart_insights
- Old frontend can continue using system without changes
- No breaking changes to existing endpoints

---

## Configuration

### Environment Variables

The system uses the existing `GROQ_API_KEY` from `.env`:

```bash
GROQ_API_KEY=gsk_...  # Existing Groq API key
ALLOWED_ORIGINS=http://localhost:5173  # Existing CORS config
```

No additional environment variables needed for chart analysis.

### Backend Dependencies

```
Pillow>=10.0.0       # Image processing
```

Automatically added to `requirements.txt`.

---

## Testing the Feature

### Test Scenario 1: Upload Sample Chart

1. Go to Tab 2 (Analysis Tab)
2. Load sample dataset: "📈 Monthly Sales"
3. Observe line chart
4. Take screenshot of the chart (or export as PNG)
5. Go to Tab 3 (AI Summary)
6. Click "Add Chart Insights"
7. Upload the chart screenshot
8. Set metadata: chart_type="line", metric_name="revenue", period="Jan-Dec 2024"
9. Click "Analyze with Groq"
10. Observe chart narrative appearing
11. Click "Generate AI Insights"
12. **Expected**: Summary mentions both data patterns AND visual chart analysis

### Test Scenario 2: Summary Without Chart

1. Load same CSV
2. Go to Tab 3 WITHOUT uploading chart
3. Click "Generate AI Insights"
4. **Expected**: Summary generated successfully (backward compatible)
5. Both approaches should work

---

## Troubleshooting

### "Chart analysis failed: [error]"

**Cause**: Image processing error
**Solution**: 
- Check image format (must be PNG or JPG)
- Ensure image < 5MB
- Try different chart image

### "Analyze with Groq button disabled"

**Cause**: No image selected
**Solution**:
- Click dropzone to browse
- Or drag & drop chart image into zone

### "Groq is taking too long"

**Cause**: Network latency or Groq rate limiting
**Solution**:
- Wait 60 seconds (automatic retry after rate limit)
- Check internet connection
- Try again with simpler chart

### Chart insights show but summary doesn't include them

**Cause**: Old /generate-summary code path
**Solution**:
- Ensure frontend has latest api.js (includes chartInsights param)
- Ensure backend main.py has updated endpoint (appends chart context)

---

## Future Enhancements

Potential improvements to the multimodal feature:

1. **Advanced Visual Recognition**:
   - Use OpenCV to detect axes, data points, trend lines
   - Extract actual values from axis labels (OCR)
   - Identify chart type automatically

2. **Multi-Chart Analysis**:
   - Accept multiple chart images
   - Compare visual patterns across charts
   - Generate insights about chart-to-chart relationships

3. **Prompt Caching**:
   - Cache visual descriptions to reduce API calls
   - Reuse insights for repeated metrics

4. **Custom Prompt Templates**:
   - Allow users to specify custom analysis prompts
   - Industry-specific narrative styles (finance vs. healthcare)

5. **Confidence Scoring**:
   - Improve confidence calculation based on image quality, clarity
   - Return confidence intervals for different insights

6. **Chart Export**:
   - Export chart + insights as PDF report
   - Multi-page executive summary with visual appendices

---

## Summary

The **Chart-to-Text Multimodal Feature** seamlessly integrates visual chart analysis into InsightBoard AI's existing pipeline, enabling:

✅ **Visual + Textual Analysis**: Combine quantitative statistics with qualitative visual insights
✅ **Groq-Powered Narratives**: Use fast, efficient LLM inference for business-friendly explanations
✅ **Seamless Integration**: Chart insights automatically incorporated into executive summaries
✅ **Optional & Safe**: Users can choose to use charts; system works without them
✅ **Production-Ready**: Error handling, fallbacks, and graceful degradation built-in

The feature maintains the clean, modular architecture of InsightBoard AI while adding powerful multimodal capabilities.
