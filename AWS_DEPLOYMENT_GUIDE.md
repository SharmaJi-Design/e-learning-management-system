# AWS Deployment Configuration Guide

## Your EC2 Instance Details

**Instance ID:** i-02be064d75f093be9  
**Public IPv4 Address:** 13.220.84.120  
**Private IPv4 Address:** 172.31.19.43  
**Public DNS:** ec2-13-220-84-120.compute-1.amazonaws.com  
**Private DNS:** ip-172-31-19-43.ec2.internal  

---

## Option 1: Run Locally (Current Setup)

```powershell
# Already running on:
# Frontend: http://localhost:5174
# Backend services: localhost:8001-8009
```

---

## Option 2: Run with AWS Public DNS (Recommended)

To make your application accessible via the AWS instance using Public DNS:

### On Your Local Machine (Windows):

1. **Update backend services to bind to all interfaces:**

```powershell
# For each backend service, restart with 0.0.0.0 host
cd "c:\E-learning management system project work\backend\auth-service"
uvicorn app.main:app --host 0.0.0.0 --port 8001

cd "c:\E-learning management system project work\backend\user-service"
$env:MONGO_URI = "mongodb://localhost:27017/user_db"
uvicorn app.main:app --host 0.0.0.0 --port 8002

# ... repeat for all services
```

2. **Run the frontend with AWS DNS configuration:**

```powershell
cd "c:\E-learning management system project work\frontend\student-app"

# Using Public DNS (most reliable)
$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://ec2-13-220-84-120.compute-1.amazonaws.com"
npm run dev
```

**Access the application:**
- Frontend: `http://ec2-13-220-84-120.compute-1.amazonaws.com:5173`
- API endpoints through frontend proxy: `/api/*`

---

## Option 3: Run with AWS Public IP Address

```powershell
cd "c:\E-learning management system project work\frontend\student-app"

$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://13.220.84.120"
npm run dev
```

**Access the application:**
- Frontend: `http://13.220.84.120:5173`

---

## Option 4: Run with AWS Private IP (VPC Internal Only)

```powershell
cd "c:\E-learning management system project work\frontend\student-app"

$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://172.31.19.43"
npm run dev
```

**Access the application:**
- Frontend: `http://172.31.19.43:5173` (only from within the VPC)

---

## Option 5: Allocate & Use Elastic IP (Persistent IP)

If you want a persistent static IP that won't change:

1. **In AWS Console:**
   - Navigate to EC2 → Elastic IPs
   - Click "Allocate Elastic IP address"
   - Once allocated, associate it with your instance

2. **Then run with that IP:**

```powershell
$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://<YOUR-ELASTIC-IP>"
npm run dev
```

---

## Backend Services Ports

All services must be accessible on these ports from external access:

| Service | Port | Database |
|---------|------|----------|
| auth-service | 8001 | (no MongoDB) |
| user-service | 8002 | user_db |
| course-service | 8003 | course_db |
| content-service | 8004 | content_db |
| enrollment-service | 8009 | enrollment_db |
| assignment-service | 8006 | assignment_db |
| quiz-service | 8007 | quiz_db |
| certificate-service | 8008 | certificate_db |

---

## Security Considerations

1. **Update AWS Security Group:**
   - Allow inbound traffic on ports: 5173 (frontend), 8001-8009 (backend APIs)
   - Currently accessible only if you open these ports in the Security Group

2. **Update EC2 Instance Configuration:**
   - Check that your EC2 instance allows these port ranges
   - Verify network ACLs and route tables

3. **Backend Database Access:**
   - Ensure MongoDB is accessible from where the backend services run
   - If deploying to EC2, ensure MongoDB runs on EC2 or is accessible via network

---

## Next Steps

1. **Test Local → AWS Connectivity:** Verify your local machine can reach the EC2 instance
2. **Deploy Backend to EC2:** Consider deploying backend services to the EC2 instance for production
3. **Set Up Reverse Proxy:** Consider using Nginx on EC2 to proxy requests to backend services
4. **Enable HTTPS:** Set up SSL/TLS certificates for secure access
5. **Configure DNS:** Set up a domain name pointing to your Elastic IP

---

## Quick Start Command (AWS Public DNS)

```powershell
# Run backend with external access
cd "c:\E-learning management system project work\backend\auth-service"
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload

# In another terminal
$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://ec2-13-220-84-120.compute-1.amazonaws.com"
cd "c:\E-learning management system project work\frontend\student-app"
npm run dev
```

Then access: `http://ec2-13-220-84-120.compute-1.amazonaws.com:5173`
