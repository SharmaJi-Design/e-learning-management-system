# AWS Elastic IP Deployment Guide

## AWS Instance Details
- **Instance ID**: i-02be064d75f093be9
- **Public IP (Elastic)**: 13.220.84.120
- **Public DNS**: ec2-13-220-84-120.compute-1.amazonaws.com
- **Region**: us-east-1
- **Instance Type**: t3.micro
- **OS**: Ubuntu 26.04

## Deployment Architecture

```
┌─────────────────────────────────────────────┐
│         AWS EC2 Instance (t3.micro)         │
│      Elastic IP: 13.220.84.120              │
│                                             │
│  ┌──────────────────────────────────────┐  │
│  │  Docker Containers (Backend Services)│  │
│  │  ├─ Auth Service (8001)              │  │
│  │  ├─ User Service (8002)              │  │
│  │  ├─ Course Service (8003)            │  │
│  │  ├─ Content Service (8004)           │  │
│  │  ├─ Enrollment Service (8009)        │  │
│  │  ├─ Assignment Service (8006)        │  │
│  │  ├─ Quiz Service (8007)              │  │
│  │  ├─ Certificate Service (8008)       │  │
│  │  └─ MongoDB (27017)                  │  │
│  └──────────────────────────────────────┘  │
│                                             │
└─────────────────────────────────────────────┘
         ↑
         │ API calls
         │
┌─────────────────────────────────────────────┐
│    Frontend (Your Local Machine)             │
│    http://localhost:5173                    │
│    Proxies to: http://13.220.84.120:800x   │
└─────────────────────────────────────────────┘
```

## Step 1: Connect to AWS EC2 Instance

### Option A: Using SSH (Recommended)

```bash
# Make sure your .pem key has correct permissions (Windows)
# Run in PowerShell as Administrator:
icacls "path\to\your\key.pem" /inheritance:r /grant:r "%username%:(F)"

# Then SSH into the instance
ssh -i "path/to/your/key.pem" ubuntu@13.220.84.120
```

### Option B: Using AWS Systems Manager Session Manager (No SSH needed)
1. Go to AWS Console → Systems Manager → Session Manager
2. Click "Start session"
3. Select instance: i-02be064d75f093be9
4. Click "Start session"

---

## Step 2: Prepare EC2 Instance

Once connected, run these commands:

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Docker
sudo apt-get install -y docker.io
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Git
sudo apt-get install -y git

# Verify installations
docker --version
docker-compose --version
```

---

## Step 3: Deploy Application

### Option A: Using Docker Compose (Recommended)

```bash
# Clone repository (if using Git)
cd /home/ubuntu
git clone <your-repo-url>
cd "E-learning management system project work"

# Or copy files using SCP from your PC
# (From your local machine PowerShell):
# scp -r -i "key.pem" "C:\path\to\project\*" ubuntu@13.220.84.120:/home/ubuntu/project/
```

### Create docker-compose.yml for EC2

Create this file on the EC2 instance at `/home/ubuntu/docker-compose.yml`:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    container_name: mongodb
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: password123
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    networks:
      - elearning

  auth-service:
    build:
      context: ./backend/auth-service
    container_name: auth-service
    ports:
      - "8001:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/auth_db
      - SERVICE_NAME=auth-service
    depends_on:
      - mongodb
    networks:
      - elearning

  user-service:
    build:
      context: ./backend/user-service
    container_name: user-service
    ports:
      - "8002:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/user_db
      - SERVICE_NAME=user-service
    depends_on:
      - mongodb
    networks:
      - elearning

  course-service:
    build:
      context: ./backend/course-service
    container_name: course-service
    ports:
      - "8003:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/course_db
      - SERVICE_NAME=course-service
    depends_on:
      - mongodb
    networks:
      - elearning

  content-service:
    build:
      context: ./backend/content-service
    container_name: content-service
    ports:
      - "8004:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/content_db
      - SERVICE_NAME=content-service
    depends_on:
      - mongodb
    networks:
      - elearning

  enrollment-service:
    build:
      context: ./backend/enrollment-service
    container_name: enrollment-service
    ports:
      - "8009:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/enrollment_db
      - SERVICE_NAME=enrollment-service
    depends_on:
      - mongodb
    networks:
      - elearning

  assignment-service:
    build:
      context: ./backend/assignment-service
    container_name: assignment-service
    ports:
      - "8006:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/assignment_db
      - SERVICE_NAME=assignment-service
    depends_on:
      - mongodb
    networks:
      - elearning

  quiz-service:
    build:
      context: ./backend/quiz-service
    container_name: quiz-service
    ports:
      - "8007:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/quiz_db
      - SERVICE_NAME=quiz-service
    depends_on:
      - mongodb
    networks:
      - elearning

  certificate-service:
    build:
      context: ./backend/certificate-service
    container_name: certificate-service
    ports:
      - "8008:8000"
    environment:
      - DATABASE_URL=mongodb://root:password123@mongodb:27017/certificate_db
      - SERVICE_NAME=certificate-service
    depends_on:
      - mongodb
    networks:
      - elearning

volumes:
  mongodb_data:

networks:
  elearning:
    driver: bridge
```

