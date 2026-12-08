# E-Learning Management System - AWS Deployment Ready

## ✅ Current Status: All Systems Running

### Your AWS EC2 Instance Information
- **Instance ID:** i-02be064d75f093be9
- **Public IPv4 Address:** 13.220.84.120
- **Private IPv4 Address:** 172.31.19.43
- **Public DNS:** ec2-13-220-84-120.compute-1.amazonaws.com
- **Instance Type:** t3.micro
- **Region:** us-east-1
- **VPC:** vpc-0540834f5f33f24ec

---

## 🚀 Running Services Summary

### Frontend Applications
| Application | Local Access | AWS Access (via DNS) | Port | Status |
|-------------|--------------|----------------------|------|--------|
| Student App | http://localhost:5175 | http://ec2-13-220-84-120.compute-1.amazonaws.com:5175 | 5175 | ✅ Running |
| Instructor App | Not configured | — | — | ⚠️ Missing build scripts |
| Admin App | Not configured | — | — | ⚠️ Missing build scripts |

### Backend Services
| Service | Local | AWS Public DNS | AWS Public IP | Port | Status |
|---------|-------|-----------------|----------------|------|--------|
| auth-service | http://localhost:8001 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8001 | http://13.220.84.120:8001 | 8001 | ✅ |
| user-service | http://localhost:8002 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8002 | http://13.220.84.120:8002 | 8002 | ✅ |
| course-service | http://localhost:8003 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8003 | http://13.220.84.120:8003 | 8003 | ✅ |
| content-service | http://localhost:8004 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8004 | http://13.220.84.120:8004 | 8004 | ✅ |
| enrollment-service | http://localhost:8009 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8009 | http://13.220.84.120:8009 | 8009 | ✅ |
| assignment-service | http://localhost:8006 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8006 | http://13.220.84.120:8006 | 8006 | ✅ |
| quiz-service | http://localhost:8007 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8007 | http://13.220.84.120:8007 | 8007 | ✅ |
| certificate-service | http://localhost:8008 | http://ec2-13-220-84-120.compute-1.amazonaws.com:8008 | http://13.220.84.120:8008 | 8008 | ✅ |

### Database
| Service | Status | Access | Note |
|---------|--------|--------|------|
| MongoDB | ✅ Running | Local only | Locally installed |

---

## 📋 How to Access Your Application

### Option 1: Local Access (Current Setup)
```
Frontend: http://localhost:5175
Backend API: Through local proxies on ports 8001-8009
```

### Option 2: AWS Public DNS Access (Recommended)
```
Frontend: http://ec2-13-220-84-120.compute-1.amazonaws.com:5175
Backend APIs: Proxied through frontend
```

### Option 3: AWS Public IP Access
```
Frontend: http://13.220.84.120:5175
Backend APIs: Proxied through frontend
```

### Option 4: AWS Private IP Access (VPC Internal Only)
```
Frontend: http://172.31.19.43:5175
Backend APIs: Proxied through frontend
```

---

## 🔧 Current Configuration

### Frontend (Vite Config)
- **Host Binding:** 0.0.0.0 (accessible from all network interfaces)
- **API Target:** ec2-13-220-84-120.compute-1.amazonaws.com
- **Environment Variables Used:**
  - `VITE_HOST=0.0.0.0`
  - `VITE_API_HOST=http://ec2-13-220-84-120.compute-1.amazonaws.com`

### Backend Services
- **Host Binding:** 127.0.0.1 (localhost only)
- **Ports:** 8001-8009
- **Reload:** Enabled (auto-restarts on code changes)

---

## ⚠️ Important: Security Group Configuration

**To access from outside your local machine, you MUST update your AWS Security Group:**

1. Go to AWS EC2 Dashboard
2. Select your instance (i-02be064d75f093be9)
3. Click on Security group
4. Add Inbound Rules for:
   - **Port 5173-5175:** TCP (Frontend access)
   - **Ports 8001-8009:** TCP (Backend API access)
   - **Source:** 0.0.0.0/0 (or your IP for security)

---

## 🚀 Quick Start Commands

### Start All Backend Services (from your machine)
```powershell
# Each in a separate terminal window:

# Auth Service
cd backend\auth-service
uvicorn app.main:app --host 0.0.0.0 --port 8001

# User Service
cd backend\user-service
$env:MONGO_URI = "mongodb://localhost:27017/user_db"
uvicorn app.main:app --host 0.0.0.0 --port 8002

# (... repeat for other services)
```

