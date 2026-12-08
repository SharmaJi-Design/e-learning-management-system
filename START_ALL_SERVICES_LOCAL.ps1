# E-Learning Management System - Local Startup Script
# Starts all backend services and frontend applications

Write-Host "======================================"
Write-Host "E-Learning System Local Startup"
Write-Host "======================================"

$workspaceRoot = $PSScriptRoot

# Verify MongoDB is running
Write-Host "`nChecking MongoDB..."
$mongoRunning = Get-Service MongoDB -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Running' }
if ($mongoRunning) {
    Write-Host "MongoDB is running" -ForegroundColor Green
} else {
    Write-Host "MongoDB is NOT running!" -ForegroundColor Red
    Write-Host "Start it with: Start-Service MongoDB"
    exit 1
}

# Backend services to start
$services = @(
    @{name='auth-service'; port=8001; db='auth_db'},
    @{name='user-service'; port=8002; db='user_db'},
    @{name='course-service'; port=8003; db='course_db'},
    @{name='content-service'; port=8004; db='content_db'},
    @{name='enrollment-service'; port=8009; db='enrollment_db'},
    @{name='assignment-service'; port=8006; db='assignment_db'},
    @{name='quiz-service'; port=8007; db='quiz_db'},
    @{name='certificate-service'; port=8008; db='certificate_db'}
)

# Frontend applications to start
$frontends = @(
    @{name='student-app'; port=5173},
    @{name='instructor-app'; port=5174},
    @{name='admin-app'; port=5175}
)

# Setup and start backend services
Write-Host "`nSetting up backend services..."
foreach ($svc in $services) {
    $path = Join-Path $workspaceRoot "backend\$($svc.name)"
    $reqFile = Join-Path $path "requirements.txt"
    $venv = Join-Path $path ".venv"
    
    if (-not (Test-Path $reqFile)) {
        continue
    }
    
    Write-Host "Setting up $($svc.name)..."
    
    if (-not (Test-Path $venv)) {
        Set-Location $path
        python -m venv .venv 2>&1 | Out-Null
    }
    
    $activate = Join-Path $venv "Scripts\Activate.ps1"
    if (Test-Path $activate) {
        & $activate
        pip install -q -r requirements.txt 2>&1 | Out-Null
    }
}

# Start backend services in separate windows
Write-Host "`nStarting backend services..."
foreach ($svc in $services) {
    $path = Join-Path $workspaceRoot "backend\$($svc.name)"
    $reqFile = Join-Path $path "requirements.txt"
    
    if (-not (Test-Path $reqFile)) {
        continue
    }
    
    Write-Host "Starting $($svc.name) on port $($svc.port)"
    
    $scriptPath = Join-Path $workspaceRoot "start_$($svc.name).ps1"
    $scriptContent = @"
`$env:MONGO_URI = 'mongodb://localhost:27017/$($svc.db)'
`$env:DATABASE_URL = 'mongodb://localhost:27017/$($svc.db)'
`$env:SERVICE_NAME = '$($svc.name)'
`$env:JWT_SECRET = 'supersecretkey'
`$env:JWT_ALGORITHM = 'HS256'

Set-Location '$path'
`$activate = Join-Path `$PWD '.venv\Scripts\Activate.ps1'
if (Test-Path `$activate) { & `$activate }

Write-Host 'Starting $($svc.name) on http://localhost:$($svc.port)' -ForegroundColor Green
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port $($svc.port)
"@
    
    Set-Content -Path $scriptPath -Value $scriptContent
    Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $scriptPath
    Start-Sleep -Milliseconds 800
}

# Setup frontend applications
Write-Host "`nSetting up frontend applications..."
foreach ($app in $frontends) {
    $path = Join-Path $workspaceRoot "frontend\$($app.name)"
    $pkgFile = Join-Path $path "package.json"
    
    if (-not (Test-Path $pkgFile)) {
        continue
    }
    
    Write-Host "Setting up $($app.name)..."
    $nodeModules = Join-Path $path "node_modules"
    
    if (-not (Test-Path $nodeModules)) {
        Set-Location $path
        npm install --legacy-peer-deps 2>&1 | Out-Null
    }
}

# Start frontend applications
Write-Host "`nStarting frontend applications..."
foreach ($app in $frontends) {
    $path = Join-Path $workspaceRoot "frontend\$($app.name)"
    $pkgFile = Join-Path $path "package.json"
    
    if (-not (Test-Path $pkgFile)) {
        continue
    }
    
    Write-Host "Starting $($app.name) on port $($app.port)"
    
    $scriptPath = Join-Path $workspaceRoot "start_$($app.name).ps1"
    $scriptContent = @"
Set-Location '$path'
Write-Host 'Starting $($app.name) on http://localhost:$($app.port)' -ForegroundColor Green
npm run dev -- --port $($app.port)
"@
    
    Set-Content -Path $scriptPath -Value $scriptContent
    Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $scriptPath
    Start-Sleep -Milliseconds 800
}

# Display summary
Write-Host "`n======================================"
Write-Host "All Services Started!"
Write-Host "======================================"
Write-Host "`nBackend APIs (Swagger UI at /docs):"
Write-Host "  Auth:        http://localhost:8001/docs"
Write-Host "  User:        http://localhost:8002/docs"
Write-Host "  Course:      http://localhost:8003/docs"
Write-Host "  Content:     http://localhost:8004/docs"
Write-Host "  Enrollment:  http://localhost:8009/docs"
Write-Host "  Assignment:  http://localhost:8006/docs"
Write-Host "  Quiz:        http://localhost:8007/docs"
Write-Host "  Certificate: http://localhost:8008/docs"

Write-Host "`nFrontend Applications:"
Write-Host "  Student:     http://localhost:5173"
Write-Host "  Instructor:  http://localhost:5174"
Write-Host "  Admin:       http://localhost:5175"

Write-Host "`nDatabase:"
Write-Host "  MongoDB:     mongodb://localhost:27017"

Write-Host "`nServices may take 30-60 seconds to fully initialize."
Write-Host "Check individual terminal windows for logs."
Write-Host "`nPress Enter to exit..."
Read-Host
