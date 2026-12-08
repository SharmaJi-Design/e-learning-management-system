param (
    [Parameter(Mandatory=$false)]
    [string]$ApiHost = "http://13.220.84.120"
)

Write-Host "Starting all frontend apps with backend target: $ApiHost" -ForegroundColor Cyan

$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = $ApiHost

$apps = @(
    @{ Name = 'student-app'; Path = 'frontend\student-app'; Port = 5173 },
    @{ Name = 'admin-app'; Path = 'frontend\admin-app'; Port = 5174 },
    @{ Name = 'instructor-app'; Path = 'frontend\instructor-app'; Port = 5175 }
)

foreach ($app in $apps) {
    $workingDirectory = Join-Path $PSScriptRoot $app.Path
    Write-Host "Starting $($app.Name) on port $($app.Port)..." -ForegroundColor Yellow

    Start-Process -FilePath "npm" -ArgumentList "run dev" -WorkingDirectory $workingDirectory -NoNewWindow
}

Write-Host "All frontend apps have been launched." -ForegroundColor Green
Write-Host "Student app: http://localhost:5173" -ForegroundColor Green
Write-Host "Admin app: http://localhost:5174" -ForegroundColor Green
Write-Host "Instructor app: http://localhost:5175" -ForegroundColor Green
