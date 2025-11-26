import joblib
import os
import numpy as np

class ModelManager:
    def __init__(self, models_dir="../models"):
        self.models_dir = models_dir
        self.models = {}
        self.scalers = {}
        self.model_metadata = {}
        self.load_models()
    
    def load_models(self):
        # List your specific filenames here
        files = {
            "24": "24bus_model.pkl",
            "50": "50bus_model.pkl"
        }
        
        for mode, filename in files.items():
            path = os.path.join(self.models_dir, filename)
            if os.path.exists(path):
                print(f"✓ Loading {mode}-bus model from {path}...")
                try:
                    # Assuming model pipeline includes scaler, otherwise load scaler separately
                    self.models[mode] = joblib.load(path)
                    self.model_metadata[mode] = {"loaded": True, "path": path}
                    print(f"  Model loaded successfully")
                except Exception as e:
                    print(f"  Error loading model: {e}")
                    self.models[mode] = None
                    self.model_metadata[mode] = {"loaded": False, "error": str(e)}
            else:
                print(f"⚠ Warning: {filename} not found. Using Mock Model for demo.")
                self.models[mode] = None
                self.model_metadata[mode] = {"loaded": False, "mock": True}
    
    def is_loaded(self) -> bool:
        """Check if any real models are loaded"""
        return any(model is not None for model in self.models.values())
    
    def get_model_info(self, mode: str) -> dict:
        """Get metadata about a specific model"""
        return self.model_metadata.get(mode, {"loaded": False})
    
    def predict_proba(self, mode, features):
        model = self.models.get(mode)
        
        # --- REAL MODEL LOGIC (If .pkl exists) ---
        if model:
            features_array = np.array(features).reshape(1, -1)
            probs = model.predict_proba(features_array)[0]
            
            return {
                "stability": probs[1], 
                "collapse": probs[1]
            }
        
        # --- IMPROVED DYNAMIC MOCK LOGIC ---
        # If no model is loaded, we simulate grid physics.
        # features = [V_mag, Angle, Load_P, Load_Q, Line_Flow]
        
        try:
            v_mag = features[0]   # Ideal is 1.0
            angle = features[1]   # Ideal is 0.0
            load_p = features[2]  # Lower is better
            load_q = features[3]  # Lower is better
            flow = features[4]    # Lower is better
            
            # 1. Voltage Deviation Risk (V should be close to 1.0)
            # If V drops below 0.9 or goes above 1.1, risk spikes.
            v_risk = abs(v_mag - 1.0) * 3.5
            
            # 2. Angle Instability (High angle difference is bad)
            angle_risk = abs(angle) * 0.5
            
            # 3. Load Stress (High P or Q increases collapse risk)
            load_risk = (load_p + load_q) * 0.3
            
            # 4. Line Congestion
            flow_risk = flow * 0.4
            
            # Combine them
            total_risk = v_risk + angle_risk + load_risk + flow_risk
            
            # Clamp between 0.05 (base noise) and 0.99 (max danger)
            final_risk = min(max(total_risk, 0.05), 0.99)
            
            return {
                "stability": final_risk,
                "collapse": final_risk * 1.2 if v_mag < 0.9 else final_risk * 0.8
            }
        except Exception as e:
            return {"stability": 0.5, "collapse": 0.5}
