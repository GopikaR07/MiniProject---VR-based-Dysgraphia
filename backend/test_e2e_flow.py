import os
import sys
import numpy as np
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from backend.main import app

def run_integration_test():
    client = TestClient(app)

    print("=== Step 1: Health Check ===")
    res = client.get("/")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    print("Health check response:", res.json())

    print("\n=== Step 2: Create / Login Child Profile ===")
    child_payload = {"name": "E2E_Test_Child", "login_pin": "1234"}
    res = client.post("/children", json=child_payload)
    assert res.status_code in [200, 201], f"Child creation failed: {res.text}"
    child_data = res.json()
    child_id = child_data["id"]
    print(f"Child Profile Created: ID={child_id}, Name={child_data['name']}, Initial Level={child_data['current_difficulty']}")

    print("\n=== Step 3: Start Session & Fetch Exercise Template ===")
    res = client.post("/session/start", json={"child_id": child_id})
    assert res.status_code == 200, f"Session start failed: {res.text}"
    session_data = res.json()
    exercise = session_data["exercise"]
    print(f"Exercise Served: ID={exercise['id']}, Label='{exercise['label']}', Difficulty={exercise['difficulty']}")
    print(f"Reference Points Count: {len(exercise['reference_points'])}")

    print("\n=== Step 4: Simulate Child Trace Points (50 points) ===")
    # Generate 50 points following reference template with slight noise
    ref_pts = exercise["reference_points"]
    simulated_points = []
    t_start = 1000.0
    for i, pt in enumerate(ref_pts[:50]):
        simulated_points.append({
            "x": pt["x"] + np.random.normal(0, 1.5),
            "y": pt["y"] + np.random.normal(0, 1.5),
            "t": t_start + (i * 40.0) # 40ms interval = 2 seconds total trace
        })
    print(f"Captured {len(simulated_points)} trace points.")

    print("\n=== Step 5: Submit Session to AI Pipeline ===")
    submit_payload = {
        "child_id": child_id,
        "exercise_id": exercise["id"],
        "points": simulated_points
    }
    res = client.post("/session/submit", json=submit_payload)
    assert res.status_code == 200, f"Session submit failed: {res.text}"
    result = res.json()

    print("\n--- AI Pipeline Output ---")
    print(f"Model 1 (Quality Label): {result['quality_label']}")
    print(f"Metrics: Trace Accuracy={result['metrics']['accuracy']}%, Smoothness={result['metrics']['smoothness']}")
    print(f"Model 2 (Recommendation): {result['recommendation']}")
    print(f"Difficulty Progression: Level {result['old_difficulty']} -> Level {result['new_difficulty']}")

    print("\n=== Step 6: Verify Session Recorded in Progress Dashboard ===")
    res = client.get(f"/progress/{child_id}?range=week")
    assert res.status_code == 200, f"Progress report failed: {res.text}"
    prog_data = res.json()
    print(f"Progress Report: Total Sessions={prog_data['total_sessions']}, Avg Accuracy={prog_data['average_accuracy']}%")
    assert prog_data['total_sessions'] >= 1, "Session was not recorded in database!"

    print("\n[SUCCESS] FULL INTEGRATION TEST PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_integration_test()
