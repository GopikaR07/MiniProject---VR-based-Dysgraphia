import sys
import os
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from backend.services.feature_extractor import extract_features
from backend.services.exercise_service import generate_reference_points

ref_circle = generate_reference_points("Circle", 1)

# 1. Careful Smooth Trace (Follows circle closely, low noise, steady speed)
np.random.seed(42)
t_smooth = np.linspace(0, 3.0, 60) # 3 seconds, 60 pts
x_smooth = 150 + 80 * np.cos(np.linspace(0, 2*np.pi, 60)) + np.random.normal(0, 0.5, 60)
y_smooth = 150 + 80 * np.sin(np.linspace(0, 2*np.pi, 60)) + np.random.normal(0, 0.5, 60)
pts_smooth = [{"x": float(x), "y": float(y), "t": float(t * 1000)} for x, y, t in zip(x_smooth, y_smooth, t_smooth)]

# 2. Average Trace (Follows circle with moderate deviation ~15px, slight jitter)
t_avg = np.linspace(0, 2.5, 60)
x_avg = 150 + 80 * np.cos(np.linspace(0, 2*np.pi, 60)) + np.random.normal(0, 4.0, 60)
y_avg = 150 + 80 * np.sin(np.linspace(0, 2*np.pi, 60)) + np.random.normal(0, 4.0, 60)
pts_avg = [{"x": float(x), "y": float(y), "t": float(t * 1000)} for x, y, t in zip(x_avg, y_avg, t_avg)]

# 3. Sloppy / Shaky / Fast Trace (High noise ~35px deviation, erratic fast movement)
t_sloppy = np.linspace(0, 1.2, 50)
x_sloppy = 150 + 80 * np.cos(np.linspace(0, 2*np.pi, 50)) + np.random.normal(0, 25.0, 50)
y_sloppy = 150 + 80 * np.sin(np.linspace(0, 2*np.pi, 50)) + np.random.normal(0, 25.0, 50)
pts_sloppy = [{"x": float(x), "y": float(y), "t": float(t * 1000)} for x, y, t in zip(x_sloppy, y_sloppy, t_sloppy)]

feat_smooth = extract_features(pts_smooth, ref_circle)
feat_avg = extract_features(pts_avg, ref_circle)
feat_sloppy = extract_features(pts_sloppy, ref_circle)

print("=== BEFORE CALIBRATION FIX ===")
print("Smooth Trace -> Smoothness:", feat_smooth["smoothness"], "| Trace Accuracy:", feat_smooth["trace_accuracy"], "| Path Dev:", feat_smooth["path_deviation"], "| Temp Sim:", feat_smooth["template_similarity"], "| Jerk:", feat_smooth["jerk"])
print("Average Trace -> Smoothness:", feat_avg["smoothness"], "| Trace Accuracy:", feat_avg["trace_accuracy"], "| Path Dev:", feat_avg["path_deviation"], "| Temp Sim:", feat_avg["template_similarity"], "| Jerk:", feat_avg["jerk"])
print("Sloppy Trace  -> Smoothness:", feat_sloppy["smoothness"], "| Trace Accuracy:", feat_sloppy["trace_accuracy"], "| Path Dev:", feat_sloppy["path_deviation"], "| Temp Sim:", feat_sloppy["template_similarity"], "| Jerk:", feat_sloppy["jerk"])
