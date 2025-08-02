const axios = require('axios');

async function testStatsAPI() {
  try {
    console.log('Testing /api/papers/stats endpoint...');
    console.log('Making request to: http://localhost:5000/api/papers/stats');
    
    const response = await axios.get('http://localhost:5000/api/papers/stats');
    console.log('✅ Success! Stats endpoint is working:');
    console.log(JSON.stringify(response.data, null, 2));
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Server is not running. Please start the server with: npm start');
      return;
    }
    
    console.log('📊 Response received (checking error type):');
    console.log('Status:', error.response?.status);
    console.log('StatusText:', error.response?.statusText);
    
    if (error.response?.status === 401) {
      console.log('✅ Good! Getting 401 Unauthorized - this means the route is working!');
      console.log('The /stats route is now correctly matched instead of being treated as an ID parameter.');
      console.log('You need to authenticate first to access this endpoint.');
    } else if (error.response?.status === 500) {
      console.log('❌ Still getting 500 error. Route ordering fix didn\'t resolve the issue.');
      console.log('Error data:', error.response?.data);
    } else {
      console.log('Unexpected error:', error.response?.data || error.message);
    }
  }
}

testStatsAPI();
