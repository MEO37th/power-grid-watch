# 🚀 START HERE - GridWatch Quick Setup

Welcome to GridWatch! This guide will get you running in 5 minutes.

---

## ⚡ Super Quick Start (Windows)

### Step 1: Start Backend
```
Double-click: START_BACKEND.bat
```
Wait for: "Uvicorn running on http://0.0.0.0:8000"

### Step 2: Start Frontend (New Terminal)
```
Double-click: START_FRONTEND.bat
```
Wait for: "Local: http://localhost:5173"

### Step 3: Open Browser
```
http://localhost:5173
```

**That's it! You're running!** 🎉

---

## 🎮 Try These Features

1. **Move the sliders** → See risk gauge update
2. **Click "Predict Stability"** → Get instant prediction
3. **Click "Replay Demo"** → Watch fault scenario
4. **Unmute (🔊)** → Hear voice alarms
5. **Toggle 24-Bus/50-Bus** → Switch models

---

## 📚 Documentation Guide

### New to the Project?
Start with: **README.md**

### Want to Test the API?
Read: **API_DOCUMENTATION.md**

### Need Quick Commands?
Check: **QUICK_REFERENCE.md**

### Want to Understand Architecture?
See: **ARCHITECTURE.md**

### Ready to Test?
Follow: **TESTING.md**

### Deploying?
Review: **DEPLOYMENT_COMPLETE.md**

---

## 🔧 Manual Setup (If Batch Files Don't Work)

### Backend
```bash
cd grid-guardian-ai/backend
pip install -r requirements.txt
python -m uvicorn api:app --reload
```

### Frontend (New Terminal)
```bash
cd grid-guardian-ai/frontend
npm install
npm run dev
```

---

## ✅ Verify Everything Works

### Test 1: Backend Health
```bash
curl http://localhost:8000/health
```
Expected: `{"status": "healthy", ...}`

### Test 2: API Prediction
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"mode":"24","features":[0.5,0.5,0.5,0.5,0.5]}'
```
Expected: `{"stability": "stable", ...}`

### Test 3: Frontend
Open browser to: http://localhost:5173
Expected: See GridWatch dashboard

### Test 4: Run Test Suite
```bash
cd backend
python test_api.py
```
Expected: All tests pass ✓

---

## 🎯 For Your Hackathon Demo

### Pre-Demo Checklist
- [ ] Backend running (check http://localhost:8000/health)
- [ ] Frontend running (check http://localhost:5173)
- [ ] Test sliders work
- [ ] Test replay demo
- [ ] Test voice alarm (unmute first!)
- [ ] Practice 60-second pitch

### 60-Second Demo Script
```
(0:00) "GridWatch monitors power grid stability in real-time."
(0:15) [Move sliders] "System stable, low risk."
(0:25) [Click Replay] "Simulating fault scenario..."
(0:40) [Red gauge + voice] "AI detects collapse risk, triggers alarm."
(0:55) "Future: Hardware integration for automated response."
```

---

## 🆘 Troubleshooting

### Backend won't start
- Check Python installed: `python --version`
- Install dependencies: `pip install -r requirements.txt`
- Check port 8000 free: `netstat -ano | findstr :8000`

### Frontend won't start
- Check Node installed: `node --version`
- Install dependencies: `npm install`
- Check port 5173 free: `netstat -ano | findstr :5173`

### "Module not found" errors
```bash
# Backend
cd backend
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### Voice alarm not working
- Check browser permissions (allow microphone/audio)
- Click unmute button (🔊)
- Try different browser (Chrome recommended)

### Predictions seem random
- This is normal in mock mode (no .pkl files)
- Add your trained models to `models/` directory
- Restart backend

---

## 📁 Project Structure

```
grid-guardian-ai/
├── START_BACKEND.bat       ← Click to start backend
├── START_FRONTEND.bat      ← Click to start frontend
├── START_HERE.md          ← You are here!
├── README.md              ← Project overview
├── QUICK_REFERENCE.md     ← Command cheat sheet
│
├── backend/
│   ├── api.py             ← Main API server
│   ├── model_loader.py    ← ML model manager
│   ├── adapter.py         ← Data transformer
│   ├── test_api.py        ← Test suite
│   └── requirements.txt   ← Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx        ← Main UI
│   │   └── components/
│   │       └── Gauge.jsx  ← Risk gauge
│   └── package.json       ← Node dependencies
│
├── models/                ← Put your .pkl files here
└── assets/
    └── sample_data.csv    ← Test data
```

---

## 🎓 Learning Path

### Day 1: Get Running
1. Follow Quick Start above
2. Read README.md
3. Test all features in UI
4. Run test suite

### Day 2: Understand API
1. Read API_DOCUMENTATION.md
2. Test endpoints with curl
3. Try Swagger UI (http://localhost:8000/docs)
4. Upload sample CSV

### Day 3: Customize
1. Read ARCHITECTURE.md
2. Adjust risk thresholds
3. Modify UI colors
4. Add your models

### Day 4: Deploy
1. Read DEPLOYMENT_COMPLETE.md
2. Test on different machines
3. Prepare demo
4. Practice pitch

---

## 🔗 Important URLs

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:5173 |
| **Backend API** | http://localhost:8000 |
| **API Docs (Interactive)** | http://localhost:8000/docs |
| **Health Check** | http://localhost:8000/health |
| **Model Info** | http://localhost:8000/model_info |

---

## 💡 Pro Tips

1. **Use Swagger UI** for API testing (http://localhost:8000/docs)
2. **Check health endpoint** before demos
3. **Test voice alarm** in private (it's loud!)
4. **Use mock mode** for quick demos
5. **Read QUICK_REFERENCE.md** for commands
6. **Keep sample_data.csv** for batch testing

---

## 🎉 You're Ready!

Your GridWatch application is fully functional and ready for:
- ✅ Development
- ✅ Testing  
- ✅ Demonstration
- ✅ Hackathon presentation

**Need help?** Check the documentation files listed above.

**Ready to customize?** See ARCHITECTURE.md for technical details.

**Want to deploy?** Read DEPLOYMENT_COMPLETE.md for next steps.

---

## 📞 Quick Help

| Issue | Solution |
|-------|----------|
| Backend errors | Check `backend/TESTING.md` |
| Frontend errors | Check browser console (F12) |
| API questions | Read `API_DOCUMENTATION.md` |
| General questions | Read `README.md` |

---

**Good luck with your hackathon!** 🚀⚡

*Built with precision for GridWatch AI*