---

## Step 4: Start Services on EC2

```bash
# Navigate to project directory
cd /home/ubuntu/project

# Start all services
docker-compose up -d

# Verify services are running
docker-compose ps

# View logs
docker-compose logs -f
```

---

## Step 5: Configure AWS Security Group

1. Go to **AWS Console** → **EC2** → **Security Groups**
2. Find the security group for instance `i-02be064d75f093be9`
3. Add these **Inbound Rules**:

| Type | Protocol | Port Range | Source |
|------|----------|-----------|---------|
| HTTP | TCP | 80 | 0.0.0.0/0 |
| HTTPS | TCP | 443 | 0.0.0.0/0 |
| Custom TCP | TCP | 8001 | 0.0.0.0/0 |
| Custom TCP | TCP | 8002 | 0.0.0.0/0 |
| Custom TCP | TCP | 8003 | 0.0.0.0/0 |
| Custom TCP | TCP | 8004 | 0.0.0.0/0 |
| Custom TCP | TCP | 8006 | 0.0.0.0/0 |
| Custom TCP | TCP | 8007 | 0.0.0.0/0 |
| Custom TCP | TCP | 8008 | 0.0.0.0/0 |
| Custom TCP | TCP | 8009 | 0.0.0.0/0 |
| Custom TCP | TCP | 27017 | 0.0.0.0/0 |

---

## Step 6: Configure Frontend

On your **local machine**, update the frontend configuration:

```bash
cd "C:\E-learning management system project work\frontend\student-app"

# Set environment variable for Elastic IP
$env:VITE_API_HOST = "http://13.220.84.120"

# Or use DNS
$env:VITE_API_HOST = "http://ec2-13-220-84-120.compute-1.amazonaws.com"

# Start frontend
npm run dev
```

**Or create `.env.aws-elastic` file:**

```
VITE_HOST=0.0.0.0
VITE_API_HOST=http://13.220.84.120
```

Then run:
```bash
# Load environment variables from file
$env:VITE_API_HOST = (Get-Content .env.aws-elastic | findstr "VITE_API_HOST").Split("=")[1]
npm run dev
```

---

## Step 7: Test Connectivity

Test each service from your local machine:

```bash
# Test Auth Service
curl http://13.220.84.120:8001/health

# Test Course Service
curl http://13.220.84.120:8003/health

# Test MongoDB
curl http://13.220.84.120:27017/health

# Open frontend
# http://localhost:5173
```

---

## Troubleshooting

### Services not accessible

1. **Check security group rules:**
   ```bash
   aws ec2 describe-security-groups --group-ids sg-xxxxxxxx
   ```

2. **Check if Docker containers are running:**
   ```bash
   docker-compose ps
   ```

3. **Check service logs:**
   ```bash
   docker-compose logs auth-service
   ```

### Connection refused

1. **Verify from EC2 instance:**
   ```bash
   netstat -tlnp | grep 8001
   ```

2. **Test locally on EC2:**
   ```bash
   curl http://localhost:8001/health
   ```

### DNS resolution issues

- Use **IP address** (13.220.84.120) instead of DNS name
- Wait 1-2 minutes for DNS to propagate

---

## Accessing Backend Services

### Via Elastic IP (13.220.84.120):
- Auth Service: `http://13.220.84.120:8001`
- User Service: `http://13.220.84.120:8002`
- Course Service: `http://13.220.84.120:8003`
- Content Service: `http://13.220.84.120:8004`
- Enrollment Service: `http://13.220.84.120:8009`
- Assignment Service: `http://13.220.84.120:8006`
- Quiz Service: `http://13.220.84.120:8007`
- Certificate Service: `http://13.220.84.120:8008`
- MongoDB: `http://13.220.84.120:27017`

### Via DNS Name:
- Replace `13.220.84.120` with `ec2-13-220-84-120.compute-1.amazonaws.com`

---

## Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove data
docker-compose down -v

# Stop individual service
docker-compose stop auth-service
```

---

## Next Steps

1. **SSH into EC2 instance**
2. **Install Docker and Docker Compose**
3. **Copy application files**
4. **Create docker-compose.yml**
5. **Start services: `docker-compose up -d`**
6. **Configure security group**
7. **Update frontend VITE_API_HOST**
8. **Test connectivity**

