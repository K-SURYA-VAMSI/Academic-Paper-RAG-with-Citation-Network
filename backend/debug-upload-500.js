const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

async function testUploadError() {
  console.log('🔍 Testing upload endpoint to identify 500 error...');
  
  try {
    // Step 1: Get authentication token
    let token;
    try {
      const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
        email: 'test@example.com',
        password: 'password123'
      });
      token = loginResponse.data.token;
      console.log('✅ Authentication successful');
    } catch (error) {
      console.log('❌ Login failed, trying registration...');
      try {
        const registerResponse = await axios.post('http://localhost:5000/api/auth/register', {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        });
        token = registerResponse.data.token;
        console.log('✅ Registration successful');
      } catch (regError) {
        console.log('❌ Authentication failed:', regError.response?.data);
        return;
      }
    }

    // Step 2: Test with minimal valid request
    console.log('\n🧪 Testing upload with minimal data...');
    
    try {
      const response = await axios.post('http://localhost:5000/api/upload/paper', {
        researchArea: 'Computer Science',
        tags: 'test'
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.log('Expected error (no file):', error.response?.status, error.response?.data?.error?.message);
    }

    // Step 3: Test with actual file
    console.log('\n📄 Creating test file and testing upload...');
    
    // Create a simple test file
    const testContent = 'This is a test academic paper for upload testing.';
    const testFilePath = './test-upload-file.txt';
    fs.writeFileSync(testFilePath, testContent);
    
    const form = new FormData();
    form.append('file', fs.createReadStream(testFilePath));
    form.append('researchArea', 'Computer Science');
    form.append('tags', 'test, upload');

    try {
      const uploadResponse = await axios.post('http://localhost:5000/api/upload/paper', form, {
        headers: {
          ...form.getHeaders(),
          'Authorization': `Bearer ${token}`
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });
      
      console.log('✅ Upload successful!');
      console.log('Response:', uploadResponse.data);
      
    } catch (uploadError) {
      console.log('❌ Upload failed with 500 error');
      console.log('Status:', uploadError.response?.status);
      console.log('Error details:', uploadError.response?.data);
      console.log('Full error message:', uploadError.message);
      
      // Check if it's a specific service error
      if (uploadError.response?.data?.error) {
        console.log('\n🔍 Specific error analysis:');
        const errorMsg = uploadError.response.data.error.message;
        
        if (errorMsg.includes('processing')) {
          console.log('📝 Issue likely in paperProcessor service');
        } else if (errorMsg.includes('index')) {
          console.log('🔍 Issue likely in RAG indexing service');
        } else if (errorMsg.includes('database')) {
          console.log('🗄️ Issue likely in database operation');
        } else {
          console.log('❓ Unknown error type:', errorMsg);
        }
      }
    }

    // Cleanup
    try {
      fs.unlinkSync(testFilePath);
      console.log('\n🧹 Test file cleaned up');
    } catch (err) {
      console.log('⚠️ Could not clean up test file');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testUploadError();
