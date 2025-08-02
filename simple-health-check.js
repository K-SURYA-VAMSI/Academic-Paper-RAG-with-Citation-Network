#!/usr/bin/env node
// Simple Health Check Script for Academic Paper RAG System

const axios = require('axios');

const BACKEND_URL = 'http://localhost:5000';
const FRONTEND_URL = 'http://localhost:3000';

// Test credentials
const TEST_CREDENTIALS = {
  email: 'test@example.com',
  password: 'password123'
};

async function simpleHealthCheck() {
  console.log('🏥 Academic Paper RAG - System Health Check');
  console.log('==================================================');
  
  let allTestsPassed = true;
  let authToken = null;

  // 1. Backend Connectivity Test
  console.log('\n1. Testing Backend Connectivity...');
  try {
    const response = await axios.get(`${BACKEND_URL}/health`);
    if (response.status === 200) {
      console.log('   ✅ Backend is running and accessible');
      console.log(`   Status: ${response.data.status}`);
    }
  } catch (error) {
    console.log('   ❌ Backend connectivity failed');
    console.log(`   Error: ${error.message}`);
    allTestsPassed = false;
  }

  // 2. Authentication Test
  console.log('\n2. Testing Authentication...');
  try {
    const response = await axios.post(`${BACKEND_URL}/api/auth/login`, TEST_CREDENTIALS);
    if (response.status === 200 && response.data.data.token) {
      authToken = response.data.data.token;
      console.log('   ✅ Authentication successful');
      console.log(`   User: ${response.data.data.user.name}`);
      console.log(`   Email: ${response.data.data.user.email}`);
    }
  } catch (error) {
    console.log('   ❌ Authentication failed');
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    allTestsPassed = false;
  }

  // 3. Papers API Test
  console.log('\n3. Testing Papers API...');
  if (authToken) {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/papers`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (response.status === 200) {
        console.log('   ✅ Papers API access successful');
        console.log(`   Papers found: ${response.data.data.papers.length}`);
      }
    } catch (error) {
      console.log('   ❌ Papers API access failed');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
      allTestsPassed = false;
    }
  }

  // 4. Statistics API Test
  console.log('\n4. Testing Statistics API...');
  if (authToken) {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/papers/stats`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (response.status === 200) {
        console.log('   ✅ Statistics API access successful');
        console.log(`   Total papers: ${response.data.data.totalPapers}`);
        console.log(`   Total users: ${response.data.data.totalUsers}`);
      }
    } catch (error) {
      console.log('   ❌ Statistics API access failed');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
      allTestsPassed = false;
    }
  }

  // Summary
  console.log('\n==================================================');
  if (allTestsPassed) {
    console.log('🎉 All Core Tests Passed!');
    console.log('\n✅ Your Academic Paper RAG system is working correctly!');
    console.log('\n🔗 Access URLs:');
    console.log(`   Frontend: ${FRONTEND_URL}`);
    console.log(`   Backend API: ${BACKEND_URL}/api`);
    console.log(`   API Documentation: ${BACKEND_URL}/api-docs`);
    
    console.log('\n🔑 Test Credentials:');
    console.log(`   Email: ${TEST_CREDENTIALS.email}`);
    console.log(`   Password: ${TEST_CREDENTIALS.password}`);
    
    console.log('\n📋 Available Test Users:');
    console.log('   • test@example.com / password123 (researcher)');
    console.log('   • researcher@example.com / password123 (researcher)');
    console.log('   • admin@example.com / password123 (admin)');
    
  } else {
    console.log('⚠️  Some Tests Failed');
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure MongoDB is running');
    console.log('   2. Check if backend server is started: npm start in backend directory');
    console.log('   3. Verify environment variables in backend/.env');
  }
  
  console.log('\n📝 Next Steps:');
  console.log('   1. Start the frontend: cd frontend && npm start');
  console.log('   2. Open browser to http://localhost:3000');
  console.log('   3. Login with test credentials');
  console.log('   4. Upload academic papers and test RAG functionality');
  
  return allTestsPassed;
}

// Run health check
simpleHealthCheck().catch(console.error);
