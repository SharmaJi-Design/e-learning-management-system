$env:MONGO_URI = 'mongodb://localhost:27017/course_db'
$env:DATABASE_URL = 'mongodb://localhost:27017/course_db'
$env:SERVICE_NAME = 'course-service'
$env:JWT_SECRET = 'supersecretkey'
$env:JWT_ALGORITHM = 'HS256'

Set-Location 'C:\E-learning management system project work\backend\course-service'
$activate = Join-Path $PWD '.venv\Scripts\Activate.ps1'
if (Test-Path $activate) { & $activate }

Write-Host 'Starting course-service on http://localhost:8003' -ForegroundColor Green
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8003
