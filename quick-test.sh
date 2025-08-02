#!/bin/bash

# Academic Paper RAG - Quick Test Script
# This script helps you quickly test core functionalities

echo "🚀 Academic Paper RAG - Quick Test Script"
echo "========================================="

# Check if services are running
echo "1. Checking if services are running..."

# Check backend
echo "Checking backend (localhost:5000)..."
if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is not running. Start with: cd backend && npm start"
fi

# Check frontend
echo "Checking frontend (localhost:3000)..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is running"
else
    echo "❌ Frontend is not running. Start with: cd frontend && npm start"
fi

# Check MongoDB
echo "Checking MongoDB connection..."
if curl -s http://localhost:5000/api/papers > /dev/null 2>&1; then
    echo "✅ MongoDB connection working"
else
    echo "❌ MongoDB connection failed. Check MongoDB service"
fi

echo ""
echo "2. Testing API endpoints..."

# Test authentication endpoint
echo "Testing auth endpoint..."
curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}' \
  | head -c 100
echo ""

# Test papers endpoint
echo "Testing papers endpoint..."
curl -s http://localhost:5000/api/papers | head -c 100
echo ""

# Test stats endpoint (this should give 401 without auth)
echo "Testing stats endpoint..."
curl -s http://localhost:5000/api/papers/stats | head -c 100
echo ""

# Test search endpoint
echo "Testing search endpoint..."
curl -s "http://localhost:5000/api/search?q=test" | head -c 100
echo ""

echo "3. Testing file structure..."
required_files=(
    "backend/package.json"
    "backend/src/index.js"
    "backend/.env"
    "frontend/package.json"
    "frontend/src/App.jsx"
)

for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
    fi
done

echo ""
echo "4. Quick URLs for testing:"
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:5000"
echo "Swagger Docs: http://localhost:5000/api-docs"
echo ""
echo "📚 See TESTING_GUIDE.md for complete testing instructions"
