
// Quick health check for all services
require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');

async function healthCheck() {
  console.log('🏥 Health Check Report');
  console.log('=' .repeat(30));
  
  // Check environment variables
  console.log('\n📋 Environment Variables:');
  console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing');
  console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Missing');
  console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Missing');
  
  // Check MongoDB connection
  console.log('\n🗄️ Database Connection:');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
    
    const User = require('./src/models/User');
    const userCount = await User.countDocuments();
    const Paper = require('./src/models/Paper');
    const paperCount = await Paper.countDocuments();
    
    console.log(`📊 Database contents: ${userCount} users, ${paperCount} papers`);
    await mongoose.disconnect();
  } catch (error) {
    console.log('❌ MongoDB connection failed:', error.message);
  }
  
  // Check backend API
  console.log('\n🌐 Backend API:');
  try {
    const response = await axios.get('http://localhost:5000/api/papers');
    console.log('✅ Backend API responding');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Backend not running (start with: npm start)');
    } else {
      console.log('✅ Backend responding (got', error.response?.status, ')');
    }
  }
  
  // Check frontend
  console.log('\n🎨 Frontend:');
  try {
    const response = await axios.get('http://localhost:3000');
    console.log('✅ Frontend responding');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Frontend not running (start with: npm start)');
    } else {
      console.log('⚠️ Frontend issue:', error.message);
    }
  }
  
  console.log('\n🎯 Quick Start:');
  console.log('1. Backend: cd backend && npm start');
  console.log('2. Frontend: cd frontend && npm start');
  console.log('3. Visit: http://localhost:3000');
}

healthCheck();
