import requests
import time

BASE_URL = "http://127.0.0.1:8001"

def test_flow():
    # 1. Register
    print("--- 1. Registering User ---")
    reg_data = {
        "name": "Test Student",
        "email": f"test_{int(time.time())}@example.com",
        "password": "password123"
    }
    resp = requests.post(f"{BASE_URL}/register", json=reg_data)
    print(resp.json())
    assert resp.status_code == 200

    # 2. Login
    print("\n--- 2. Logging In ---")
    login_data = {
        "username": reg_data["email"],
        "password": reg_data["password"]
    }
    resp = requests.post(f"{BASE_URL}/login", data=login_data)
    token = resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("Token acquired")

    # 3. Get Me
    print("\n--- 3. Verifying /users/me ---")
    resp = requests.get(f"{BASE_URL}/users/me", headers=headers)
    print(resp.json())

    # 4. List Courses and Levels
    print("\n--- 4. Listing Courses ---")
    resp = requests.get(f"{BASE_URL}/courses")
    courses = resp.json()
    course_id = courses[0]["id"]
    print(f"Using Course ID: {course_id}")

    resp = requests.get(f"{BASE_URL}/courses/{course_id}/levels")
    levels = resp.json()
    level_id = levels[0]["id"]
    print(f"Using Level ID: {level_id} (Level {levels[0]['level_number']})")

    # 5. Start Exam
    print("\n--- 5. Starting Exam ---")
    resp = requests.post(f"{BASE_URL}/start-exam?level_id={level_id}", headers=headers)
    session_id = resp.json()["session_id"]
    print(f"Session ID: {session_id}")

    # 6. Get Questions
    print("\n--- 6. Fetching Questions ---")
    resp = requests.get(f"{BASE_URL}/exam/{session_id}/questions", headers=headers)
    questions = resp.json()
    print(f"Fetched {len(questions)} questions")

    # 7. Submit Answers
    print("\n--- 7. Submitting Answers ---")
    ql = questions.get("questions", [])
    if ql:
        for q in ql[:1]:
            opt_id = q["options"][0]["id"]
            resp = requests.post(
                f"{BASE_URL}/exam/{session_id}/submit-answer",
                params={
                    "question_id": q["id"],
                    "selected_option_id": opt_id,
                    "response_time": 10.5
                },
                headers=headers
            )
            print(f"Answer for Q{q['id']}: {resp.json()}")

    # 8. Complete Exam
    print("\n--- 8. Completing Exam ---")
    resp = requests.post(f"{BASE_URL}/exam/{session_id}/complete", headers=headers)
    result = resp.json()
    print(f"Exam Result: {result}")

    # 9. Verify Unlocked Levels
    print("\n--- 9. Checking Unlocked Levels ---")
    resp = requests.get(f"{BASE_URL}/users/me/unlocked-levels", headers=headers)
    unlocked = resp.json()
    print(f"Unlocked Levels Count: {len(unlocked)}")

    # 10. Check Leaderboard
    print("\n--- 10. Checking Leaderboard ---")
    resp = requests.get(f"{BASE_URL}/leaderboard")
    print(f"Leaderboard: {resp.json()[:2]}")

    print("\n--- VERIFICATION FINISHED ---")

if __name__ == "__main__":
    try:
        test_flow()
    except Exception as e:
        print(f"Test failed: {e}")
        import traceback
        traceback.print_exc()
