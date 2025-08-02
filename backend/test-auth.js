
// Test authentication with sample credentials
require('dotenv').config();
const axios = require('axios');

async function testAuth() {
  console.log('🔐 Testing Authentication...');
  
  try {
    // Test login
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('✅ Login successful');
    const token = loginResponse.data.data.token;
    
    // Test protected route
    const protectedResponse = await axios.get('http://localhost:5000/api/papers/stats', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('✅ Protected route access successful');
    console.log('📊 Stats:', protectedResponse.data.data);
    
  } catch (error) {
    console.log('❌ Auth test failed:', error.response?.data || error.message);
  }
}

testAuth();
