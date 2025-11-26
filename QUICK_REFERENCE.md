# GridWatch - Quick Reference Card

## 🚀 Start Commands

### Windows (One-Click)
```
Double-click: START_BACKEND.bat
Double-click: START_FRONTEND.bat
```

### Manual
```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn api:app --reload

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| API Docs (ReDoc) | http://localhost:8000/redoc |

## 📡 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | API info |
| GET | `/health` | Health check |
| POST | `/predict` | Single prediction |
| POST | `/batch_predict` | CSV upload |
| GET | `/model_info` | Model details |

## 🧪 Quick Test

```bash
# Health check
curl http://localhost:8000/health

# Prediction
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"mode":"24","features":[0.5,0.5,0.5,0.5,0.5]}'

# Run test suite
cd backend
python test_api.py
```

## 📊 Risk Levels

| Risk Score | Collapse Risk | Stability |
|------------|---------------|-----------|
| 0.0 - 0.4 | Low | Stable |
| 0.4 - 0.5 | Low | Stable |
| 0.5 - 0.75 | Medium | Unstable |
| 0.75 - 1.0 | High | Unstable |

## 🎛️ Feature Order

1. Voltage Magnitude (V_mag)
2. Angle
3. Active Load (Load_P)
4. Reactive Load (Load_Q)
5. Line Flow

## 🎨 UI Controls

| Control | Action |
|---------|--------|
| Sliders | Adjust feature values |
| Predict Stability | Get single prediction |
| Replay Demo | Run fault scenario |
| 24-Bus / 50-Bus | Switch models |
| 🔊 / 🔇 | Toggle voice alarm |

## 📁 File Locations

| File | Purpose |
|------|---------|
| `models/24bus_model.pkl` | 24-bus trained model |
| `models/50bus_model.pkl` | 50-bus trained model |
| `assets/sample_data.csv` | Test data |
| `backend/api.py` | Main API |
| `frontend/src/App.jsx` | Main UI |

## 🔧 Customization

### Change Risk Thresholds
Edit `backend/api.py`:
```python
# Line ~90
stability = "unstable" if prob['stability'] > 0.5 else "stable"

# Lines ~95-100
if collapse_prob > 0.75:  # High threshold
    collapse_risk = "high"
elif collapse_prob > 0.4:  # Medium threshold
    collapse_risk = "medium"
```

### Change UI Colors
Edit `frontend/tailwind.config.js`:
```javascript
colors: {
  primary: '#0f172a',  // Background
  accent: '#10b981',   // Green
  warn: '#f59e0b',     // Amber
  danger: '#ef4444',   // Red
}
```

### Add Features
Edit `backend/adapter.py`:
```python
self.feature_columns = {
    "24": ['V_mag', 'Angle', 'Load_P', 'Load_Q', 'Line_Flow'],
    "50": ['V_mag', 'Angle', 'Load_P', 'Load_Q', 'Line_Flow']
}
```

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 8000 in use | Kill process or change port |
| Module not found | `pip install -r requirements.txt` |
| npm errors | Delete `node_modules`, run `npm install` |
| CORS errors | Check backend is running |
| Voice not working | Check browser permissions |
| Mock predictions | Add .pkl files to `models/` |

## 📝 Common Tasks

### Add Your Model
```bash
# 1. Copy your .pkl file
cp your_model.pkl models/24bus_model.pkl

# 2. Restart backend
# Ctrl+C in backend terminal
uvicorn api:app --reload

# 3. Verify
curl http://localhost:8000/health
# Should show "models_loaded": true
```

### Test Batch Prediction
```bash
curl -X POST "http://localhost:8000/batch_predict?mode=24" \
  -F "file=@assets/sample_data.csv"
```

### Create Custom CSV
```csv
V_mag,Angle,Load_P,Load_Q,Line_Flow,timestamp
0.65,0.45,0.30,0.55,0.50,2024-01-01 00:00:00
0.70,0.50,0.35,0.60,0.55,2024-01-01 00:01:00
```

## 🎯 Demo Script

**60-Second Pitch:**

1. **(0:00)** "GridWatch monitors power grid stability in real-time"
2. **(0:15)** Move sliders → "System stable, low risk"
3. **(0:25)** Click Replay Demo → "Simulating fault..."
4. **(0:40)** Gauge turns red → Voice: "Warning. High risk..."
5. **(0:50)** Show action → "AI recommends load shedding"
6. **(0:55)** "Future: Hardware integration for auto-response"

## 📚 Documentation

| Document | Content |
|----------|---------|
| README.md | Overview & setup |
| API_DOCUMENTATION.md | Complete API reference |
| TESTING.md | Testing guide |
| CHANGELOG.md | What changed |
| IMPLEMENTATION_SUMMARY.md | Technical details |
| QUICK_REFERENCE.md | This file |

## 🎓 Key Features

✅ Real-time predictions  
✅ Voice alarms  
✅ Batch processing  
✅ Confidence scoring  
✅ Context-aware actions  
✅ Mock mode (no models needed)  
✅ Interactive API docs  
✅ Automated tests  
✅ Professional UI  
✅ Responsive design  

## 💡 Pro Tips

1. **Use Swagger UI** (`/docs`) for API testing
2. **Check `/health`** to verify model loading
3. **Run `test_api.py`** before demos
4. **Use mock mode** for quick demos
5. **Test voice** before presentations
6. **Keep sample_data.csv** for batch demos
7. **Customize thresholds** for your use case
8. **Read TESTING.md** for detailed guides

## 🔗 Quick Links

- Frontend: http://localhost:5173
- API Docs: http://localhost:8000/docs
- Health: http://localhost:8000/health
- Model Info: http://localhost:8000/model_info

---

**Print this for quick reference during development!** 📋
