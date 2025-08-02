#!/usr/bin/env node
// Comprehensive Health Check Script for Academic Paper RAG System

const axios = require('axios');
const colors = require('colors');

const BACKEND_URL = 'http://localhost:5000';
const FRONTEND_URL = 'http://localhost:3000';

// Test credentials
const TEST_CREDENTIALS = {
  email: 'test@example.com',
  password: 'password123'
};

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function healthCheck() {
  console.log('🏥 Academic Paper RAG - System Health Check'.cyan.bold);
  console.log('='.repeat(50).gray);
  
  let allTestsPassed = true;
  let authToken = null;

  // 1. Backend Connectivity Test
  console.log('\n1. 🔌 Testing Backend Connectivity...'.yellow);
  try {
    const response = await axios.get(`${BACKEND_URL}/api/health`);
    if (response.status === 200) {
      console.log('   ✅ Backend is running and accessible'.green);
      console.log(`   📊 Status: ${response.data.status}`.gray);
      console.log(`   💾 Database: ${response.data.database}`.gray);
    }
  } catch (error) {
    console.log('   ❌ Backend connectivity failed'.red);
    console.log(`   🔍 Error: ${error.message}`.red);
    allTestsPassed = false;
  }

  // 2. Database Connection Test
  console.log('\n2. 🗄️  Testing Database Connection...'.yellow);
  try {
    const response = await axios.get(`${BACKEND_URL}/api/health/db`);
    if (response.status === 200) {
      console.log('   ✅ Database connection successful'.green);
      console.log(`   📈 Collections: ${response.data.collections}`.gray);
    }
  } catch (error) {
    console.log('   ❌ Database connection failed'.red);
    console.log(`   🔍 Error: ${error.message}`.red);
    allTestsPassed = false;
  }

  // 3. Authentication Test
  console.log('\n3. 🔐 Testing Authentication...'.yellow);
  try {
    const response = await axios.post(`${BACKEND_URL}/api/auth/login`, TEST_CREDENTIALS);
    if (response.status === 200 && response.data.data.token) {
      authToken = response.data.data.token;
      console.log('   ✅ Authentication successful'.green);
      console.log(`   👤 User: ${response.data.data.user.name}`.gray);
      console.log(`   📧 Email: ${response.data.data.user.email}`.gray);
    }
  } catch (error) {
    console.log('   ❌ Authentication failed'.red);
    console.log(`   🔍 Error: ${error.response?.data?.message || error.message}`.red);
    allTestsPassed = false;
  }

  // 4. Protected Route Test
  console.log('\n4. 🛡️  Testing Protected Routes...'.yellow);
  if (authToken) {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (response.status === 200) {
        console.log('   ✅ Protected route access successful'.green);
        console.log(`   🆔 User ID: ${response.data.data.user._id}`.gray);
      }
    } catch (error) {
      console.log('   ❌ Protected route access failed'.red);
      console.log(`   🔍 Error: ${error.response?.data?.message || error.message}`.red);
      allTestsPassed = false;
    }
  } else {
    console.log('   ⏭️  Skipping protected route test (no auth token)'.yellow);
  }

  // 5. Papers API Test
  console.log('\n5. 📄 Testing Papers API...'.yellow);
  if (authToken) {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/papers`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (response.status === 200) {
        console.log('   ✅ Papers API access successful'.green);
        console.log(`   📊 Papers found: ${response.data.data.papers.length}`.gray);
        console.log(`   📈 Total pages: ${response.data.data.totalPages}`.gray);
      }
    } catch (error) {
      console.log('   ❌ Papers API access failed'.red);
      console.log(`   🔍 Error: ${error.response?.data?.message || error.message}`.red);
      allTestsPassed = false;
    }
  } else {
    console.log('   ⏭️  Skipping papers API test (no auth token)'.yellow);
  }

  // 6. Search API Test
  console.log('\n6. 🔍 Testing Search API...'.yellow);
  if (authToken) {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/search?q=machine&type=papers`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (response.status === 200) {
        console.log('   ✅ Search API access successful'.green);
        console.log(`   🔎 Search results: ${response.data.data.results.length}`.gray);
      }
    } catch (error) {
      console.log('   ❌ Search API access failed'.red);
      console.log(`   🔍 Error: ${error.response?.data?.message || error.message}`.red);
      allTestsPassed = false;
    }
  } else {
    console.log('   ⏭️  Skipping search API test (no auth token)'.yellow);
  }

  // 7. Statistics API Test
  console.log('\n7. 📈 Testing Statistics API...'.yellow);
  if (authToken) {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/papers/stats`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (response.status === 200) {
        console.log('   ✅ Statistics API access successful'.green);
        console.log(`   📊 Total papers: ${response.data.data.totalPapers}`.gray);
        console.log(`   👥 Total users: ${response.data.data.totalUsers}`.gray);
      }
    } catch (error) {
      console.log('   ❌ Statistics API access failed'.red);
      console.log(`   🔍 Error: ${error.response?.data?.message || error.message}`.red);
      allTestsPassed = false;
    }
  } else {
    console.log('   ⏭️  Skipping statistics API test (no auth token)'.yellow);
  }

  // 8. Frontend Connectivity Test
  console.log('\n8. 🌐 Testing Frontend Connectivity...'.yellow);
  try {
    const response = await axios.get(FRONTEND_URL, { timeout: 5000 });
    if (response.status === 200) {
      console.log('   ✅ Frontend is accessible'.green);
      console.log('   🎨 React application is running'.gray);
    }
  } catch (error) {
    console.log('   ❌ Frontend connectivity failed'.red);
    console.log(`   🔍 Error: ${error.message}`.red);
    console.log('   💡 Make sure to start the frontend: npm start in frontend directory'.yellow);
  }

  // Summary
  console.log('\n' + '='.repeat(50).gray);
  if (allTestsPassed) {
    console.log('🎉 All Core Tests Passed!'.green.bold);
    console.log('\n✅ Your Academic Paper RAG system is working correctly!'.green);
    console.log('\n🔗 Access URLs:'.cyan);
    console.log(`   📚 Frontend: ${FRONTEND_URL}`.blue);
    console.log(`   🔌 Backend API: ${BACKEND_URL}/api`.blue);
    console.log(`   📖 API Documentation: ${BACKEND_URL}/api-docs`.blue);
    
    console.log('\n🔑 Test Credentials:'.cyan);
    console.log(`   📧 Email: ${TEST_CREDENTIALS.email}`.blue);
    console.log(`   🔒 Password: ${TEST_CREDENTIALS.password}`.blue);
    
    console.log('\n📋 Available Test Users:'.cyan);
    console.log('   • test@example.com / password123 (researcher)'.blue);
    console.log('   • researcher@example.com / password123 (researcher)'.blue);
    console.log('   • admin@example.com / password123 (admin)'.blue);
    
  } else {
    console.log('⚠️  Some Tests Failed'.red.bold);
    console.log('\n🔧 Troubleshooting:'.yellow);
    console.log('   1. Make sure MongoDB is running'.gray);
    console.log('   2. Check if backend server is started: npm start in backend directory'.gray);
    console.log('   3. Verify environment variables in backend/.env'.gray);
    console.log('   4. Check backend logs for detailed error messages'.gray);
  }
  
  console.log('\n📝 Next Steps:'.cyan);
  console.log('   1. Start the frontend: cd frontend && npm start'.gray);
  console.log('   2. Open browser to http://localhost:3000'.gray);
  console.log('   3. Login with test credentials'.gray);
  console.log('   4. Upload academic papers and test RAG functionality'.gray);
  
  return allTestsPassed;
}

// Run health check if this script is executed directly
if (require.main === module) {
  healthCheck().catch(console.error);
}

module.exports = { healthCheck };
