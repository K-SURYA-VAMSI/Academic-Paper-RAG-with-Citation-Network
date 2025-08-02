@echo off
echo.
echo ========================================
echo   Academic Paper RAG - Windows Setup
echo ========================================
echo.

echo [1/4] Checking environment...
if not exist .env (
    echo ❌ .env file not found!
    echo Please copy env.example to .env and configure it.
    pause
    exit /b 1
)
echo ✅ .env file found

echo.
echo [2/4] Testing environment variables...
node test-env.js
if %errorlevel% neq 0 (
    echo ❌ Environment test failed!
    pause
    exit /b 1
)

echo.
echo [3/4] Checking dependencies...
if not exist node_modules (
    echo Installing dependencies...
    npm install
)
echo ✅ Dependencies ready

echo.
echo [4/4] Starting server...
echo.
echo 🚀 Starting Academic Paper RAG Backend...
echo 📱 Frontend will be available at: http://localhost:3000
echo 🔧 Backend API will be available at: http://localhost:5000
echo 📚 API Documentation: http://localhost:5000/api-docs
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause
