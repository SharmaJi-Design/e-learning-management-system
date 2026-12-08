#!/usr/bin/env python
"""
Comprehensive backend service startup and test utility
Starts all 8 microservices and verifies they're responding
"""

import subprocess
import time
import requests
import sys
from pathlib import Path

BASE_DIR = Path(__file__).parent
SERVICES = {
    8001: ('auth-service', 'Auth Service'),
    8002: ('user-service', 'User Service'),
    8003: ('course-service', 'Course Service'),
    8004: ('content-service', 'Content Service'),
    8006: ('assignment-service', 'Assignment Service'),
    8007: ('quiz-service', 'Quiz Service'),
    8008: ('certificate-service', 'Certificate Service'),
    8009: ('enrollment-service', 'Enrollment Service'),
}

def start_service(port, service_name, display_name):
    """Start a single microservice"""
    service_dir = BASE_DIR / 'backend' / service_name
    cmd = [
        sys.executable, '-m', 'uvicorn',
        'app.main:app',
        '--host', '127.0.0.1',
        '--port', str(port)
    ]
    
    print(f"Starting {display_name} ({port})...", end=" ", flush=True)
    
    try:
        subprocess.Popen(
            cmd,
            cwd=str(service_dir),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        print("✓ Launched")
        return True
    except Exception as e:
        print(f"✗ Failed: {e}")
        return False

def test_service(port):
    """Test if service is responding"""
    try:
        response = requests.get(f'http://localhost:{port}/', timeout=1)
        return True
    except:
        return False

def main():
    print("\n" + "="*60)
    print("E-Learning System - Backend Service Startup")
    print("="*60 + "\n")
    
    # Start all services
    print("Starting services...\n")
    for port in sorted(SERVICES.keys()):
        service_name, display_name = SERVICES[port]
        start_service(port, service_name, display_name)
        time.sleep(0.5)
    
    # Wait for services to initialize
    print("\nWaiting for services to initialize...", flush=True)
    time.sleep(8)
    
    # Test all services
    print("\nTesting services:\n")
    ready_count = 0
    for port in sorted(SERVICES.keys()):
        _, display_name = SERVICES[port]
        if test_service(port):
            print(f"  ✓ {display_name:30} http://localhost:{port}")
            ready_count += 1
        else:
            print(f"  ✗ {display_name:30} (not responding yet)")
    
    print(f"\n{ready_count}/{len(SERVICES)} services ready\n")
    
    # Test login
    if ready_count >= 1:
        print("Testing login endpoint...\n")
        try:
            response = requests.post(
                'http://localhost:8001/api/auth/login',
                json={
                    'email': 'admin@example.com',
                    'password': 'admin123'
                },
                timeout=2
            )
            if response.status_code == 200:
                data = response.json()
                print("✓ Login successful!")
                print(f"  Token: {data['access_token'][:50]}...\n")
            else:
                print(f"✗ Login failed: {response.status_code}\n")
        except Exception as e:
            print(f"✗ Login test error: {e}\n")
    
    print("="*60)
    print("Access your applications:")
    print(f"  Student App:   http://localhost:5173")
    print(f"  Admin App:     http://localhost:5174")
    print(f"  Instructor:    http://localhost:5175")
    print("="*60 + "\n")

if __name__ == '__main__':
    main()
