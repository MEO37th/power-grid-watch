@echo off
echo ========================================
echo GridWatch - Quick Test Script
echo ========================================
echo.

echo Testing Backend Health...
curl -s http://localhost:8000/health
echo.
echo.

echo Testing Low Risk Prediction...
curl -s -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d "{\"mode\":\"24\",\"features\":[0.5,0.5,0.5,0.5,0.5]}"
echo.
echo.

echo Testing High Risk Prediction (Should trigger alarm)...
curl -s -X POST http://localhost:8000/predict -H "Content-Type: application/json" -d "{\"mode\":\"24\",\"features\":[1.2,1.0,0.9,0.95,1.1]}"
echo.
echo.

echo ========================================
echo Test Complete!
echo.
echo Now test in browser:
echo 1. Open http://localhost:5173
echo 2. Click "Replay Demo"
echo 3. Listen for: "Danger! Warning! Grid Collapse Imminent!"
echo ========================================
pause
