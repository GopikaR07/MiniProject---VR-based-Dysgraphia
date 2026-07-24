# Model 1 Metrics — Handwriting Quality Assessment

- **Test Accuracy**: 90.80%
- **Max Feature Importance**: `trace_accuracy` (66.84%)
- **Target Classes**: `['Average', 'Good', 'Poor']`
- **Hard Stop Triggered**: `True`

## Classification Report
```
              precision    recall  f1-score   support

     Average       0.86      0.86      0.86       333
        Good       0.89      0.90      0.89       334
        Poor       0.98      0.96      0.97       333

    accuracy                           0.91      1000
   macro avg       0.91      0.91      0.91      1000
weighted avg       0.91      0.91      0.91      1000

```

## Confusion Matrix
```
[[288  38   7]
 [ 34 300   0]
 [ 13   0 320]]
```

## Feature Importances
| Feature | Importance |
|---|---|
| `trace_accuracy` | 0.6684 |
| `smoothness` | 0.0296 |
| `template_similarity` | 0.0260 |
| `pen_lifts` | 0.0202 |
| `speed_variance` | 0.0200 |
| `direction_changes` | 0.0181 |
| `avg_speed` | 0.0179 |
| `path_deviation` | 0.0176 |
| `jerk` | 0.0166 |
| `acceleration` | 0.0164 |
| `aspect_ratio` | 0.0164 |
| `writing_time_sec` | 0.0158 |
| `curvature` | 0.0158 |
| `bounding_box_width` | 0.0157 |
| `pause_duration_sec` | 0.0157 |
| `stroke_length` | 0.0152 |
| `bounding_box_height` | 0.0144 |
| `stroke_count` | 0.0137 |
| `stops` | 0.0137 |
| `max_speed` | 0.0129 |

> [!CAUTION]
> HARD STOP TRIGGERED: Feature 'trace_accuracy' has 66.84% importance (> 50%)
