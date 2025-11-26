@echo off
echo Starting GridWatch Backend...
cd backend
python -m pip install -r requirements.txt
python -m uvicorn api:app --reload
