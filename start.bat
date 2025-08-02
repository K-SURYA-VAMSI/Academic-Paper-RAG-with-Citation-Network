@echo off
echo Academic Paper RAG - Startup Script
echo ====================================

echo.
echo 1. Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
) else (
    echo OK: Node.js is installed
)

echo.
echo 2. Checking MongoDB service...
sc query MongoDB >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MongoDB service not found. Make sure MongoDB is running.
) else (
    echo OK: MongoDB service is available
)

echo.
echo 3. Installing dependencies...
echo Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo Installing frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..

echo.
echo 4. Checking environment file...
if not exist "backend\.env" (
    echo WARNING: .env file not found in backend folder
    echo Please create backend\.env with your configuration
    echo Example:
    echo NODE_ENV=development
    echo PORT=5000
    echo MONGODB_URI=mongodb://localhost:27017/academic-paper-rag
    echo JWT_SECRET=your-jwt-secret-key
    echo OPENAI_API_KEY=your-openai-api-key
    pause
)

echo.
echo 5. Starting services...
echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd frontend && npm start"

echo.
echo Services are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:5000/api-docs
echo.
echo Press any key to run tests...
pause >nul

echo.
echo Running comprehensive tests...
cd backend
node complete-test.js

echo.
echo Startup complete! Check the opened terminal windows.
echo See TESTING_GUIDE.md for detailed testing instructions.
pause
