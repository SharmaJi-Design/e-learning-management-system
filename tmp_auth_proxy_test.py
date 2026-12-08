import json
import urllib.request

login_data = json.dumps({"email": "admin@example.com", "password": "admin123"}).encode("utf-8")
req = urllib.request.Request("http://127.0.0.1:5174/api/auth/login", data=login_data, headers={"Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=10) as resp:
    print('LOGIN', resp.status)
    login_body = resp.read().decode()
    print(login_body)
    token = json.loads(login_body)["access_token"]

req2 = urllib.request.Request("http://127.0.0.1:5174/api/auth/me", headers={"Authorization": f"Bearer {token}"})
with urllib.request.urlopen(req2, timeout=10) as resp2:
    print('AUTH_ME', resp2.status)
    print(resp2.read().decode())

req3 = urllib.request.Request("http://127.0.0.1:5174/api/users/me", headers={"Authorization": f"Bearer {token}"})
with urllib.request.urlopen(req3, timeout=10) as resp3:
    print('USERS_ME', resp3.status)
    print(resp3.read().decode())
