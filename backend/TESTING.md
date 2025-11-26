# Testing Guide for GridGuardian AI Backend

## Quick Start

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Start the Server
```bash
uvicorn api:app --reload
```

The server will start on `http://localhost:8000`

### 3. Run Automated Tests
```bash
python test_api.py
```

## Manual Testing

### Using Interactive Docs (Recommended)

FastAPI provides automatic interactive documentation:

1. Open your browser to: `http://localhost:8000/docs`
2. You'll see all endpoints with "Try it out" buttons
3. Click any endpoint, fill in parameters, and execute

### Using curl

#### Health Check
```bash
curl http://localhost:8000/health
```

#### Single Prediction (Stable System)
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "24",
    "features": [0.5, 0.5, 0.5, 0.5, 0.5]
  }'
```

#### Single Prediction (High Risk System)
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "24",
    "features": [1.2, 1.0, 0.9, 0.95, 1.1]
  }'
```

#### Model Info
```bash
curl http://localhost:8000/model_info
```

#### Batch Prediction (CSV Upload)
```bash
curl -X POST "http://localhost:8000/batch_predict?mode=24" \
  -F "file=@../assets/sample_data.csv"
```

### Using Python

```python
import requests

# Health check
response = requests.get("http://localhost:8000/health")
print(response.json())

# Single prediction
response = requests.post(
    "http://localhost:8000/predict",
    json={
        "mode": "24",
        "features": [0.65, 0.45, 0.30, 0.55, 0.50]
    }
)
result = response.json()
print(f"Stability: {result['stability']}")
print(f"Risk Score: {result['risk_score']}")
print(f"Action: {result['recommended_action']}")

# Batch prediction
with open("../assets/sample_data.csv", "rb") as f:
    response = requests.post(
        "http://localhost:8000/batch_predict?mode=24",
        files={"file": f}
    )
    batch_result = response.json()
    print(f"Total samples: {batch_result['summary']['total_samples']}")
    print(f"Unstable count: {batch_result['summary']['unstable_count']}")
```

## Expected Test Results

### Health Check
```json
{
  "status": "healthy",
  "models_loaded": false,
  "available_models": ["24", "50"]
}
```
Note: `models_loaded` will be `false` if using mock mode (no .pkl files)

### Stable System Prediction
Input: `[0.5, 0.5, 0.5, 0.5, 0.5]`

Expected:
- `stability`: "stable"
- `risk_score`: ~0.0 to 0.4
- `collapse_risk`: "low"
- `confidence`: > 0.2

### High Risk System Prediction
Input: `[1.2, 1.0, 0.9, 0.95, 1.1]`

Expected:
- `stability`: "unstable"
- `risk_score`: ~0.7 to 1.0
- `collapse_risk`: "high"
- `confidence`: > 0.4
- `recommended_action`: Contains "URGENT"

### Batch Prediction
Using `sample_data.csv` (20 samples with increasing then decreasing load):

Expected summary:
- `total_samples`: 20
- `unstable_count`: 5-10 (depending on threshold)
- `high_risk_count`: 2-5
- `critical_periods`: Array of indices where risk was high

## Testing with Real Models

If you have trained `.pkl` files:

1. Place them in the `models/` directory:
   - `24bus_model.pkl`
   - `50bus_model.pkl`

2. Restart the server

3. Check health endpoint - `models_loaded` should be `true`

4. Predictions will now use your actual models instead of mock logic

## Troubleshooting

### Server won't start
- Check if port 8000 is already in use
- Verify all dependencies are installed: `pip install -r requirements.txt`

### "Module not found" errors
- Make sure you're in the `backend` directory
- Reinstall dependencies: `pip install -r requirements.txt`

### Predictions seem random
- This is expected in mock mode (no .pkl files)
- Mock mode simulates risk based on first feature value
- Add real models to get actual predictions

### CSV upload fails
- Verify CSV has required columns: V_mag, Angle, Load_P, Load_Q, Line_Flow
- Check file encoding (should be UTF-8)
- Ensure no missing values in required columns

## Performance Testing

### Load Testing with Apache Bench
```bash
# Install apache bench (ab)
# Ubuntu: sudo apt-get install apache2-utils
# Mac: brew install httpd

# Test 1000 requests with 10 concurrent connections
ab -n 1000 -c 10 -p payload.json -T application/json \
  http://localhost:8000/predict
```

Create `payload.json`:
```json
{
  "mode": "24",
  "features": [0.65, 0.45, 0.30, 0.55, 0.50]
}
```

Expected performance:
- Mock mode: 500-1000 requests/second
- Real model: 50-200 requests/second (depends on model complexity)

## Integration Testing

Test the full stack (backend + frontend):

1. Start backend: `uvicorn api:app --reload`
2. Start frontend: `cd ../frontend && npm run dev`
3. Open browser to `http://localhost:5173`
4. Test features:
   - Move sliders and click "Predict Stability"
   - Click "Replay Demo" to test time-series
   - Toggle between 24-Bus and 50-Bus modes
   - Test voice alarm (unmute and trigger high risk)

## Continuous Integration

For CI/CD pipelines, use the test script:

```bash
# Start server in background
uvicorn api:app &
SERVER_PID=$!

# Wait for server to start
sleep 5

# Run tests
python test_api.py

# Check exit code
if [ $? -eq 0 ]; then
    echo "Tests passed"
else
    echo "Tests failed"
    exit 1
fi

# Cleanup
kill $SERVER_PID
```
