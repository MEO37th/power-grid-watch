"""Test script for GridGuardian AI API
Run this after starting the backend to verify all endpoints work"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_root():
    """Test root endpoint"""
    print("\n=== Testing Root Endpoint ===")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_health():
    """Test health check endpoint"""
    print("\n=== Testing Health Check ===")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_model_info():
    """Test model info endpoint"""
    print("\n=== Testing Model Info ===")
    response = requests.get(f"{BASE_URL}/model_info")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_predict():
    """Test prediction endpoint"""
    print("\n=== Testing Prediction Endpoint ===")
    
    # Test case 1: Stable system
    payload = {
        "mode": "24",
        "features": [0.5, 0.5, 0.5, 0.5, 0.5]
    }
    print(f"\nTest 1 - Stable System:")
    print(f"Input: {payload}")
    response = requests.post(f"{BASE_URL}/predict", json=payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    # Test case 2: High risk system
    payload = {
        "mode": "24",
        "features": [1.2, 0.8, 1.0, 0.9, 1.1]
    }
    print(f"\nTest 2 - High Risk System:")
    print(f"Input: {payload}")
    response = requests.post(f"{BASE_URL}/predict", json=payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    return response.status_code == 200

def test_predict_errors():
    """Test error handling"""
    print("\n=== Testing Error Handling ===")
    
    # Invalid mode
    payload = {
        "mode": "99",
        "features": [0.5, 0.5, 0.5, 0.5, 0.5]
    }
    print(f"\nTest - Invalid Mode:")
    response = requests.post(f"{BASE_URL}/predict", json=payload)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    
    return response.status_code == 400

def main():
    """Run all tests"""
    print("=" * 60)
    print("GridGuardian AI API Test Suite")
    print("=" * 60)
    
    try:
        results = {
            "Root": test_root(),
            "Health": test_health(),
            "Model Info": test_model_info(),
            "Predict": test_predict(),
            "Error Handling": test_predict_errors()
        }
        
        print("\n" + "=" * 60)
        print("Test Results Summary")
        print("=" * 60)
        for test_name, passed in results.items():
            status = "✓ PASSED" if passed else "✗ FAILED"
            print(f"{test_name}: {status}")
        
        all_passed = all(results.values())
        print("\n" + ("=" * 60))
        if all_passed:
            print("✓ All tests passed!")
        else:
            print("✗ Some tests failed")
        print("=" * 60)
        
    except requests.exceptions.ConnectionError:
        print("\n✗ ERROR: Could not connect to API")
        print("Make sure the backend is running: uvicorn api:app --reload")

if __name__ == "__main__":
    main()
