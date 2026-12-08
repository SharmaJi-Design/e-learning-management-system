# Auth Service

FastAPI-based authentication microservice for the LMS.

## Includes

- JWT authentication
- Registration and login
- Role support
- Uses an in-memory user store for local auth flow

## Run locally

```powershell
cd backend/auth-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

## Notes

- This service can run locally without MongoDB for registration/login.
- The frontend proxies auth requests to `http://localhost:8001`.
