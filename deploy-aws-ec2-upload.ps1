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

Write-Host "Copying project to EC2 instance $InstanceIp..." -ForegroundColor Cyan
$remoteTarget = "ubuntu@$InstanceIp:$RemoteProjectPath"

# Create remote target directory if it does not exist
ssh -i "$KeyPath" ubuntu@$InstanceIp "mkdir -p $RemoteProjectPath"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Unable to create remote directory. Ensure SSH access is available and the key is correct."
    exit 1
}

# Copy project contents
scp -i "$KeyPath" -r "$LocalProjectPath\*" $remoteTarget
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to copy project files to EC2."
    exit 1
}

Write-Host "Running deployment commands on EC2..." -ForegroundColor Cyan
$remoteCommands = @(
    'set -e',
    'cd ' + $RemoteProjectPath + '/backend',
    'sudo apt-get update',
    'sudo apt-get upgrade -y',
    'sudo apt-get install -y docker.io git curl',
    'sudo usermod -aG docker ubuntu',
    'sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose',
    'sudo chmod +x /usr/local/bin/docker-compose',
    'sudo docker-compose pull || true',
    'sudo docker-compose up -d',
    'sudo docker-compose ps'
) -join ' ; '

ssh -i "$KeyPath" ubuntu@$InstanceIp $remoteCommands
if ($LASTEXITCODE -ne 0) {
    Write-Error "Remote deployment failed. Check the EC2 instance logs and SSH access."
    exit 1
}

Write-Host "Deployment complete. Backend services are running on $InstanceIp." -ForegroundColor Green
Write-Host "Use VITE_API_HOST=http://$InstanceIp for frontend development." -ForegroundColor Yellow
