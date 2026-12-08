import json
import urllib.request
import urllib.error

# Login to get admin token
login_data = json.dumps({"email": "admin@example.com", "password": "admin123"}).encode("utf-8")
req = urllib.request.Request("http://127.0.0.1:5174/api/auth/login", data=login_data, headers={"Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=10) as resp:
    body = resp.read().decode()
    print('LOGIN', resp.status, body)
    token = json.loads(body)['access_token']

payload = json.dumps({
    "title": "Test Quiz",
    "course_id": "test-course",
    "description": "Created by automated test",
    "questions": [
        {"prompt": "What is 2+2?", "choices": ["3", "4"], "correct_choice": 1}
    ]
}).encode("utf-8")
req = urllib.request.Request("http://127.0.0.1:5174/api/quizzes", data=payload, headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        print('CREATE', resp.status)
        print(resp.read().decode())
except urllib.error.HTTPError as e:
    print('CREATE HTTP', e.code)
    print(e.read().decode())
except Exception as e:
    print(type(e).__name__, e)
