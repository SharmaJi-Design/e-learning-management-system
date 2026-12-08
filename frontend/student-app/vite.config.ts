import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// AWS EC2 Instance Configuration
const AWS_PUBLIC_IP = '13.220.84.120'
const AWS_PRIVATE_IP = '172.31.19.43'
const AWS_PUBLIC_DNS = 'ec2-13-220-84-120.compute-1.amazonaws.com'
const AWS_PRIVATE_DNS = 'ip-172-31-19-43.ec2.internal'

// Use environment variable to switch between local, private IP, public IP, or DNS
const API_TARGET = process.env.VITE_API_HOST || 'http://localhost'

// Map API endpoints to their respective backend services
const getTarget = (port: number) => {
  if (API_TARGET.includes('localhost')) {
    return `http://localhost:${port}`
  }
  // For AWS, use the configured host with the same ports
  return `${API_TARGET}:${port}`
}

export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    // Use 0.0.0.0 to make it accessible from any network interface
    host: process.env.VITE_HOST || '0.0.0.0',
    port: 5173,
    proxy: {
      '/api/auth': {
        target: getTarget(8001),
        changeOrigin: true
      },
      '/api/users': {
        target: getTarget(8002),
        changeOrigin: true
      },
      '/api/courses': {
        target: getTarget(8003),
        changeOrigin: true
      },
      '/api/content': {
        target: getTarget(8004),
        changeOrigin: true
      },
      '/api/enrollments': {
        target: getTarget(8009),
        changeOrigin: true
      },
      '/api/assignments': {
        target: getTarget(8006),
        changeOrigin: true
      },
      '/api/submissions': {
        target: getTarget(8006),
        changeOrigin: true
      },
      '/api/quizzes': {
        target: getTarget(8007),
        changeOrigin: true
      },
      '/api/quiz-submissions': {
        target: getTarget(8007),
        changeOrigin: true
      },
      '/api/analytics': {
        target: getTarget(8009),
        changeOrigin: true
      },
      '/api/certificates': {
        target: getTarget(8008),
        changeOrigin: true
      }
    }
  }
})

/* 
  DEPLOYMENT OPTIONS:
  
  1. Local Development (Default):
     npm run dev
     Access: http://localhost:5173
  
  2. Using AWS Public IP (13.220.84.120):
     VITE_HOST=0.0.0.0 VITE_API_HOST=http://13.220.84.120 npm run dev
     Access: http://13.220.84.120:5173
  
  3. Using AWS Private IP (172.31.19.43):
     VITE_HOST=0.0.0.0 VITE_API_HOST=http://172.31.19.43 npm run dev
     Access: http://172.31.19.43:5173 (only from within VPC)
  
  4. Using AWS Public DNS:
     VITE_HOST=0.0.0.0 VITE_API_HOST=http://ec2-13-220-84-120.compute-1.amazonaws.com npm run dev
     Access: http://ec2-13-220-84-120.compute-1.amazonaws.com:5173
  
  5. Using AWS Elastic IP (once allocated):
     VITE_HOST=0.0.0.0 VITE_API_HOST=http://<ELASTIC_IP> npm run dev
     Access: http://<ELASTIC_IP>:5173
*/
