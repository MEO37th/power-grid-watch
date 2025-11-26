import numpy as np
from typing import List

class Adapter:
    def __init__(self):
        # Load specific scalers here if they aren't inside the pickle pipeline
        # Define feature mappings for different bus systems
        self.feature_columns = {
            "24": ['V_mag', 'Angle', 'Load_P', 'Load_Q', 'Line_Flow'],
            "50": ['V_mag', 'Angle', 'Load_P', 'Load_Q', 'Line_Flow']
        }
    
    def map_input(self, features_list):
        """
        Transforms raw inputs (sliders/CSV) into the exact shape/scale
        the thesis model was trained on.
        """
        # Example: Convert list to numpy array
        vector = np.array(features_list, dtype=float)
        
        # TODO: Apply StandardScaler or MinMaxScaler here if needed
        # vector = self.scaler.transform(vector.reshape(1, -1))
        
        return vector
    
    def map_csv_row(self, row_dict):
        """Helper to convert CSV dict row to list based on feature columns"""
        # Define the exact order of columns your model expects
        feature_order = ['V_mag', 'Angle', 'Load_P', 'Load_Q', 'Line_Flow']
        
        return [float(row_dict.get(k, 0)) for k in feature_order]
    
    def get_expected_columns(self, mode: str) -> List[str]:
        """Get the expected column names for a given bus system mode"""
        return self.feature_columns.get(mode, self.feature_columns["24"])
