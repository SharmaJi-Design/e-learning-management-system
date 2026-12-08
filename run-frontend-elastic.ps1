param (
    [Parameter(Mandatory=$false)]
    [string]$ApiHost = "http://13.220.84.120",
    [Parameter(Mandatory=$false)]
    [int]$Port = 5173
)

Write-Host "Starting student-app frontend with Elastic IP backend target..." -ForegroundColor Cyan
Write-Host "VITE_HOST=0.0.0.0" -ForegroundColor Yellow
Write-Host "VITE_API_HOST=$ApiHost" -ForegroundColor Yellow
Write-Host "Frontend dev server port: $Port" -ForegroundColor Yellow

Set-Location "frontend\student-app"

$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = $ApiHost
$env:PORT = $Port

npm run dev
