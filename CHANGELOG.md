# Changelog

## [1.0.0] - Enhanced Backend Implementation

### Added
- **Batch Prediction Endpoint** (`/batch_predict`)
  - CSV file upload support for time-series analysis
  - Summary statistics (total samples, unstable count, high risk count)
  - Critical period identification
  - Useful for replay mode and historical analysis

- **Model Info Endpoint** (`/model_info`)
  - Returns expected feature columns for each bus system
  - Shows model loading status and metadata
  - Helps with debugging and integration

- **Enhanced Error Handling**
  - Proper HTTP status codes (400, 500)
  - Detailed error messages
  - Graceful fallback to mock mode if models fail

- **Confidence Scoring**
  - Added confidence metric to predictions
  - Based on distance from decision threshold
  - Helps identify borderline cases

- **Context-Aware Actions**
  - Multi-level action recommendations
  - Considers both stability and collapse risk
  - Provides specific operational guidance

- **Model Metadata Tracking**
  - Tracks which models are loaded
  - Records loading errors
  - Provides mock mode indicators

### Enhanced
- **Model Loader**
  - Better error handling during model loading
  - Status tracking for each model
  - Improved logging with visual indicators (✓, ⚠)

- **Adapter**
  - Added `get_expected_columns()` method
  - Support for different feature sets per bus system
  - Better type hints

- **API Documentation**
  - Comprehensive API documentation in `API_DOCUMENTATION.md`
  - Test script (`test_api.py`) for endpoint verification
  - Example requests and responses

### Technical Improvements
- Type hints throughout codebase
- Pydantic models for request/response validation
- Async endpoint definitions
- Better separation of concerns

### Files Modified
- `backend/api.py` - Complete rewrite with new endpoints
- `backend/model_loader.py` - Enhanced with metadata tracking
- `backend/adapter.py` - Added column mapping methods

### Files Added
- `backend/test_api.py` - Automated test suite
- `API_DOCUMENTATION.md` - Complete API reference
- `CHANGELOG.md` - This file

### Breaking Changes
None - All existing endpoints remain compatible

### Migration Notes
- No changes required for existing frontend code
- New endpoints are additive
- Confidence field added to `/predict` response (non-breaking)
