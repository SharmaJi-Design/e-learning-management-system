Write-Host "Installing frontend dependencies for student-app, admin-app, and instructor-app..." -ForegroundColor Cyan

$apps = @(
    "frontend\student-app",
    "frontend\admin-app",
    "frontend\instructor-app"
)

foreach ($app in $apps) {
    $fullPath = Join-Path $PSScriptRoot $app
    if (Test-Path $fullPath) {
        Write-Host "Installing dependencies in $app..." -ForegroundColor Yellow
        Push-Location $fullPath
        npm install
        Pop-Location
    } else {
        Write-Host "Directory not found: $app" -ForegroundColor Red
    }
}

Write-Host "Frontend dependency installation complete." -ForegroundColor Green
