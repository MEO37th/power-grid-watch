# GridWatch - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                         │
│                    http://localhost:5173                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ HTTP/REST
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                    REACT FRONTEND (Vite)                     │
│  ┌────────────┐  ┌────────────┐  ┌─────────────────────┐   │
│  │  App.jsx   │  │ Gauge.jsx  │  │  Voice Synthesis    │   │
│  │            │  │            │  │  (Browser API)      │   │
│  │ - Sliders  │  │ - Animated │  │                     │   │
│  │ - Replay   │  │ - Colors   │  │ - Alarm Triggers    │   │
│  │ - Chart    │  │ - Needle   │  │ - Text-to-Speech    │   │
│  └────────────┘  └────────────┘  └─────────────────────┘   │
│                                                               │
│  Tailwind CSS + Recharts + Lucide Icons                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ axios.post('/predict')
                           │ axios.post('/batch_predict')
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                  FASTAPI BACKEND (Python)                    │
│                    http://localhost:8000                     │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    api.py (Routes)                   │   │
│  │                                                       │   │
│  │  GET  /              → API Info                      │   │
│  │  GET  /health        → Status Check                  │   │
│  │  POST /predict       → Single Prediction             │   │
│  │  POST /batch_predict → CSV Upload & Batch            │   │
│  │  GET  /model_info    → Model Metadata                │   │
│  └───────────────┬───────────────────┬──────────────────┘   │
│                  │                   │                       │
│  ┌───────────────▼──────────┐  ┌────▼──────────────────┐   │
│  │   model_loader.py        │  │    adapter.py          │   │
│  │                          │  │                        │   │
│  │ - Load .pkl files        │  │ - Feature mapping      │   │
│  │ - Mock mode fallback     │  │ - Input validation     │   │
│  │ - predict_proba()        │  │ - Column ordering      │   │
│  │ - Model metadata         │  │ - CSV parsing          │   │
│  └───────────────┬──────────┘  └────────────────────────┘   │
│                  │                                           │
│                  │                                           │
└──────────────────┼───────────────────────────────────────────┘
                   │
                   │ joblib.load()
                   │
┌──────────────────▼──────────────────────────────────────────┐
│                      MODELS DIRECTORY                        │
│                                                               │
│  ┌──────────────────────┐  ┌──────────────────────┐         │
│  │  24bus_model.pkl     │  │  50bus_model.pkl     │         │
│  │                      │  │                      │         │
│  │ - Scikit-learn       │  │ - Scikit-learn       │         │
│  │ - predict_proba()    │  │ - predict_proba()    │         │
│  │ - Returns [P(0),P(1)]│  │ - Returns [P(0),P(1)]│         │
│  └──────────────────────┘  └──────────────────────┘         │
│                                                               │
│  If not found → Mock Mode (simulated predictions)           │
└───────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow

### Single Prediction Flow

```
User Moves Slider
       │
       ▼
[0.65, 0.45, 0.30, 0.55, 0.50]  ← Feature Array
       │
       ▼
axios.post('/predict', {
  mode: "24",
  features: [0.65, 0.45, 0.30, 0.55, 0.50]
})
       │
       ▼
FastAPI Endpoint: predict()
       │
       ├─→ Validate mode ("24" or "50")
       │
       ├─→ adapter.map_input(features)
       │   └─→ Convert to numpy array
       │
       ├─→ models.predict_proba(mode, features)
       │   │
       │   ├─→ Check if model loaded
       │   │
       │   ├─→ If YES: model.predict_proba(X)
       │   │   └─→ Returns [P(stable), P(unstable)]
       │   │
       │   └─→ If NO: Mock calculation
       │       └─→ Simulated risk based on features[0]
       │
       ├─→ Calculate stability ("stable" / "unstable")
       │
       ├─→ Calculate collapse_risk ("low" / "medium" / "high")
       │
       ├─→ Generate recommended_action
       │
       └─→ Calculate confidence score
       │
       ▼
{
  "stability": "stable",
  "risk_score": 0.35,
  "collapse_risk": "low",
  "recommended_action": "System operating normally...",
  "confidence": 0.70
}
       │
       ▼
Frontend Updates:
  - Gauge needle position
  - Risk score display
  - Status badge color
  - Recommended action text
  - Chart history
  - Voice alarm (if high risk)
```

### Batch Prediction Flow

```
User Uploads CSV
       │
       ▼
sample_data.csv (20 rows)
       │
       ▼
axios.post('/batch_predict?mode=24', formData)
       │
       ▼
FastAPI Endpoint: batch_predict()
       │
       ├─→ Read CSV with pandas
       │
       ├─→ Validate columns exist
       │
       ├─→ For each row:
       │   │
       │   ├─→ Extract features
       │   ├─→ adapter.map_input(features)
       │   ├─→ models.predict_proba(mode, features)
       │   ├─→ Calculate stability & risk
       │   └─→ Append to predictions[]
       │
       ├─→ Calculate summary statistics:
       │   ├─→ total_samples
       │   ├─→ unstable_count
       │   ├─→ high_risk_count
       │   ├─→ avg_risk_score
       │   ├─→ max_risk_score
       │   └─→ critical_periods[]
       │
       ▼
{
  "predictions": [...],
  "summary": {...}
}
       │
       ▼
Frontend can use for:
  - Replay mode animation
  - Historical analysis
  - Trend visualization
```

## 🧩 Component Breakdown

