#!/usr/bin/env python
"""
Startup script for all frontend applications
"""

import subprocess
import time
import sys
from pathlib import Path

BASE_DIR = Path(__file__).parent
APPS = {
    5173: ('student-app', 'Student App'),
    5174: ('admin-app', 'Admin App'),
    5175: ('instructor-app', 'Instructor App'),
}

def main():
    print("\n" + "="*60)
    print("E-Learning System - Frontend Startup")
    print("="*60 + "\n")
    
    print("Starting frontend applications...\n")
    
    for port, (app_name, display_name) in APPS.items():
        app_dir = BASE_DIR / 'frontend' / app_name
        cmd = [sys.executable, "-m", "http.server", str(port), "--directory", str(app_dir / "dist")]
        
        print(f"Starting {display_name} ({app_name}) on port {port}...", flush=True)
        
        try:
            # Try to start with npm run dev instead for development
            cmd_dev = ["npm", "run", "dev"]
            subprocess.Popen(
                cmd_dev,
                cwd=str(app_dir),
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            print(f"  ✓ Launched\n")
        except Exception as e:
            print(f"  ✗ Failed: {e}\n")
    
    print("="*60)
    print("Frontend applications started:")
    print(f"  Student App:   http://localhost:5173")
    print(f"  Admin App:     http://localhost:5174")
    print(f"  Instructor:    http://localhost:5175")
    print("="*60 + "\n")

if __name__ == '__main__':
    main()
