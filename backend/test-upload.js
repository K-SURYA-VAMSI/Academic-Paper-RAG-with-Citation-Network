const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

// Create a sample test file for upload testing
const createTestFile = () => {
  const testContent = `
# Test Academic Paper

## Abstract
This is a test paper for verifying the upload functionality of the Academic Paper RAG system.

## Introduction
Academic paper management systems require robust file upload capabilities to handle various document formats including PDF, DOCX, and TXT files.

## Methodology
The system processes uploaded files by:
1. Extracting text content
2. Parsing metadata
3. Indexing for search
4. Storing in database

## Results
The upload system successfully handles multiple file formats and provides real-time feedback to users.

## Conclusion
This test paper demonstrates the upload functionality works as expected.

## Keywords
test, upload, academic papers, RAG system

## Authors
- Test Author (Test University)
`;

  const testFilePath = path.join(__dirname, 'test-paper.txt');
  fs.writeFileSync(testFilePath, testContent);
  return testFilePath;
};

async function testUploadFunctionality() {
  console.log('🚀 Testing Upload Functionality');
  console.log('=' .repeat(40));

  const baseURL = 'http://localhost:5000';
  
  try {
    // Step 1: Login to get token
    console.log('\n1. 🔐 Getting authentication token...');
    let token;
    try {
      const loginResponse = await axios.post(`${baseURL}/api/auth/login`, {
        email: 'test@example.com',
        password: 'password123'
      });
      token = loginResponse.data.token;
      console.log('✅ Authentication successful');
    } catch (error) {
      console.log('❌ Login failed, trying registration...');
      try {
        const registerResponse = await axios.post(`${baseURL}/api/auth/register`, {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        });
        token = registerResponse.data.token;
        console.log('✅ Registration and authentication successful');
      } catch (regError) {
        console.log('❌ Authentication failed:', regError.response?.data?.error?.message);
        return;
      }
    }

    // Step 2: Create test file
    console.log('\n2. 📄 Creating test file...');
    const testFilePath = createTestFile();
    console.log('✅ Test file created:', testFilePath);

    // Step 3: Test file upload
    console.log('\n3. 📤 Testing file upload...');
    
    const form = new FormData();
    form.append('file', fs.createReadStream(testFilePath));
    form.append('researchArea', 'Computer Science');
    form.append('tags', 'test, upload, academic papers');

    try {
      const uploadResponse = await axios.post(`${baseURL}/api/upload/paper`, form, {
        headers: {
          ...form.getHeaders(),
          'Authorization': `Bearer ${token}`
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });

      console.log('✅ File upload successful!');
      console.log('📋 Paper details:');
      console.log(`   - ID: ${uploadResponse.data.data.paper.id}`);
      console.log(`   - Title: ${uploadResponse.data.data.paper.title}`);
      console.log(`   - Authors: ${uploadResponse.data.data.paper.authors?.length || 0}`);
      console.log(`   - Status: ${uploadResponse.data.data.paper.processingStatus}`);

    } catch (uploadError) {
      console.log('❌ Upload failed:', uploadError.response?.data?.error?.message || uploadError.message);
    }

    // Step 4: Verify paper was created
    console.log('\n4. 🔍 Verifying paper in database...');
    try {
      const papersResponse = await axios.get(`${baseURL}/api/papers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      const uploadedPaper = papersResponse.data.data.papers.find(p => 
        p.title && p.title.includes('Test Academic Paper')
      );
      
      if (uploadedPaper) {
        console.log('✅ Paper found in database');
        console.log(`   - Database ID: ${uploadedPaper._id}`);
        console.log(`   - Title: ${uploadedPaper.title}`);
      } else {
        console.log('⚠️  Paper not found in database yet (may still be processing)');
      }
    } catch (error) {
      console.log('❌ Failed to verify paper:', error.response?.data?.error?.message);
    }

    // Step 5: Test upload endpoint health
    console.log('\n5. 🏥 Testing upload endpoint health...');
    try {
      // Test without file (should give error)
      const noFileResponse = await axios.post(`${baseURL}/api/upload/paper`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.error?.message === 'No file uploaded') {
        console.log('✅ Upload validation working correctly');
      } else {
        console.log('⚠️  Unexpected validation response:', error.response?.data);
      }
    }

    // Cleanup
    console.log('\n6. 🧹 Cleaning up...');
    try {
      fs.unlinkSync(testFilePath);
      console.log('✅ Test file cleaned up');
    } catch (error) {
      console.log('⚠️  Could not clean up test file:', error.message);
    }

    console.log('\n🎉 Upload functionality test completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Start your frontend: npm start');
    console.log('2. Navigate to http://localhost:3000/upload');
    console.log('3. Test the new upload interface manually');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testUploadFunctionality();
