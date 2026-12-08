# E-Learning Management System

A local development scaffold for an LMS built with React, FastAPI, and MongoDB.

## Project Structure

- `frontend/`
  - `student-app/`
  - `instructor-app/`
  - `admin-app/`
- `backend/`
  - `auth-service/`
  - `user-service/`
  - `course-service/`
  - `content-service/`
  - `enrollment-service/`
  - `quiz-service/`
  - `assignment-service/`
  - `certificate-service/`
  - `payment-service/`
  - `notification-service/`
  - `analytics-service/`
- `gateway/`
  - `nginx/`

## Getting Started

This repository is now configured for simple local development using Python and MongoDB.

### Prerequisites

- Python 3.11+ installed
- Node.js and npm installed
- MongoDB installed and running locally

### Start MongoDB locally

If MongoDB is installed as a service:

```powershell
Start-Service MongoDB
```

Or run MongoDB manually:

```powershell
mkdir C:\data\db
"C:\Program Files\MongoDB\Server\<version>\bin\mongod.exe" --dbpath "C:\data\db"
```

### Run backend services

Each backend service can be run from its folder with a virtual environment.

Example for the auth service:

```powershell
cd "c:\E-learning management system project work\backend\auth-service"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

For services that require MongoDB, set `MONGO_URI` before starting:

```powershell
$env:MONGO_URI = "mongodb://localhost:27017/course_db"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8003
```

Repeat for each service using its own database:

- `user-service`: `user_db`, port `8002`
- `course-service`: `course_db`, port `8003`
- `content-service`: `content_db`, port `8004`
- `enrollment-service`: `enrollment_db`, port `8005`
- `assignment-service`: `assignment_db`, port `8006`
- `quiz-service`: `quiz_db`, port `8007`
- `certificate-service`: `certificate_db`, port `8008`

### Run the student frontend

```powershell
cd "c:\E-learning management system project work\frontend\student-app"
npm install
npm run dev
```

Open the app in your browser, usually at `http://localhost:5173`.

## Notes

- `auth-service` can run without MongoDB for simple local registration/login.
- The other services require a local MongoDB instance.
- The frontend is configured to proxy API calls to local backend ports.
