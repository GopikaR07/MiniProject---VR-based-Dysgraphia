import math
import numpy as np
from typing import List, Dict, Any, Optional

def smooth_signal(arr: np.ndarray, window_size: int = 5) -> np.ndarray:
    """
    Applies a moving-average smoothing filter to raw coordinate arrays 
    to suppress sampling jitter before numerical differentiation.
    """
    if len(arr) < window_size:
        return arr
    window = np.ones(window_size) / window_size
    padded = np.pad(arr, (window_size // 2, window_size // 2), mode='edge')
    smoothed = np.convolve(padded, window, mode='valid')
    return smoothed[:len(arr)]

def extract_features(points: List[Dict[str, float]], reference_points: Optional[List[Dict[str, float]]] = None) -> Dict[str, float]:
    """
    Extracts 20 handwriting movement features from raw trace points [(x, y, t)] 
    and optional reference template points.
    
    Guardrail: Returns None if points count < 10.
    """
    if not points or len(points) < 10:
        return None

    xs_raw = np.array([p["x"] for p in points], dtype=float)
    ys_raw = np.array([p["y"] for p in points], dtype=float)
    ts = np.array([p["t"] for p in points], dtype=float)

    # Convert timestamps to seconds if recorded in ms (> 1000)
    if ts[-1] - ts[0] > 100:
        ts = ts / 1000.0

    writing_time_sec = max(0.1, float(ts[-1] - ts[0]))

    # 1. Apply Smoothing Pass to raw coordinates before velocity/acceleration/jerk
    xs = smooth_signal(xs_raw, window_size=5)
    ys = smooth_signal(ys_raw, window_size=5)

    dists = np.sqrt(np.diff(xs)**2 + np.diff(ys)**2)
    dts = np.diff(ts)
    dts = np.where(dts <= 0, 0.001, dts)

    speeds = dists / dts
    stroke_length = float(np.sum(dists))

    avg_speed = float(stroke_length / writing_time_sec)
    max_speed = float(np.max(speeds)) if len(speeds) > 0 else avg_speed
    speed_variance = float(np.var(speeds)) if len(speeds) > 0 else 0.0

    # Pen lifts & pauses (gap > 0.25s or speed < 5 px/s)
    pen_lifts = int(np.sum(dts > 0.25))
    stops_mask = speeds < 5.0
    stops = int(np.sum(stops_mask))
    pause_duration_sec = float(np.sum(dts[stops_mask])) if len(dts[stops_mask]) > 0 else 0.0

    # Direction changes (> 45 deg = PI/4)
    dx = np.diff(xs)
    dy = np.diff(ys)
    angles = np.arctan2(dy, dx)
    angle_diffs = np.abs(np.diff(angles))
    angle_diffs = np.where(angle_diffs > np.pi, 2 * np.pi - angle_diffs, angle_diffs)
    direction_changes = int(np.sum(angle_diffs > (np.pi / 4)))

    # Acceleration & Jerk on smoothed coordinates
    accels = np.diff(speeds) / dts[1:] if len(speeds) > 1 else np.array([0.0])
    accel_mag = float(np.mean(np.abs(accels))) if len(accels) > 0 else 0.0

    jerks = np.diff(accels) / dts[2:] if len(accels) > 1 else np.array([0.0])
    jerk_mag = float(np.mean(np.abs(jerks))) if len(jerks) > 0 else 0.0

    # 2. Recalibrated Smoothness Formula (spreads cleanly across 0.3 - 0.99 range)
    # Post-smoothing jerk ranges: ~500-2000 (smooth), ~10,000-25,000 (average), ~200,000+ (sloppy)
    smoothness = float(np.clip(1.0 / (1.0 + jerk_mag / 20000.0), 0.30, 0.99))

    # Curvature (dataset range 0.15 - 1.1)
    mean_angle_change = float(np.mean(angle_diffs)) if len(angle_diffs) > 0 else 0.5
    curvature = float(np.clip(mean_angle_change / 2.0, 0.15, 1.1))

    stroke_count = pen_lifts + 1

    bbox_w = float(np.max(xs_raw) - np.min(xs_raw))
    bbox_h = float(np.max(ys_raw) - np.min(ys_raw))
    aspect_ratio = float(bbox_w / max(1.0, bbox_h))

    # 3. Recalibrated Canvas Space Distance Scaling (320x320px canvas)
    if reference_points and len(reference_points) > 0:
        ref_xs = np.array([r["x"] for r in reference_points], dtype=float)
        ref_ys = np.array([r["y"] for r in reference_points], dtype=float)

        # RMS distance from raw trace to closest reference point
        min_dists = []
        for x, y in zip(xs_raw, ys_raw):
            d = np.min(np.sqrt((ref_xs - x)**2 + (ref_ys - y)**2))
            min_dists.append(d)
        
        raw_rms_px = float(np.sqrt(np.mean(np.square(min_dists))))
        # Scale raw_rms_px to dataset path_deviation range [0.50, 9.99]
        path_deviation = float(np.clip(0.50 + (raw_rms_px / 3.0), 0.50, 9.99))
    else:
        path_deviation = 4.0

    # Map path_deviation to dataset trace_accuracy [40.00, 99.99]
    trace_acc = 100.0 - (path_deviation - 0.50) * (60.0 / 9.49)
    trace_accuracy = float(np.clip(trace_acc, 40.0, 99.99))

    # Map path_deviation to dataset template_similarity [35.00, 99.99]
    temp_sim = 100.0 - (path_deviation - 0.50) * (65.0 / 9.49)
    template_similarity = float(np.clip(temp_sim, 35.0, 99.99))

    return {
        "writing_time_sec": round(writing_time_sec, 3),
        "avg_speed": round(avg_speed, 3),
        "max_speed": round(max_speed, 3),
        "speed_variance": round(speed_variance, 3),
        "stroke_length": round(stroke_length, 3),
        "pen_lifts": pen_lifts,
        "stops": stops,
        "pause_duration_sec": round(pause_duration_sec, 3),
        "direction_changes": direction_changes,
        "smoothness": round(smoothness, 3),
        "curvature": round(curvature, 3),
        "stroke_count": stroke_count,
        "bounding_box_width": round(bbox_w, 3),
        "bounding_box_height": round(bbox_h, 3),
        "aspect_ratio": round(aspect_ratio, 3),
        "template_similarity": round(template_similarity, 3),
        "jerk": round(jerk_mag, 3),
        "acceleration": round(accel_mag, 3),
        "trace_accuracy": round(trace_accuracy, 3),
        "path_deviation": round(path_deviation, 3)
    }
