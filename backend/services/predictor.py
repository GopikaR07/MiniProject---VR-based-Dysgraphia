import os
import json
import pandas as pd
import xgboost as xgb
from typing import Dict, Any, Tuple

BACKEND_DIR = os.path.dirname(os.path.dirname(__file__))
MODELS_DIR = os.path.join(BACKEND_DIR, "models")

MODEL1_PATH = os.path.join(MODELS_DIR, "model1_xgb.json")
MODEL1_META_PATH = os.path.join(MODELS_DIR, "model1_meta.json")

MODEL2_PATH = os.path.join(MODELS_DIR, "model2_xgb.json")
MODEL2_META_PATH = os.path.join(MODELS_DIR, "model2_meta.json")

class ModelPredictor:
    def __init__(self):
        self.model1 = None
        self.model1_meta = None
        self.model2 = None
        self.model2_meta = None
        self._load_models()

    def _load_models(self):
        if os.path.exists(MODEL1_PATH) and os.path.exists(MODEL1_META_PATH):
            self.model1 = xgb.XGBClassifier()
            self.model1.load_model(MODEL1_PATH)
            with open(MODEL1_META_PATH, "r") as f:
                self.model1_meta = json.load(f)

        if os.path.exists(MODEL2_PATH) and os.path.exists(MODEL2_META_PATH):
            self.model2 = xgb.XGBClassifier()
            self.model2.load_model(MODEL2_PATH)
            with open(MODEL2_META_PATH, "r") as f:
                self.model2_meta = json.load(f)

    def predict_model1(self, features: Dict[str, float]) -> str:
        """
        Runs Model 1 to predict handwriting quality_label ('Good', 'Average', 'Poor').
        """
        if not self.model1 or not self.model1_meta:
            raise RuntimeError("Model 1 is not loaded.")

        feature_cols = self.model1_meta["features"]
        classes = self.model1_meta["classes"]

        df_feat = pd.DataFrame([[features[col] for col in feature_cols]], columns=feature_cols)
        pred_idx = int(self.model1.predict(df_feat)[0])
        return classes[pred_idx]

    def predict_model2(self, metrics: Dict[str, float], consecutive_success: int, current_difficulty: int) -> str:
        """
        Runs Model 2 to predict rehabilitation recommendation ('Increase', 'Maintain', 'Decrease').
        Inputs required: accuracy, path_deviation, completion_time, smoothness, pauses, consecutive_success, current_difficulty.
        """
        if not self.model2 or not self.model2_meta:
            raise RuntimeError("Model 2 is not loaded.")

        m2_features = {
            "accuracy": metrics.get("accuracy", 75.0),
            "path_deviation": metrics.get("path_deviation", 4.0),
            "completion_time": metrics.get("completion_time", 4.5),
            "smoothness": metrics.get("smoothness", 0.7),
            "pauses": metrics.get("pauses", 3),
            "consecutive_success": consecutive_success,
            "current_difficulty": current_difficulty
        }

        feature_cols = self.model2_meta["features"]
        classes = self.model2_meta["classes"]

        df_feat = pd.DataFrame([[m2_features[col] for col in feature_cols]], columns=feature_cols)
        pred_idx = int(self.model2.predict(df_feat)[0])
        return classes[pred_idx]

predictor = ModelPredictor()
