import os
import json
import pandas as pd
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.preprocessing import LabelEncoder

DATA_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "model2_difficulty_dataset_5000.xlsx")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
BACKEND_MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "backend", "models")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(BACKEND_MODELS_DIR, exist_ok=True)

FEATURES = [
    "accuracy", "path_deviation", "completion_time",
    "smoothness", "pauses", "consecutive_success", "current_difficulty"
]
TARGET = "recommendation"

def train_model2():
    print(f"Loading Model 2 dataset from: {DATA_PATH}")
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
        max_depth=5,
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
    
    print("\n--- Model 2 Results ---")
    print(f"Test Accuracy: {accuracy * 100:.2f}%")
    print(f"Max Feature Importance: {max_imp_feat} ({max_imp * 100:.2f}%)")
    print("\nClassification Report:\n", report)
    print("Confusion Matrix:\n", cm)
    print("\nFeature Importances:\n", feat_imp)
    
    metrics_md = f"""# Model 2 Metrics — Adaptive Rehabilitation Recommendation

- **Test Accuracy**: {accuracy * 100:.2f}%
- **Max Feature Importance**: `{max_imp_feat}` ({max_imp * 100:.2f}%)
- **Target Classes**: `{classes}`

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
        
    with open(os.path.join(MODELS_DIR, "model2_metrics.md"), "w") as f:
        f.write(metrics_md)
        
    # Save model and label mapping
    model_json_path = os.path.join(MODELS_DIR, "model2_xgb.json")
    backend_model_json_path = os.path.join(BACKEND_MODELS_DIR, "model2_xgb.json")
    model.save_model(model_json_path)
    model.save_model(backend_model_json_path)
    
    labels_meta = {"classes": classes, "features": FEATURES}
    with open(os.path.join(MODELS_DIR, "model2_meta.json"), "w") as f:
        json.dump(labels_meta, f, indent=2)
    with open(os.path.join(BACKEND_MODELS_DIR, "model2_meta.json"), "w") as f:
        json.dump(labels_meta, f, indent=2)

    return accuracy, max_imp, max_imp_feat

if __name__ == "__main__":
    train_model2()
