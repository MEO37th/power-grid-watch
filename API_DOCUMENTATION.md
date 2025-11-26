# GridGuardian AI - API Documentation

## Base URL
```
http://localhost:8000
```

## Endpoints

### 1. Root Endpoint
**GET** `/`

Returns API information and available endpoints.

**Response:**
```json
{
  "name": "GridGuardian AI API",
  "version": "1.0.0",
  "status": "operational",
  "endpoints": {
    "health": "/health",
    "predict": "/predict",
    "batch_predict": "/batch_predict",
    "model_info": "/model_info"
  }
}
```

---

### 2. Health Check
**GET** `/health`

Check if the API is running and models are loaded.

**Response:**
```json
{
  "status": "healthy",
  "models_loaded": true,
  "available_models": ["24", "50"]
}
```

---

### 3. Single Prediction
**POST** `/predict`

Predict grid stability for a single set of features.

**Request Body:**
```json
{
  "mode": "24",
  "features": [0.65, 0.45, 0.30, 0.55, 0.50]
}
```

**Parameters:**
- `mode` (string): Bus system type - "24" or "50"
- `features` (array): Feature values in order:
  1. Voltage Magnitude (V_mag)
  2. Angle
  3. Active Load (Load_P)
  4. Reactive Load (Load_Q)
  5. Line Flow

**Response:**
```json
{
  "stability": "stable",
  "risk_score": 0.35,
  "collapse_risk": "low",
  "recommended_action": "System operating normally. Maintain standard monitoring protocols.",
  "confidence": 0.70
}
```

**Response Fields:**
- `stability`: "stable" or "unstable"
- `risk_score`: Float between 0.0 and 1.0 (probability of instability)
- `collapse_risk`: "low", "medium", or "high"
- `recommended_action`: Context-aware action recommendation
- `confidence`: Float between 0.0 and 1.0 (prediction confidence)

---

### 4. Batch Prediction (CSV Upload)
**POST** `/batch_predict`

Upload a CSV file for batch predictions (useful for replay mode).

**Parameters:**
- `mode` (query string): "24" or "50"
- `file` (form-data): CSV file with feature columns

**CSV Format:**
```csv
V_mag,Angle,Load_P,Load_Q,Line_Flow,timestamp
0.65,0.45,0.30,0.55,0.50,2024-01-01 00:00:00
0.70,0.50,0.35,0.60,0.55,2024-01-01 00:01:00
```

**Response:**
```json
{
  "predictions": [
    {
      "t": 0,
      "stability": "stable",
      "risk_score": 0.35,
      "collapse_risk": "low",
      "timestamp": "2024-01-01 00:00:00"
    }
  ],
  "summary": {
    "total_samples": 100,
    "unstable_count": 15,
    "high_risk_count": 3,
    "avg_risk_score": 0.42,
    "max_risk_score": 0.89,
    "critical_periods": [45, 67, 89]
  }
}
```

---

### 5. Model Information
**GET** `/model_info`

Get information about loaded models and expected features.

**Response:**
```json
{
  "24_bus": {
    "features": ["V_mag", "Angle", "Load_P", "Load_Q", "Line_Flow"],
    "description": "IEEE 24-bus Reliability Test System",
    "training_samples": {
      "loaded": true,
      "path": "../models/24bus_model.pkl"
    }
  },
  "50_bus": {
    "features": ["V_mag", "Angle", "Load_P", "Load_Q", "Line_Flow"],
    "description": "IEEE 50-bus Test System",
    "training_samples": {
      "loaded": false,
      "mock": true
    }
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Mode must be '24' or '50'"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Prediction error: [error message]"
}
```

---

## Risk Level Thresholds

### Collapse Risk
- **High**: risk_score > 0.75
- **Medium**: 0.4 < risk_score ≤ 0.75
- **Low**: risk_score ≤ 0.4

### Stability
- **Unstable**: risk_score > 0.5
- **Stable**: risk_score ≤ 0.5

---

## Recommended Actions by Risk Level

### High Collapse Risk
- URGENT: Isolate line 3-4 immediately
- Reduce load by 20-30% in affected zones
- Activate emergency capacitor banks
- Alert system operator for manual intervention

### Medium Collapse Risk (Unstable)
- WARNING: System unstable
- Prepare load shedding
- Monitor voltage levels closely
- Consider activating reserves

### Medium Collapse Risk (Stable)
- CAUTION: Elevated risk detected
- Increase monitoring frequency
- Verify generator status
- Prepare contingency plans

### Low Collapse Risk (Unstable)
- Minor instability detected
- Continue monitoring
- Check for localized disturbances

### Low Collapse Risk (Stable)
- System operating normally
- Maintain standard monitoring protocols

---

## Testing the API

### Using curl
```bash
# Health check
curl http://localhost:8000/health

# Single prediction
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"mode": "24", "features": [0.65, 0.45, 0.30, 0.55, 0.50]}'

# Model info
curl http://localhost:8000/model_info
```

### Using Python
```python
import requests

# Single prediction
response = requests.post(
    "http://localhost:8000/predict",
    json={
        "mode": "24",
        "features": [0.65, 0.45, 0.30, 0.55, 0.50]
    }
)
print(response.json())
```

### Using the Test Script
```bash
cd backend
python test_api.py
```

---

## Interactive API Documentation

FastAPI provides automatic interactive documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

These interfaces allow you to test all endpoints directly from your browser.
