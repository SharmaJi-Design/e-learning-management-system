# Robust Backend Services Startup Script

Write-Host "Starting all backend services..." -ForegroundColor Cyan

# Kill any existing Python processes
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

$services = @(
    @{ Name = 'auth-service'; Path = 'backend/auth-service'; Port = 8001 },
    @{ Name = 'user-service'; Path = 'backend/user-service'; Port = 8002 },
    @{ Name = 'course-service'; Path = 'backend/course-service'; Port = 8003 },
    @{ Name = 'content-service'; Path = 'backend/content-service'; Port = 8004 },
    @{ Name = 'enrollment-service'; Path = 'backend/enrollment-service'; Port = 8009 },
    @{ Name = 'assignment-service'; Path = 'backend/assignment-service'; Port = 8006 },
    @{ Name = 'quiz-service'; Path = 'backend/quiz-service'; Port = 8007 },
    @{ Name = 'certificate-service'; Path = 'backend/certificate-service'; Port = 8008 }
)

Write-Host "Launching services..." -ForegroundColor Yellow

foreach ($service in $services) {
    $workingDirectory = Join-Path $PSScriptRoot $service.Path
    Write-Host "Starting $($service.Name)..." -ForegroundColor Yellow
    
    $scriptBlock = "cd '$workingDirectory'; python -m uvicorn app.main:app --host 127.0.0.1 --port $($service.Port); pause"
    Start-Process powershell -ArgumentList "-NoExit", "-Command", $scriptBlock
    
    Start-Sleep -Milliseconds 700
}

Write-Host "`nAll services launched! Waiting 8 seconds for initialization..." -ForegroundColor Green
Start-Sleep -Seconds 8

Write-Host "`n✓ All backend services should now be running" -ForegroundColor Green
Write-Host "  Auth Service: http://localhost:8001" -ForegroundColor Green
Write-Host "  User Service: http://localhost:8002" -ForegroundColor Green
Write-Host "  Course Service: http://localhost:8003" -ForegroundColor Green
Write-Host "  Content Service: http://localhost:8004" -ForegroundColor Green
Write-Host "  Enrollment Service: http://localhost:8009" -ForegroundColor Green
Write-Host "  Assignment Service: http://localhost:8006" -ForegroundColor Green
Write-Host "  Quiz Service: http://localhost:8007" -ForegroundColor Green
Write-Host "  Certificate Service: http://localhost:8008" -ForegroundColor Green
