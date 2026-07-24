import os
import json
import numpy as np
import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.preprocessing import LabelEncoder

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "model1_handwriting_dataset_5000_v2.xlsx")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
BACKEND_MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "backend", "models")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(BACKEND_MODELS_DIR, exist_ok=True)

FEATURES = [
    "writing_time_sec", "avg_speed", "max_speed", "speed_variance",
    "stroke_length", "pen_lifts", "stops", "pause_duration_sec",
    "direction_changes", "smoothness", "curvature", "stroke_count",
    "bounding_box_width", "bounding_box_height", "aspect_ratio",
    "template_similarity", "jerk", "acceleration", "trace_accuracy",
    "path_deviation"
]
TARGET = "quality_label"

def train_model1():
    print(f"Loading Model 1 dataset from: {DATA_PATH}")
    df = pd.read_excel(DATA_PATH)
    
    X = df[FEATURES]
    y_raw = df[TARGET]
    
    le = LabelEncoder()
    y = le.fit_transform(y_raw)
    classes = list(le.classes_)
    print(f"Dataset shape: {X.shape}, Target classes: {classes}")
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    
    model = xgb.XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        random_state=42,
        eval_metric="mlogloss"
    )
    
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    report = classification_report(y_test, y_pred, target_names=classes)
    cm = confusion_matrix(y_test, y_pred)
    
    importances = model.feature_importances_
    feat_imp = pd.Series(importances, index=FEATURES).sort_values(ascending=False)
    max_imp = feat_imp.max()
    max_imp_feat = feat_imp.idxmax()
    
    print("\n--- Model 1 Results ---")
    print(f"Test Accuracy: {accuracy * 100:.2f}%")
    print(f"Max Feature Importance: {max_imp_feat} ({max_imp * 100:.2f}%)")
    print("\nClassification Report:\n", report)
    print("Confusion Matrix:\n", cm)
    print("\nFeature Importances:\n", feat_imp)
    
    # Check hard stop condition
    hard_stop_triggered = False
    stop_reason = []
    if accuracy >= 0.99:
        hard_stop_triggered = True
        stop_reason.append(f"Accuracy is {accuracy*100:.2f}% (>= 99%)")
    if max_imp > 0.50:
        hard_stop_triggered = True
        stop_reason.append(f"Feature '{max_imp_feat}' has {max_imp*100:.2f}% importance (> 50%)")
        
    metrics_md = f"""# Model 1 Metrics — Handwriting Quality Assessment

- **Test Accuracy**: {accuracy * 100:.2f}%
- **Max Feature Importance**: `{max_imp_feat}` ({max_imp * 100:.2f}%)
- **Target Classes**: `{classes}`
- **Hard Stop Triggered**: `{hard_stop_triggered}`

## Classification Report
```
{report}
```

## Confusion Matrix
```
{cm}
```

## Feature Importances
| Feature | Importance |
|---|---|
"""
    for feat, imp in feat_imp.items():
        metrics_md += f"| `{feat}` | {imp:.4f} |\n"
        
    if hard_stop_triggered:
        metrics_md += f"\n> [!CAUTION]\n> HARD STOP TRIGGERED: {', '.join(stop_reason)}\n"
        
    with open(os.path.join(MODELS_DIR, "model1_metrics.md"), "w") as f:
        f.write(metrics_md)
        
    # Save model and label mapping
    model_json_path = os.path.join(MODELS_DIR, "model1_xgb.json")
    backend_model_json_path = os.path.join(BACKEND_MODELS_DIR, "model1_xgb.json")
    model.save_model(model_json_path)
    model.save_model(backend_model_json_path)
    
    labels_meta = {"classes": classes, "features": FEATURES}
    with open(os.path.join(MODELS_DIR, "model1_meta.json"), "w") as f:
        json.dump(labels_meta, f, indent=2)
    with open(os.path.join(BACKEND_MODELS_DIR, "model1_meta.json"), "w") as f:
        json.dump(labels_meta, f, indent=2)

    return accuracy, max_imp, max_imp_feat, hard_stop_triggered, stop_reason

if __name__ == "__main__":
    acc, m_imp, m_feat, stop, reasons = train_model1()
    if stop:
        print("\n" + "="*50)
        print("HARD STOP CONDITION TRIGGERED!")
        for r in reasons:
            print(" -", r)
        print("="*50)
