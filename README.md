# 📊 InsightBoard AI
### AI-Powered Executive KPI Insight Engine

> Transform raw business KPI data into executive-level insights using AI, statistical analytics, anomaly detection, and interactive dashboards.

![React](https://img.shields.io/badge/React-18-blue?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.10-yellow?logo=python)
![Groq](https://img.shields.io/badge/Groq-LLM-purple)
![Chart.js](https://img.shields.io/badge/Chart.js-Visualization-ff6384?logo=chartdotjs)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 🚀 Overview

InsightBoard AI is an AI-powered business analytics platform that converts raw CSV KPI datasets into meaningful executive insights.

The system performs statistical analysis, detects anomalies using Z-Score analytics, visualizes trends with interactive charts, and generates AI-powered executive summaries, strategic recommendations, and follow-up insights using Groq's Llama 3.3-70B model.

It acts like a virtual business analyst that helps executives make faster, data-driven decisions.

---

# ✨ Features

## 📂 Smart CSV Processing

- Upload CSV files
- Drag & Drop support
- Paste CSV data
- Sample datasets included
- Automatic data validation
- Missing value handling

---

## 📈 KPI Analytics

- Total
- Mean
- Minimum
- Maximum
- Standard Deviation
- Month-over-Month Growth

---

## 🚨 AI Anomaly Detection

Detects unusual business patterns using Z-Score Analysis.

Highlights

- 🟢 Positive spikes
- 🟡 Moderate drops
- 🔴 Severe anomalies

with deviation percentages and severity levels.

---

## 📊 Interactive Dashboard

- KPI Cards
- Trend Analysis
- Multi-line Charts
- Detailed Statistics Table
- Responsive UI

---

## 🤖 AI Executive Summary

Powered by **Groq Llama 3.3-70B**

Automatically generates

- Executive Summary
- Business Insights
- Four Actionable Recommendations
- Intelligent Follow-up Questions

---

## 🖼️ Multimodal Chart Analysis

Upload chart images and let AI

- Understand trends
- Detect spikes
- Explain anomalies
- Integrate chart insights into business summaries

---

## 💬 Prompt Chaining

Continue asking questions without uploading data again.

Examples

```
Why did revenue decrease?

What caused churn?

Predict next month's trend.

How can CAC be reduced?
```

---

# 🏗️ System Architecture

```
User
   │
   ▼
React + Vite Frontend
   │
REST APIs
   │
FastAPI Backend
   │
 ├── CSV Validation
 ├── Statistical Analysis
 ├── Z-Score Detection
 ├── Chart Processing
 └── Groq LLM Integration
   │
Groq Llama 3.3-70B
   │
AI Insights
```

---

# 🛠 Tech Stack

## Frontend

- React
- Vite
- Tailwind CSS
- Chart.js
- React Dropzone

## Backend

- Python
- FastAPI
- Uvicorn

## Data Processing

- Pandas
- NumPy

## AI

- Groq API
- Llama 3.3-70B

## Deployment

- Render
- Vercel

---

# 📂 Folder Structure

```
InsightBoard_AI

├── backend
│   ├── models
│   ├── services
│   │      ├── analysis.py
│   │      ├── anomalies.py
│   │      └── llm.py
│   ├── utils
│   ├── main.py
│   └── requirements.txt
│
├── frontend
│   ├── src
│   ├── components
│   ├── tabs
│   ├── App.jsx
│   └── api.js
│
└── README.md
```

---

# ⚡ Installation

## Clone Repository

```bash
git clone https://github.com/Bhavanareddymedikonda/insightboard_ai.git

cd insightboard_ai
```

---

## Backend

```bash
cd backend

python -m venv venv

source venv/bin/activate
```

Windows

```bash
venv\Scripts\activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

Run

```bash
uvicorn main:app --reload
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# 🔑 Environment Variables

Backend

```
GROQ_API_KEY=your_key

ALLOWED_ORIGINS=http://localhost:5173
```

Frontend

```
VITE_API_URL=http://localhost:8000
```

---

# 📸 Screenshots

## 🏠 Landing Page

<img width="965" height="862" alt="image" src="https://github.com/user-attachments/assets/feac0c70-f3ba-4955-85d5-06bbc86972f2" />

## 🤖 AI Executive Summary
<img width="814" height="892" alt="image" src="https://github.com/user-attachments/assets/1145f12a-81c9-451c-ae88-462435a4b87a" />

## 📈 Chart Analysis
<img width="947" height="903" alt="image" src="https://github.com/user-attachments/assets/1d2f40b7-1322-4810-88f3-4854852f5948" />


# 📊 Performance

| Metric | Result |
|---------|--------|
| CSV Analysis | < 500 ms |
| Anomaly Detection | < 200 ms |
| AI Summary | 2–4 seconds |
| Parallel Processing | ~40% Faster |

---

# 🎯 Use Cases

- Executive KPI Reporting
- Business Intelligence
- Startup Dashboards
- SaaS Metrics Analysis
- Sales Performance Monitoring
- Financial Analytics
- Retail Business Insights
- E-Commerce Analytics

---

# 🚀 Future Enhancements

- User Authentication
- Dashboard History
- PDF Report Export
- PowerPoint Export
- Database Integration
- Forecasting using Prophet
- AI Chatbot
- Multi-LLM Support
- Real-time Streaming Dashboards

---

# 👩‍💻 Author

**Medikonda Bhavana**

AI Engineer • Full Stack Developer

GitHub

https://github.com/Bhavanareddymedikonda

LinkedIn

(Add LinkedIn)

---

## ⭐ Support

If you like this project, consider giving it a ⭐ on GitHub.
