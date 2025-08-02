// Quick test to check upload endpoint
const axios = require('axios');

async function checkUploadEndpoint() {
  console.log('🔍 Checking upload endpoint status...');
  
  try {
    // Test if backend is running
    const healthCheck = await axios.get('http://localhost:5000/api/papers');
    console.log('✅ Backend is running');
  } catch (error) {
    console.log('❌ Backend is not running:', error.message);
    console.log('Please start backend with: cd backend && npm start');
    return;
  }

  try {
    // Test upload endpoint without auth (should give 401)
    const response = await axios.post('http://localhost:5000/api/upload/paper');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Upload endpoint is responding (401 Unauthorized - expected)');
    } else if (error.response?.status === 400) {
      console.log('✅ Upload endpoint is responding (400 Bad Request - expected without file)');
    } else {
      console.log('❌ Upload endpoint error:', error.response?.status, error.response?.data);
    }
  }

  console.log('\n📋 Next steps:');
  console.log('1. Make sure both backend and frontend are running');
  console.log('2. Backend: cd backend && npm start');
  console.log('3. Frontend: cd frontend && npm start');
  console.log('4. Check browser console for detailed error messages');
}

checkUploadEndpoint();
