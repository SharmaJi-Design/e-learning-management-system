$env:MONGO_URI = 'mongodb://localhost:27017/content_db'
$env:DATABASE_URL = 'mongodb://localhost:27017/content_db'
$env:SERVICE_NAME = 'content-service'
$env:JWT_SECRET = 'supersecretkey'
$env:JWT_ALGORITHM = 'HS256'

Set-Location 'C:\E-learning management system project work\backend\content-service'
$activate = Join-Path $PWD '.venv\Scripts\Activate.ps1'
if (Test-Path $activate) { & $activate }

Write-Host 'Starting content-service on http://localhost:8004' -ForegroundColor Green
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8004
