# 🪟 Windows Setup Guide for Academic Paper RAG

## Prerequisites Required

### 1. **Node.js & npm** ✅ (Already installed - v22.15.0)
- If you need to reinstall: Download from https://nodejs.org/

### 2. **MongoDB** (Required for database)
**Option A: MongoDB Community Server (Local)**
```cmd
# Download from: https://www.mongodb.com/try/download/community
# Or use MongoDB Compass for GUI management
```

**Option B: MongoDB Atlas (Cloud) - Recommended**
- Go to: https://www.mongodb.com/cloud/atlas
- Create free account and cluster
- Get connection string for .env file

### 3. **OpenAI API Key** (Required for AI features)
- Go to: https://platform.openai.com/
- Create API key
- Add to backend/.env file

## 🚀 Step-by-Step Windows Installation

### Step 1: Open Command Prompt/PowerShell
```cmd
# Press Win + R, type 'cmd' or 'powershell'
# Or use Windows Terminal (recommended)
```

### Step 2: Navigate to Project
```cmd
cd "C:\Users\Asus\Desktop\COde\Nervesparks\Academic Paper RAG with Citation Network"
```

### Step 3: Install Dependencies
```cmd
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ..\frontend
npm install

# Go back to root
cd ..
```

### Step 4: Environment Configuration
```cmd
# Copy environment file
cd backend
copy env.example .env

# Edit .env file with your settings:
# - MongoDB connection string
# - OpenAI API key
# - Other configurations
notepad .env
```

### Step 5: Required .env Configuration
```env
# Database
MONGODB_URI=mongodb://localhost:27017/academic-rag
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/academic-rag

# OpenAI (REQUIRED)
OPENAI_API_KEY=your-openai-api-key-here

# JWT
JWT_SECRET=your-super-secret-jwt-key-here

# Server
PORT=5000
NODE_ENV=development
```

## 🏃‍♂️ Running the Project

### Option 1: Run Both Frontend & Backend Together (Recommended)
```cmd
# From project root directory
npm run dev
```

### Option 2: Run Manually (Two Terminals)

**Terminal 1 - Backend:**
```cmd
cd "C:\Users\Asus\Desktop\COde\Nervesparks\Academic Paper RAG with Citation Network\backend"
npm run dev
```

**Terminal 2 - Frontend:**
```cmd
cd "C:\Users\Asus\Desktop\COde\Nervesparks\Academic Paper RAG with Citation Network\frontend"
npm start
```

## 🌐 Access Your Application

After successful startup:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

## 🔧 Windows-Specific Commands

### Using Command Prompt:
```cmd
# Navigate with spaces in path
cd "C:\Users\Asus\Desktop\COde\Nervesparks\Academic Paper RAG with Citation Network"

# Run development
npm run dev

# Stop servers
Ctrl + C
```

### Using PowerShell:
```powershell
# Same commands work
Set-Location "C:\Users\Asus\Desktop\COde\Nervesparks\Academic Paper RAG with Citation Network"
npm run dev
```

### Using Git Bash (if installed):
```bash
cd "/c/Users/Asus/Desktop/COde/Nervesparks/Academic Paper RAG with Citation Network"
npm run dev
```

## 🛠️ Troubleshooting Windows Issues

### Port Already in Use:
```cmd
# Find process using port 3000 or 5000
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Kill process by PID
taskkill /PID <PID_NUMBER> /F
```

### MongoDB Connection Issues:
```cmd
# Start MongoDB service
net start MongoDB

# Or check if MongoDB is running
sc query MongoDB
```

### Permission Issues:
- Run Command Prompt/PowerShell as Administrator
- Or use Windows Terminal with admin privileges

## 📝 Development Scripts Available

```cmd
# Root directory scripts
npm run dev          # Start both frontend & backend
npm run server       # Start backend only
npm run client       # Start frontend only
npm run build        # Build frontend for production

# Backend scripts (from backend/ directory)
npm run dev          # Development with nodemon
npm start           # Production start
npm run lint        # Code linting
npm run format      # Code formatting

# Frontend scripts (from frontend/ directory)
npm start           # Development server
npm run build       # Production build
npm test            # Run tests
```

## 🎯 First Time Setup Checklist

- [ ] Node.js installed ✅
- [ ] Project dependencies installed
- [ ] MongoDB setup (local or Atlas)
- [ ] OpenAI API key obtained
- [ ] .env file configured
- [ ] Backend starts successfully
- [ ] Frontend starts successfully
- [ ] Can access http://localhost:3000

## 🚨 Common Windows Issues & Solutions

### 1. **Long Path Names**
If you get path too long errors:
```cmd
# Enable long paths in Windows
git config --system core.longpaths true
```

### 2. **Execution Policy (PowerShell)**
If scripts are blocked:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 3. **Antivirus Interference**
- Add project folder to antivirus exclusions
- Especially the node_modules directories

### 4. **Windows Defender SmartScreen**
- Allow Node.js through Windows Defender if prompted

---

**Happy Coding! 🚀**
