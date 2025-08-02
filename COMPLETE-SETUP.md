# Academic Paper RAG System - Complete Setup Guide

## 🎯 System Overview
This is a comprehensive Academic Paper Retrieval-Augmented Generation (RAG) system built with:
- **Backend**: Node.js + Express + MongoDB + OpenAI
- **Frontend**: React + Material-UI
- **AI Features**: RAG with OpenAI embeddings and GPT-4
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based auth system

## 🚀 Quick Start (Complete Setup)

### 1. Prerequisites
- Node.js v16+ installed
- MongoDB installed and running
- OpenAI API key

### 2. Environment Setup
Create `backend/.env` file with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/academic-rag
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRE=30d
OPENAI_API_KEY=your-openai-api-key
CHROMA_URL=http://localhost:8000
NODE_ENV=development
```

### 3. Installation & Startup
```bash
# Install all dependencies
npm install
cd backend && npm install
cd ../frontend && npm install

# Create sample data
cd ../backend && node create-sample-data.js

# Start backend (Terminal 1)
cd backend && npm start

# Start frontend (Terminal 2)
cd frontend && npm start
```

### 4. Verify Installation
```bash
# Run health check (Terminal 3)
node simple-health-check.js
```

## 🔑 Test Credentials
- **test@example.com** / password123 (researcher)
- **researcher@example.com** / password123 (researcher)  
- **admin@example.com** / password123 (admin)

## 📋 Sample Data Created
The system includes 3 sample academic papers:
1. **Machine Learning Survey** - Comprehensive ML overview
2. **NLP with Deep Learning** - Transformer architectures and applications
3. **Quantum Cryptography** - Post-quantum security implications

## 🌐 Access URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **API Documentation**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

## 🔧 Project Structure
```
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── index.js        # Main server file
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── middleware/     # Auth & error handling
│   └── package.json
├── frontend/                # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # Auth context
│   │   └── config/         # API configuration
│   └── package.json
├── setup-project.js        # Automated setup script
├── simple-health-check.js  # System verification
└── README.md               # This file
```

## 🔍 Key Features
- **User Authentication**: JWT-based login/register
- **Paper Upload**: PDF/DOCX/TXT file processing
- **RAG Search**: Semantic search with OpenAI embeddings
- **Citation Network**: Academic paper relationship mapping
- **Analytics**: Usage statistics and insights
- **Responsive UI**: Modern Material-UI interface

## 🐛 Troubleshooting

### Backend Issues
- **MongoDB Connection Error**: Ensure MongoDB is running on port 27017
- **JWT Secret Error**: Set JWT_SECRET in backend/.env
- **OpenAI API Error**: Verify OPENAI_API_KEY in backend/.env

### Frontend Issues
- **API Connection Error**: Check backend is running on port 5000
- **Authentication Error**: Verify JWT token handling
- **Upload Error**: Check backend file processing endpoints

### Health Check Results
Run `node simple-health-check.js` to verify:
- ✅ Backend connectivity
- ✅ Database connection  
- ✅ Authentication system
- ✅ API endpoints
- ✅ Sample data

## 📖 API Documentation
Visit http://localhost:5000/api-docs for complete Swagger documentation including:
- Authentication endpoints
- Paper management
- Search functionality
- Analytics endpoints
- File upload system

## 🎯 Testing the System
1. **Login**: Use test@example.com / password123
2. **Browse Papers**: View the 3 sample papers
3. **Search**: Try searching for "machine learning" or "quantum"
4. **Upload**: Test PDF/DOCX upload functionality
5. **RAG Query**: Ask questions about uploaded papers

## 🔄 Development Workflow
```bash
# Backend development
cd backend
npm run dev          # Nodemon for auto-restart

# Frontend development  
cd frontend
npm start            # React dev server

# Database management
mongosh             # MongoDB shell
use academic-rag    # Switch to project database
```

## 📊 Database Collections
- **users**: User accounts and profiles
- **papers**: Academic papers with content and metadata
- **sessions**: Active user sessions (if using session storage)

## 🔐 Security Features
- Password hashing with bcryptjs
- JWT token-based authentication
- Request rate limiting
- CORS protection
- Input validation and sanitization
- File upload security checks

## 🚀 Production Deployment
For production deployment:
1. Set NODE_ENV=production
2. Use secure JWT_SECRET
3. Configure MongoDB Atlas
4. Set up file storage (AWS S3/GridFS)
5. Enable HTTPS
6. Configure proper CORS origins

## 📞 Support
If you encounter issues:
1. Check the console logs in both backend and frontend
2. Run the health check script
3. Verify environment variables
4. Ensure all dependencies are installed
5. Check MongoDB is running and accessible

---
**Academic Paper RAG System** - Built for efficient academic research and knowledge discovery
