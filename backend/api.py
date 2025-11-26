"""GridGuardian AI - FastAPI Backend
Main API endpoints for grid stability prediction"""
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict
import pandas as pd
import io
from model_loader import ModelManager
from adapter import Adapter

# Initialize FastAPI app
app = FastAPI(
    title="GridGuardian AI API",
    description="Real-time grid stability and voltage collapse prediction",
    version="1.0.0"
)

# Configure CORS - open for hackathon MVP
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize model manager and adapter
models = ModelManager(models_dir="../models")
adapter = Adapter()

# Request/Response models
class PredictRequest(BaseModel):
    mode: str  # "24" or "50"
    features: List[float]
    
    class Config:
        json_schema_extra = {
            "example": {
                "mode": "24",
                "features": [65.0, 45.0, 30.0, 55.0]
            }
        }

class PredictResponse(BaseModel):
    stability: str
    risk_score: float
    collapse_risk: str
    recommended_action: str
    confidence: float

class BatchPredictResponse(BaseModel):
    predictions: List[Dict]
    summary: Dict

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint to verify API is running"""
    return {
        "status": "healthy",
        "models_loaded": models.is_loaded(),
        "available_models": ["24", "50"]
    }

# Main prediction endpoint
@app.post("/predict", response_model=PredictResponse)
async def predict(req: PredictRequest):
    """Predict grid stability and voltage collapse risk
    
    Args:
        req: PredictRequest with mode and features
        
    Returns:
        PredictResponse with stability status, risk scores, and recommendations
    """
    try:
        # Validate mode
        if req.mode not in ["24", "50"]:
            raise HTTPException(status_code=400, detail="Mode must be '24' or '50'")
        
        # Map input features to model format
        x = adapter.map_input(req.features)
        
        # Get predictions from model
        prob = models.predict_proba(req.mode, x)
        
        # Determine stability status
        stability = "unstable" if prob['stability'] > 0.5 else "stable"
        
        # Determine collapse risk level
        collapse_prob = prob.get('collapse', prob['stability'])  # Fallback if no separate collapse model
        if collapse_prob > 0.75:
            collapse_risk = "high"
        elif collapse_prob > 0.4:
            collapse_risk = "medium"
        else:
            collapse_risk = "low"
        
        # Generate recommended action
        recommended_action = _generate_action(stability, collapse_risk, req.features, req.mode)
        
        # Calculate confidence (inverse of how close to threshold)
        confidence = abs(prob['stability'] - 0.5) * 2  # 0 at threshold, 1 at extremes
        
        return PredictResponse(
            stability=stability,
            risk_score=float(prob['stability']),
            collapse_risk=collapse_risk,
            recommended_action=recommended_action,
            confidence=float(confidence)
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

# Batch prediction endpoint for CSV upload and replay
@app.post("/batch_predict", response_model=BatchPredictResponse)
async def batch_predict(
    mode: str,
    file: UploadFile = File(...)
):
    """Batch prediction from CSV file for replay mode
    
    Args:
        mode: "24" or "50" bus system
        file: CSV file with features
        
    Returns:
        BatchPredictResponse with time-series predictions and summary
    """
    try:
        # Read CSV file
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        
        # Validate columns
        expected_cols = adapter.get_expected_columns(mode)
        if not all(col in df.columns for col in expected_cols):
            raise HTTPException(
                status_code=400,
                detail=f"CSV must contain columns: {expected_cols}"
            )
        
        predictions = []
        unstable_count = 0
        high_risk_count = 0
        
        # Process each row
        for idx, row in df.iterrows():
            features = [row[col] for col in expected_cols]
            x = adapter.map_input(features)
            prob = models.predict_proba(mode, x)
            
            stability = "unstable" if prob['stability'] > 0.5 else "stable"
            collapse_prob = prob.get('collapse', prob['stability'])
            
            if collapse_prob > 0.75:
                collapse_risk = "high"
                high_risk_count += 1
            elif collapse_prob > 0.4:
                collapse_risk = "medium"
            else:
                collapse_risk = "low"
            
            if stability == "unstable":
                unstable_count += 1
            
            predictions.append({
                "t": idx,
                "stability": stability,
                "risk_score": float(prob['stability']),
                "collapse_risk": collapse_risk,
                "timestamp": row.get('timestamp', None)
            })
        
        # Generate summary statistics
        summary = {
            "total_samples": len(predictions),
            "unstable_count": unstable_count,
            "high_risk_count": high_risk_count,
            "avg_risk_score": sum(p['risk_score'] for p in predictions) / len(predictions),
            "max_risk_score": max(p['risk_score'] for p in predictions),
            "critical_periods": [p['t'] for p in predictions if p['collapse_risk'] == 'high']
        }
        
        return BatchPredictResponse(
            predictions=predictions,
            summary=summary
        )
    
    except pd.errors.EmptyDataError:
        raise HTTPException(status_code=400, detail="Empty CSV file")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch prediction error: {str(e)}")

# Helper function to generate recommended actions
def _generate_action(stability: str, collapse_risk: str, features: List[float], mode: str) -> str:
    """Generate context-aware recommended actions"""
    if collapse_risk == "high":
        # Critical actions for high collapse risk
        actions = [
            "URGENT: Isolate line 3-4 immediately",
            "Reduce load by 20-30% in affected zones",
            "Activate emergency capacitor banks",
            "Alert system operator for manual intervention"
        ]
        return " | ".join(actions)
    
    elif collapse_risk == "medium":
        if stability == "unstable":
            return "WARNING: System unstable. Prepare load shedding. Monitor voltage levels closely. Consider activating reserves."
        else:
            return "CAUTION: Elevated risk detected. Increase monitoring frequency. Verify generator status. Prepare contingency plans."
    
    else:  # Low risk
        if stability == "unstable":
            return "Minor instability detected. Continue monitoring. Check for localized disturbances."
        else:
            return "System operating normally. Maintain standard monitoring protocols."

# Endpoint to get model info
@app.get("/model_info")
async def model_info():
    """Get information about loaded models"""
    return {
        "24_bus": {
            "features": adapter.get_expected_columns("24"),
            "description": "IEEE 24-bus Reliability Test System",
            "training_samples": models.get_model_info("24")
        },
        "50_bus": {
            "features": adapter.get_expected_columns("50"),
            "description": "IEEE 50-bus Test System",
            "training_samples": models.get_model_info("50")
        }
    }

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
