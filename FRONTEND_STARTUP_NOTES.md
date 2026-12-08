# Frontend Startup Guide

## Overview
This repository now includes three React frontend apps:
- `frontend/student-app` — student-facing app
- `frontend/admin-app` — admin-facing app
- `frontend/instructor-app` — instructor-facing app

Each app is configured with Vite.

## Install dependencies for all frontends
From the repository root, run:
```powershell
.
install-all-frontends.ps1
```

## Start all frontends in separate windows
From the repository root, run:
```powershell
.
run-all-frontends-elastic-windows.ps1
```

This launches:
- `student-app` → http://localhost:5173
- `admin-app` → http://localhost:5174
- `instructor-app` → http://localhost:5175

Each app will use the Elastic IP backend host set by `VITE_API_HOST`.

## Start all frontends in background
If you prefer not to open separate windows, run:
```powershell
.
run-all-frontends-elastic.ps1
```

## Start a single frontend app
### Student app
```powershell
cd "frontend\student-app"
npm run dev
```

### Admin app
```powershell
cd "frontend\admin-app"
npm run dev
```

### Instructor app
```powershell
cd "frontend\instructor-app"
npm run dev
```

## Backend host configuration
By default, the startup scripts set:
- `VITE_HOST=0.0.0.0`
- `VITE_API_HOST=http://13.220.84.120`

If you need to use a different backend address, edit the PowerShell script or set `VITE_API_HOST` before starting the app.

## Notes
- The new `run-all-frontends-elastic-windows.ps1` script opens each app in its own PowerShell window.
- The `install-all-frontends.ps1` script installs dependencies for all three apps.
- Ensure backend services are reachable at `http://13.220.84.120` before running the frontends.

## EC2 Backend Deployment Guide
If backend services are running on EC2 at `13.220.84.120`, use the following commands locally:

```powershell
cd "C:\E-learning management system project work\frontend\student-app"
$env:VITE_API_HOST = "http://13.220.84.120"
npm run dev
```

```powershell
cd "C:\E-learning management system project work\frontend\admin-app"
$env:VITE_API_HOST = "http://13.220.84.120"
npm run dev
```

```powershell
cd "C:\E-learning management system project work\frontend\instructor-app"
$env:VITE_API_HOST = "http://13.220.84.120"
npm run dev
```

If using the combined startup scripts, they already set `VITE_API_HOST` to `http://13.220.84.120`.

## Verify EC2 backend health
Before starting the frontends, verify the backend services are healthy on EC2:

```bash
curl http://13.220.84.120:8001/health
curl http://13.220.84.120:8002/health
curl http://13.220.84.120:8003/health
curl http://13.220.84.120:8004/health
curl http://13.220.84.120:8005/health
curl http://13.220.84.120:8006/health
curl http://13.220.84.120:8007/health
curl http://13.220.84.120:8008/health
```

If any service does not respond, restart the backend on the EC2 instance and verify the service logs.

Optionally, verify MongoDB connectivity:
```bash
mongo --host 13.220.84.120 --port 27017 --eval 'db.adminCommand({ ping: 1 })'
```
