param (
    [Parameter(Mandatory=$false)]
    [string]$RemoteProjectPath = "/home/ubuntu/project"
)

Write-Host "Deploying backend on EC2 via AWS Session Manager..." -ForegroundColor Cyan

$commands = @(
    'set -e',
    'cd /home/ubuntu/project/backend',
    'sudo apt-get update',
    'sudo apt-get upgrade -y',
    'sudo apt-get install -y docker.io git curl',
    'sudo usermod -aG docker ubuntu',
    'sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose',
    'sudo chmod +x /usr/local/bin/docker-compose',
    'sudo docker-compose pull || true',
    'sudo docker-compose up -d',
    'sudo docker-compose ps'
)

$script = $commands -join " ; "

Write-Host "Run the following in your Session Manager shell:" -ForegroundColor Green
Write-Host $script -ForegroundColor Yellow