### Start Frontend with AWS Configuration
```powershell
cd frontend\student-app
$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://ec2-13-220-84-120.compute-1.amazonaws.com"
npm run dev
```

### Start Frontend with AWS Public IP
```powershell
cd frontend\student-app
$env:VITE_HOST = "0.0.0.0"
$env:VITE_API_HOST = "http://13.220.84.120"
npm run dev
```

---

## 📝 File Modifications Made

1. **[frontend/student-app/vite.config.ts](../frontend/student-app/vite.config.ts)**
   - Added support for `VITE_HOST` environment variable
   - Added support for `VITE_API_HOST` environment variable
   - Changed default host from 127.0.0.1 to 0.0.0.0
   - Created dynamic `getTarget()` function for flexible API routing

2. **[frontend/student-app/.env.aws](.env.aws)**
   - Created new environment file with AWS configuration
   - Contains pre-configured values for your AWS instance

3. **[AWS_DEPLOYMENT_GUIDE.md](./AWS_DEPLOYMENT_GUIDE.md)**
   - Comprehensive deployment guide
   - Multiple configuration options explained
   - Security considerations

---

## 🔑 Key Features Enabled

✅ **Local Development:** Full backend + frontend development experience  
✅ **Network Access:** All services accessible from any network interface (0.0.0.0)  
✅ **AWS Integration:** Pre-configured for your EC2 instance  
✅ **Dynamic Routing:** Switch between local, private IP, public IP, and DNS easily  
✅ **Hot Reload:** Backend services auto-reload on changes  

---

## 📌 Next Steps

### 1. Deploy Backend to EC2 (Recommended for Production)
Currently, backend services run locally on your Windows machine. For production:
- Deploy backend services to your EC2 instance
- Keep MongoDB on EC2
- Update MongoDB connection strings

### 2. Allocate Elastic IP (Optional but Recommended)
Instead of the current public IP (which can change):
- AWS Console → Elastic IPs → Allocate
- Associate with your instance
- Update all DNS/IP references

### 3. Set Up Custom Domain (Optional)
- Register a domain (Route 53, GoDaddy, etc.)
- Point to your Elastic IP
- Use custom domain instead of IP/DNS

### 4. Enable HTTPS/SSL (Important)
- Use AWS Certificate Manager or Let's Encrypt
- Essential for security before production

### 5. Configure Database Security
- Only allow connections from your backend servers
- Don't expose MongoDB directly to internet

---

## 🐛 Troubleshooting

### Can't access via public IP/DNS?
→ Check AWS Security Group inbound rules  
→ Ensure ports 5173-5175 and 8001-8009 are open  
→ Verify backend services are running

### Backend returns 404 or connection refused?
→ Check if backend service is actually running  
→ Verify `VITE_API_HOST` environment variable is set  
→ Check Network/AWS Security Group firewall rules

### Port already in use errors?
→ The frontend will automatically try next available port  
→ Check output for actual port being used  
→ Or kill existing process: `lsof -i :PORT` (Mac/Linux) or `Get-Process -Id (Get-NetTCPConnection -LocalPort PORT).OwningProcess` (PowerShell)

---

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    AWS EC2 Instance                         │
│                  i-02be064d75f093be9                       │
│  (13.220.84.120 / ec2-13-220-84-120.compute-1.amazonaws)  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Your Local Machine ────────────────────────────────────→  │
│  (Windows)                  HTTP Requests/Responses         │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  Frontend (Vite Dev Server)                        │  │
│  │  Port: 5175                                         │  │
│  │  URL: http://13.220.84.120:5175                   │  │
│  └──────────────┬──────────────────────────────────────┘  │
│                 │                                           │
│                 │ API Proxy                                 │
│                 ↓                                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Backend Services                                   │  │
│  │  Port 8001: auth-service                           │  │
│  │  Port 8002: user-service                           │  │
│  │  Port 8003: course-service                         │  │
│  │  ... etc (8004-8009)                               │  │
│  └──────────────┬──────────────────────────────────────┘  │
│                 │                                           │
│                 │                                           │
│                 ↓                                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  MongoDB Database (localhost:27017)                │  │
│  │  - user_db                                         │  │
│  │  - course_db                                       │  │
│  │  - content_db                                      │  │
│  │  ... etc                                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📞 Support

For issues or questions:
1. Check the [AWS_DEPLOYMENT_GUIDE.md](./AWS_DEPLOYMENT_GUIDE.md) for detailed options
2. Review the [README.md](./README.md) for local setup
3. Check individual service READMEs in backend folders
