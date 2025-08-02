const axios = require('axios');
const jwt = require('jsonwebtoken');

async function debugAuthToken() {
  console.log('🔍 Debugging JWT Authentication...');
  
  try {
    // Step 1: Check environment variables
    console.log('\n1. 📋 Checking environment variables...');
    
    // Check if JWT_SECRET is set
    if (process.env.JWT_SECRET) {
      console.log('✅ JWT_SECRET is set:', process.env.JWT_SECRET.substring(0, 10) + '...');
    } else {
      console.log('❌ JWT_SECRET is not set in environment');
    }

    // Step 2: Test registration and get token
    console.log('\n2. 🔐 Testing registration...');
    
    const testEmail = `test-${Date.now()}@example.com`;
    let registrationResponse;
    
    try {
      registrationResponse = await axios.post('http://localhost:5000/api/auth/register', {
        name: 'Test User',
        email: testEmail,
        password: 'password123'
      });
      
      console.log('✅ Registration successful');
      console.log('Response structure:', Object.keys(registrationResponse.data));
      
      if (registrationResponse.data.data) {
        console.log('Data structure:', Object.keys(registrationResponse.data.data));
      }
      
    } catch (error) {
      console.log('❌ Registration failed:', error.response?.data);
      return;
    }

    // Step 3: Extract and analyze token
    const token = registrationResponse.data.data?.token || registrationResponse.data.token;
    
    if (!token) {
      console.log('❌ No token returned from registration');
      console.log('Full response:', JSON.stringify(registrationResponse.data, null, 2));
      return;
    }
    
    console.log('\n3. 🎫 Analyzing JWT token...');
    console.log('Token (first 50 chars):', token.substring(0, 50) + '...');
    
    try {
      // Decode without verification to see payload
      const decoded = jwt.decode(token);
      console.log('✅ Token decoded successfully');
      console.log('Token payload:', decoded);
      
      // Try to verify with different possible secrets
      const possibleSecrets = [
        process.env.JWT_SECRET,
        'your-jwt-secret-key',
        'jwt-secret',
        'secret'
      ];
      
      let verificationSuccess = false;
      for (const secret of possibleSecrets) {
        if (!secret) continue;
        try {
          jwt.verify(token, secret);
          console.log(`✅ Token verified with secret: ${secret.substring(0, 10)}...`);
          verificationSuccess = true;
          break;
        } catch (err) {
          console.log(`❌ Token verification failed with secret: ${secret.substring(0, 10)}...`);
        }
      }
      
      if (!verificationSuccess) {
        console.log('❌ Token verification failed with all tested secrets');
      }
      
    } catch (decodeError) {
      console.log('❌ Token decode failed:', decodeError.message);
    }

    // Step 4: Test API call with token
    console.log('\n4. 🧪 Testing API call with token...');
    
    try {
      const testResponse = await axios.get('http://localhost:5000/api/papers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('✅ API call successful with token');
      
    } catch (apiError) {
      console.log('❌ API call failed:', apiError.response?.status, apiError.response?.data?.error?.message);
      
      // Test different token formats
      console.log('\n🔧 Testing different token formats...');
      
      const tokenFormats = [
        token,
        `Bearer ${token}`,
        token.replace('Bearer ', '')
      ];
      
      for (const testToken of tokenFormats) {
        try {
          await axios.get('http://localhost:5000/api/papers', {
            headers: { 'Authorization': `Bearer ${testToken}` }
          });
          console.log(`✅ Success with format: Bearer ${testToken.substring(0, 20)}...`);
          break;
        } catch (err) {
          console.log(`❌ Failed with format: Bearer ${testToken.substring(0, 20)}...`);
        }
      }
    }

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugAuthToken();
