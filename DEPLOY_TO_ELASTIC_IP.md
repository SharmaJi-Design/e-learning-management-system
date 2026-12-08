# Quick Deploy to Elastic IP (13.220.84.120)

## ⚡ 3-Step Quick Start

### Step 1: Connect to EC2 (Use one method)

**Method A - SSH (Recommended)**
```powershell
# Open PowerShell
ssh -i "C:\path\to\your\key.pem" ubuntu@13.220.84.120
```

**Method B - AWS Systems Manager (No SSH needed)**
- Go to AWS Console → Systems Manager → Session Manager → Start session
- Select instance: i-02be064d75f093be9

---

### Step 2: Setup EC2 (Run on EC2)

```bash
# Copy & paste all at once:
sudo apt-get update && \
sudo apt-get upgrade -y && \
sudo apt-get install -y docker.io git && \
sudo usermod -aG docker ubuntu && \
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose && \
sudo chmod +x /usr/local/bin/docker-compose && \
docker --version && \
docker-compose --version
```

---

### Step 3: Deploy Application (Run on EC2)

```bash
# Clone your project (if using Git)
git clone <YOUR_REPO_URL> ~/project
cd ~/project

# OR copy files using SCP from your local machine (PowerShell):
# scp -r -i "key.pem" "C:\E-learning management system project work\*" ubuntu@13.220.84.120:~/project/

# Copy docker-compose from this repo to EC2
# Then start services:
cd ~/project/backend
docker-compose up -d
docker-compose ps
```

---

## ✅ Verify Deployment

### Test on EC2
```bash
# SSH into EC2 and run:
curl http://localhost:8001/health
curl http://localhost:8003/health
docker-compose logs -f
```

### Test from Local Machine
```powershell
# Test each service:
curl http://13.220.84.120:8001/health
curl http://13.220.84.120:8003/health

# Or use browser:
# http://13.220.84.120:8001/health
```

---

## 🖥️ Update Frontend (Local Machine)

```powershell
cd "C:\E-learning management system project work\frontend\student-app"

# Set environment to use Elastic IP
$env:VITE_API_HOST = "http://13.220.84.120"

# Start frontend
npm run dev

# Open browser: http://localhost:5173
```

---

## 🔐 Security Group Configuration

In AWS Console:
1. Go to EC2 → Security Groups
2. Find security group for i-02be064d75f093be9
3. Add Inbound Rules for ports: **8001, 8002, 8003, 8004, 8006, 8007, 8008, 8009, 27017**
   - Protocol: TCP
   - Source: 0.0.0.0/0

---

## 📊 Service Status

Once deployed, access services at:

| Service | URL |
|---------|-----|
| Auth | http://13.220.84.120:8001 |
| User | http://13.220.84.120:8002 |
| Course | http://13.220.84.120:8003 |
| Content | http://13.220.84.120:8004 |
| Enrollment | http://13.220.84.120:8009 |
| Assignment | http://13.220.84.120:8006 |
| Quiz | http://13.220.84.120:8007 |
| Certificate | http://13.220.84.120:8008 |
| MongoDB | http://13.220.84.120:27017 |

---

## 🛑 Stop Services

```bash
# On EC2:
cd ~/project/backend
docker-compose down
```

---

## 📚 Detailed Guide

See [AWS_ELASTIC_IP_DEPLOYMENT.md](AWS_ELASTIC_IP_DEPLOYMENT.md) for complete instructions.

