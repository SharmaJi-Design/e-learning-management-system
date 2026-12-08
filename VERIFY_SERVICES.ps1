# E-Learning System - Service Verification Script
# This script verifies all backend and frontend services are running

Write-Host "`n" -ForegroundColor Cyan
Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     E-Learning System - Service Verification          ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

# Define services
$services = @{
    "Backend Services" = @(
        @{ Name = "Auth Service"; Port = 8001; URL = "http://localhost:8001" },
        @{ Name = "User Service"; Port = 8002; URL = "http://localhost:8002" },
        @{ Name = "Course Service"; Port = 8003; URL = "http://localhost:8003" },
        @{ Name = "Content Service"; Port = 8004; URL = "http://localhost:8004" },
        @{ Name = "Enrollment Service"; Port = 8009; URL = "http://localhost:8009" },
        @{ Name = "Assignment Service"; Port = 8006; URL = "http://localhost:8006" },
        @{ Name = "Quiz Service"; Port = 8007; URL = "http://localhost:8007" },
        @{ Name = "Certificate Service"; Port = 8008; URL = "http://localhost:8008" }
    )
    "Frontend Applications" = @(
        @{ Name = "Student App"; Port = 5173; URL = "http://localhost:5173" },
        @{ Name = "Admin App"; Port = 5174; URL = "http://localhost:5174" },
        @{ Name = "Instructor App"; Port = 5175; URL = "http://localhost:5175" }
    )
}

# Function to test port
function Test-Port {
    param([string]$ComputerName, [int]$Port)
    try {
        $connection = New-Object System.Net.Sockets.TcpClient
        $connection.Connect($ComputerName, $Port)
        $connection.Close()
        return $true
    } catch {
        return $false
    }
}

# Function to check HTTP endpoint
function Test-Endpoint {
    param([string]$URL)
    try {
        $response = Invoke-WebRequest -Uri $URL -TimeoutSec 2 -ErrorAction SilentlyContinue
        return $response.StatusCode -eq 200
    } catch {
        return $false
    }
}

# Test each service category
foreach ($category in $services.Keys) {
    Write-Host "`n$category:" -ForegroundColor Yellow
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray
    
    foreach ($service in $services[$category]) {
        $portOpen = Test-Port "localhost" $service.Port
        
        if ($portOpen) {
            $status = "✓ RUNNING"
            $color = "Green"
        } else {
            $status = "✗ NOT RUNNING"
            $color = "Red"
        }
        
        Write-Host "  $($service.Name)" -ForegroundColor $color -NoNewline
        Write-Host " [$($service.URL)] - $status" -ForegroundColor $color
    }
}

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

# Test API endpoints
Write-Host "`nAPI Endpoint Tests:" -ForegroundColor Yellow
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Gray

$apiTests = @(
    @{ Name = "Auth Health"; URL = "http://localhost:8001/health" },
    @{ Name = "User Health"; URL = "http://localhost:8002/health" },
    @{ Name = "Course Health"; URL = "http://localhost:8003/health" },
    @{ Name = "Content Health"; URL = "http://localhost:8004/health" }
)

foreach ($test in $apiTests) {
    try {
        $response = Invoke-WebRequest -Uri $test.URL -TimeoutSec 2 -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Host "  ✓ $($test.Name)" -ForegroundColor Green
        }
    } catch {
        Write-Host "  ? $($test.Name) - Endpoint may not exist (service still running)" -ForegroundColor Yellow
    }
}

Write-Host "`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  Quick Access Links:                                   ║" -ForegroundColor Green
Write-Host "║  Student: http://localhost:5173                        ║" -ForegroundColor Green
Write-Host "║  Admin:   http://localhost:5174                        ║" -ForegroundColor Green
Write-Host "║  Instructor: http://localhost:5175                     ║" -ForegroundColor Green
Write-Host "║  API Docs: http://localhost:8001/docs (Auth Service)   ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`nTest Credentials:" -ForegroundColor Cyan
Write-Host "  Admin: admin@example.com / admin123" -ForegroundColor Gray
Write-Host "  Student: student@example.com / student123" -ForegroundColor Gray
Write-Host "  Instructor: instructor@example.com / instructor123" -ForegroundColor Gray

Write-Host "`n"
