Write-Host "Starting all backend services (in-memory mode)..." -ForegroundColor Cyan
Write-Host "Each service will open in its own window." -ForegroundColor Yellow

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

foreach ($service in $services) {
    $workingDirectory = Join-Path $PSScriptRoot $service.Path
    Write-Host "Starting $($service.Name) on port $($service.Port)..." -ForegroundColor Yellow
    
    # Create command to run in new window
    $cmdline = "cd '$workingDirectory'; python -m uvicorn app.main:app --host 127.0.0.1 --port $($service.Port); pause"
    
    Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", $cmdline
    
    Start-Sleep -Milliseconds 500
}

Write-Host "`nAll backend services have been launched in separate windows." -ForegroundColor Green
Write-Host "Services should be ready in 10-15 seconds:" -ForegroundColor Cyan
Write-Host "  Auth Service:        http://localhost:8001" -ForegroundColor Green
Write-Host "  User Service:        http://localhost:8002" -ForegroundColor Green
Write-Host "  Course Service:      http://localhost:8003" -ForegroundColor Green
Write-Host "  Content Service:     http://localhost:8004" -ForegroundColor Green
Write-Host "  Enrollment Service:  http://localhost:8009" -ForegroundColor Green
Write-Host "  Assignment Service:  http://localhost:8006" -ForegroundColor Green
Write-Host "  Quiz Service:        http://localhost:8007" -ForegroundColor Green
Write-Host "  Certificate Service: http://localhost:8008" -ForegroundColor Green
Write-Host "`nAll services use in-memory fallback (no MongoDB required)" -ForegroundColor Cyan
Write-Host "Frontend apps are already running on ports 5173, 5174, 5175" -ForegroundColor Cyan
