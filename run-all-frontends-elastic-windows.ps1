param (
    [Parameter(Mandatory=$false)]
    [string]$ApiHost = "http://13.220.84.120"
)

Write-Host "Starting all frontend apps in separate windows with backend target: $ApiHost" -ForegroundColor Cyan

$apps = @(
    @{ Name = 'student-app'; Path = 'frontend\student-app'; Port = 5173 },
    @{ Name = 'admin-app'; Path = 'frontend\admin-app'; Port = 5174 },
    @{ Name = 'instructor-app'; Path = 'frontend\instructor-app'; Port = 5175 }
)

foreach ($app in $apps) {
    $workingDirectory = Join-Path $PSScriptRoot $app.Path
    $command = "cd `"$workingDirectory`"; `$env:VITE_HOST = '0.0.0.0'; `$env:VITE_API_HOST = '$ApiHost'; npm run dev"

    Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-Command", $command -WorkingDirectory $workingDirectory
    Write-Host "Launched $($app.Name) on port $($app.Port) in a new window." -ForegroundColor Green
}

Write-Host "All apps have been launched." -ForegroundColor Cyan
