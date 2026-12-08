param (
    [Parameter(Mandatory=$true)]
    [string]$KeyPath,

    [Parameter(Mandatory=$true)]
    [string]$InstanceIp,

    [Parameter(Mandatory=$true)]
    [string]$LocalProjectPath,

    [Parameter(Mandatory=$false)]
    [string]$RemoteProjectPath = "/home/ubuntu/project"
)

$ssh = Get-Command ssh.exe -ErrorAction SilentlyContinue
if (-not $ssh) {
    Write-Error "ssh.exe not found. Install OpenSSH or use Windows SSH support."
    exit 1
}

$scp = Get-Command scp.exe -ErrorAction SilentlyContinue
if (-not $scp) {
    Write-Error "scp.exe not found. Install OpenSSH or use Windows SSH support."
    exit 1
}

Write-Host "Deploying project to EC2 $InstanceIp..." -ForegroundColor Cyan
Write-Host "Copying local project from $LocalProjectPath to $RemoteProjectPath..."

$remoteTarget = "ubuntu@$InstanceIp:$RemoteProjectPath"

scp -i "$KeyPath" -r "$LocalProjectPath\*" $remoteTarget
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to copy project files to EC2."
    exit 1
}

Write-Host "Installing Docker and Docker Compose on EC2..."
$remoteScript = @"
set -e
sudo apt-get update
sudo apt-get upgrade -y
sudo apt-get install -y docker.io git curl
sudo usermod -aG docker ubuntu
sudo curl -L \"https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)\" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
cd $RemoteProjectPath/backend
sudo docker-compose up -d
sudo docker-compose ps
"@

ssh -i "$KeyPath" ubuntu@$InstanceIp $remoteScript
if ($LASTEXITCODE -ne 0) {
    Write-Error "Remote deployment failed. Check SSH access and EC2 permissions."
    exit 1
}

Write-Host "Deployment complete. Backend services should be running on $InstanceIp." -ForegroundColor Green
Write-Host "Remember to set VITE_API_HOST=http://$InstanceIp for frontend development." -ForegroundColor Yellow
