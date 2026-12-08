@echo off
REM Start all backend services for local development

cd /d "C:\E-learning management system project work"

echo Starting Backend Services (In-Memory Mode)...
echo.

start "Auth Service (8001)" cmd /k "cd backend\auth-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8001"
timeout /t 2 /nobreak

start "User Service (8002)" cmd /k "cd backend\user-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8002"
timeout /t 1 /nobreak

start "Course Service (8003)" cmd /k "cd backend\course-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8003"
timeout /t 1 /nobreak

start "Content Service (8004)" cmd /k "cd backend\content-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8004"
timeout /t 1 /nobreak

start "Assignment Service (8006)" cmd /k "cd backend\assignment-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8006"
timeout /t 1 /nobreak

start "Quiz Service (8007)" cmd /k "cd backend\quiz-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8007"
timeout /t 1 /nobreak

start "Certificate Service (8008)" cmd /k "cd backend\certificate-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8008"
timeout /t 1 /nobreak

start "Enrollment Service (8009)" cmd /k "cd backend\enrollment-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 8009"

echo.
echo All services launched. They will be ready in 10-15 seconds.
echo.
echo Access points:
echo   Auth Service:        http://localhost:8001
echo   User Service:        http://localhost:8002
echo   Course Service:      http://localhost:8003
echo   Content Service:     http://localhost:8004
echo   Assignment Service:  http://localhost:8006
echo   Quiz Service:        http://localhost:8007
echo   Certificate Service: http://localhost:8008
echo   Enrollment Service:  http://localhost:8009
echo.
echo Frontend:
echo   Student App:  http://localhost:5173
echo   Admin App:    http://localhost:5174
echo   Instructor:   http://localhost:5175
echo.
pause
