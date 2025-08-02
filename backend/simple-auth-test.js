// Simple manual test - create user and test auth manually
const mongoose = require('mongoose');
require('dotenv').config();

async function simpleAuthTest() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const User = require('./src/models/User');
    
    // Clean up any existing test user
    await User.deleteOne({ email: 'simple-test@example.com' });
    
    // Create a test user manually
    const testUser = await User.create({
      name: 'Simple Test User',
      email: 'simple-test@example.com',
      password: 'password123'
    });
    
    console.log('✅ Test user created:', testUser._id);
    
    // Generate token
    const token = testUser.getSignedJwtToken();
    console.log('✅ Token generated:', token.substring(0, 30) + '...');
    
    // Test token verification
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token verified:', decoded);
    
    // Test finding user by ID
    const foundUser = await User.findById(decoded.id);
    console.log('✅ User found by token ID:', foundUser ? foundUser.email : 'Not found');
    
    console.log('\n🎯 Test this token in your frontend:');
    console.log(`localStorage.setItem('token', '${token}');`);
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

simpleAuthTest();
