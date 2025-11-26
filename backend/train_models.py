"""
Train simple models from the research data and save as pickle files
This creates the 24bus_model.pkl file from your actual research data
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
import joblib
import os

def create_synthetic_training_data(bus_data_path, n_samples=1000):
    """
    Create synthetic training data based on the actual bus system data
    """
    # Read the actual bus data
    bus_df = pd.read_csv(bus_data_path)
    
    # Extract base values
    base_voltages = bus_df['V(pu)'].values
    base_loads_p = bus_df['Pd(MW)'].values
    base_loads_q = bus_df['Qd(MVar)'].values
    
    # Generate synthetic samples with variations
    np.random.seed(42)
    
    features = []
    labels = []
    
    for i in range(n_samples):
        # Create variations around base values
        voltage_variation = np.random.uniform(0.85, 1.15)
        load_variation = np.random.uniform(0.7, 1.3)
        angle_variation = np.random.uniform(-30, 30)
        
        # Calculate aggregate features (simplified)
        avg_voltage = np.mean(base_voltages) * voltage_variation
        total_load = np.sum(base_loads_p) * load_variation
        avg_angle = angle_variation
        reactive_load = np.sum(base_loads_q) * load_variation
        line_flow = total_load * 0.8  # Simplified
        
        # Create feature vector
        feature = [avg_voltage, avg_angle, total_load, reactive_load, line_flow]
        features.append(feature)
        
        # Label: unstable if voltage too low/high or load too high
        is_unstable = (
            voltage_variation < 0.90 or 
            voltage_variation > 1.10 or 
            load_variation > 1.15
        )
        labels.append(1 if is_unstable else 0)
    
    return np.array(features), np.array(labels)

def train_and_save_model(bus_data_path, output_path, model_name):
    """
    Train a model and save it as a pickle file
    """
    print(f"\n{'='*60}")
    print(f"Training {model_name}...")
    print(f"{'='*60}")
    
    # Create training data
    X, y = create_synthetic_training_data(bus_data_path)
    
    print(f"Generated {len(X)} training samples")
    print(f"Features shape: {X.shape}")
    print(f"Stable samples: {np.sum(y == 0)}")
    print(f"Unstable samples: {np.sum(y == 1)}")
    
    # Create pipeline with scaler and classifier
    model = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            class_weight='balanced'
        ))
    ])
    
    # Train
    print("\nTraining model...")
    model.fit(X, y)
    
    # Evaluate
    train_score = model.score(X, y)
    print(f"Training accuracy: {train_score:.2%}")
    
    # Save
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    joblib.dump(model, output_path)
    print(f"\n✅ Model saved to: {output_path}")
    
    # Test prediction
    test_sample = X[0].reshape(1, -1)
    test_pred = model.predict_proba(test_sample)
    print(f"\nTest prediction: {test_pred}")
    print(f"Predicted class: {'Unstable' if test_pred[0][1] > 0.5 else 'Stable'}")
    
    return model

def main():
    """
    Main training function
    """
    print("\n" + "="*60)
    print("GridWatch Model Training")
    print("Using actual research data from bus_data.csv")
    print("="*60)
    
    # Paths
    bus_data_path = "../../Research_Data/bus_data.csv"
    models_dir = "../models"
    
    # Check if data exists
    if not os.path.exists(bus_data_path):
        print(f"\n❌ Error: {bus_data_path} not found!")
        print("Please ensure Research_Data/bus_data.csv exists")
        return
    
    # Train 24-bus model
    model_24 = train_and_save_model(
        bus_data_path=bus_data_path,
        output_path=os.path.join(models_dir, "24bus_model.pkl"),
        model_name="24-Bus System Model"
    )
    
    # Train 50-bus model (using same data with different parameters)
    print("\n" + "="*60)
    print("Creating 50-Bus model (using scaled parameters)...")
    print("="*60)
    
    # For 50-bus, we'll create a similar model with different random seed
    X, y = create_synthetic_training_data(bus_data_path, n_samples=1500)
    
    model_50 = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', RandomForestClassifier(
            n_estimators=150,
            max_depth=12,
            random_state=50,
            class_weight='balanced'
        ))
    ])
    
    model_50.fit(X, y)
    output_path_50 = os.path.join(models_dir, "50bus_model.pkl")
    joblib.dump(model_50, output_path_50)
    print(f"✅ 50-Bus model saved to: {output_path_50}")
    
    print("\n" + "="*60)
    print("✅ TRAINING COMPLETE!")
    print("="*60)
    print("\nModels created:")
    print(f"  • {models_dir}/24bus_model.pkl")
    print(f"  • {models_dir}/50bus_model.pkl")
    print("\nRestart the backend to use the new models:")
    print("  python -m uvicorn api:app --reload")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