### Backend Components

```
api.py (Main Server)
├── FastAPI app initialization
├── CORS middleware
├── Pydantic models (request/response validation)
├── 5 route handlers
└── Helper functions (_generate_action)

model_loader.py (ML Model Manager)
├── __init__: Set up paths
├── load_models(): Discover and load .pkl files
├── is_loaded(): Check if real models available
├── get_model_info(): Return metadata
└── predict_proba(): Run inference (real or mock)

adapter.py (Data Transformer)
├── __init__: Define feature mappings
├── map_input(): Convert list → numpy array
├── map_csv_row(): Convert dict → list
└── get_expected_columns(): Return feature names
```

### Frontend Components

```
App.jsx (Main Application)
├── State Management
│   ├── mode (24/50)
│   ├── features (slider values)
│   ├── result (prediction response)
│   ├── history (chart data)
│   ├── isMuted (voice control)
│   └── replay state (isPlaying, replayIndex)
│
├── Functions
│   ├── speak(): Voice synthesis
│   ├── fetchPrediction(): API call
│   ├── handleSliderChange(): Update features
│   └── useEffect(): Replay loop
│
└── UI Sections
    ├── Header (title, mode toggle, mute)
    ├── Left Panel (sliders, predict button)
    ├── Center Panel (gauge, status, action)
    └── Right Panel (trend chart)

Gauge.jsx (Risk Meter)
├── Props: score (0.0 to 1.0)
├── Calculate rotation angle
├── Determine color (green/amber/red)
└── Render SVG with animation
```

## 🔐 Security Considerations

### Current (MVP/Hackathon)
```
✅ CORS: Open (allow_origins=["*"])
✅ Input Validation: Pydantic models
✅ Error Handling: Try-catch blocks
❌ Authentication: None
❌ Rate Limiting: None
❌ HTTPS: HTTP only
```

### Production Recommendations
```
🔒 CORS: Specific origins only
🔒 Authentication: JWT tokens
🔒 Rate Limiting: Per-user quotas
🔒 HTTPS: SSL/TLS certificates
🔒 Input Sanitization: Additional validation
🔒 Logging: Audit trails
🔒 Secrets: Environment variables
```

## 📊 Performance Characteristics

### Backend
```
Mock Mode:
  - Latency: ~5-10ms
  - Throughput: 500-1000 req/s
  - CPU: Minimal

Real Model:
  - Latency: ~50-200ms (depends on model)
  - Throughput: 50-200 req/s
  - CPU: Moderate
  - Memory: ~100-500MB per model
```

### Frontend
```
Initial Load: ~1-2s
Prediction Update: ~100-300ms (including API)
Replay Frame: 1000ms (configurable)
Chart Update: ~50ms
Voice Synthesis: ~500-1000ms
```

## 🔌 Integration Points

### Adding New Models
```python
# 1. Add to model_loader.py
files = {
    "24": "24bus_model.pkl",
    "50": "50bus_model.pkl",
    "118": "118bus_model.pkl"  # NEW
}

# 2. Add to adapter.py
self.feature_columns = {
    "24": [...],
    "50": [...],
    "118": [...]  # NEW
}

# 3. Update frontend mode selector
<button onClick={() => setMode("118")}>118-Bus</button>
```

### Adding New Features
```python
# 1. Update adapter.py
self.feature_columns = {
    "24": ['V_mag', 'Angle', 'Load_P', 'Load_Q', 'Line_Flow', 'Frequency']
}

# 2. Update frontend sliders
const labels = ['Voltage', 'Angle', 'Active', 'Reactive', 'Flow', 'Frequency']

# 3. Retrain models with new features
```

### Adding Database
```python
# Example: Store predictions
from sqlalchemy import create_engine

@app.post("/predict")
async def predict(req: PredictRequest):
    result = # ... prediction logic
    
    # Store in database
    db.predictions.insert({
        "timestamp": datetime.now(),
        "mode": req.mode,
        "features": req.features,
        "result": result
    })
    
    return result
```

## 🎯 Design Decisions

### Why FastAPI?
- ✅ Modern, fast, async support
- ✅ Automatic API documentation
- ✅ Type validation with Pydantic
- ✅ Easy to learn and deploy

### Why React?
- ✅ Component-based architecture
- ✅ Large ecosystem
- ✅ Fast rendering with Virtual DOM
- ✅ Easy state management

### Why Mock Mode?
- ✅ Immediate demo without models
- ✅ Development without ML expertise
- ✅ Testing frontend independently
- ✅ Graceful degradation

### Why Separate Backend/Frontend?
- ✅ Independent scaling
- ✅ Technology flexibility
- ✅ Easier testing
- ✅ Clear separation of concerns

## 📈 Scalability Path

```
Current (MVP)
└─→ Single server, in-memory

Phase 1 (Production)
├─→ Load balancer
├─→ Multiple backend instances
├─→ Redis cache
└─→ PostgreSQL database

Phase 2 (Scale)
├─→ Kubernetes cluster
├─→ Model serving (TensorFlow Serving)
├─→ Message queue (RabbitMQ)
└─→ Monitoring (Prometheus + Grafana)

Phase 3 (Enterprise)
├─→ Multi-region deployment
├─→ CDN for frontend
├─→ Microservices architecture
└─→ Real-time streaming (WebSockets)
```

---

**This architecture is designed for rapid development and easy scaling** 🚀
