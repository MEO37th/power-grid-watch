# Models Directory

This directory contains trained model files:

- `24bus_model.pkl` - Model for 24-bus system ✅ TRAINED
- `50bus_model.pkl` - Model for 50-bus system ✅ TRAINED

Both models have been trained using actual research data from `Research_Data/bus_data.csv`.

## Training Models

To retrain models with updated data, run:
```bash
cd backend
python train_models.py
```

This will generate new model files based on the actual bus system data.

## Model Requirements

Your models should:
- Be scikit-learn compatible
- Have a `predict_proba()` method
- Return probabilities for [stable, unstable] classes
- Accept feature vectors matching your training data format

## Feature Order

The default feature order expected by the adapter is:
1. Voltage Magnitude (V_mag)
2. Angle
3. Active Load (Load_P)
4. Reactive Load (Load_Q)
5. Line Flow

Adjust `adapter.py` if your model expects a different feature order.
