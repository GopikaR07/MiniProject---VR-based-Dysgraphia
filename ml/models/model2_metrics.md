# Model 2 Metrics — Adaptive Rehabilitation Recommendation

- **Test Accuracy**: 72.00%
- **Max Feature Importance**: `current_difficulty` (41.00%)
- **Target Classes**: `['Decrease', 'Increase', 'Maintain']`

## Classification Report
```
              precision    recall  f1-score   support

    Decrease       0.74      0.71      0.72       267
    Increase       0.75      0.68      0.71       269
    Maintain       0.70      0.75      0.72       464

    accuracy                           0.72      1000
   macro avg       0.73      0.71      0.72      1000
weighted avg       0.72      0.72      0.72      1000

```

## Confusion Matrix
```
[[190   4  73]
 [  8 183  78]
 [ 60  57 347]]
```

## Feature Importances
| Feature | Importance |
|---|---|
| `current_difficulty` | 0.4100 |
| `accuracy` | 0.2679 |
| `consecutive_success` | 0.0766 |
| `smoothness` | 0.0729 |
| `path_deviation` | 0.0670 |
| `pauses` | 0.0626 |
| `completion_time` | 0.0431 |
