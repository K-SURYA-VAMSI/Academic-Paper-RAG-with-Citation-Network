const axios = require('axios');
const fs = require('fs');
const path = require('path');

class RAGTester {
  constructor() {
    this.baseURL = 'http://localhost:5000';
    this.frontendURL = 'http://localhost:3000';
    this.authToken = null;
    this.testResults = [];
  }

  async runAllTests() {
    console.log('🚀 Academic Paper RAG - Complete Testing Suite');
    console.log('=' .repeat(50));

    try {
      await this.checkServices();
      await this.testAuthentication();
      await this.testPapersAPI();
      await this.testSearchAPI();
      await this.testStatsAPI();
      await this.testFileStructure();
      
      this.displayResults();
    } catch (error) {
      console.error('❌ Test suite failed:', error.message);
    }
  }

  async checkServices() {
    console.log('\n1. 🔍 Checking Services...');
    
    // Check backend
    try {
      const response = await axios.get(`${this.baseURL}/api/papers`);
      this.logTest('Backend Service', true, 'Server responding');
    } catch (error) {
      this.logTest('Backend Service', false, `Not responding: ${error.message}`);
    }

    // Check frontend (basic check)
    try {
      const response = await axios.get(this.frontendURL);
      this.logTest('Frontend Service', true, 'React app responding');
    } catch (error) {
      this.logTest('Frontend Service', false, `Not responding: ${error.message}`);
    }
  }

  async testAuthentication() {
    console.log('\n2. 🔐 Testing Authentication...');

    // Test user registration
    try {
      const userData = {
        name: 'Test User',
        email: `test${Date.now()}@example.com`,
        password: 'password123'
      };

      const response = await axios.post(`${this.baseURL}/api/auth/register`, userData);
      this.authToken = response.data.token;
      this.logTest('User Registration', true, 'User created successfully');
    } catch (error) {
      this.logTest('User Registration', false, error.response?.data?.error?.message || error.message);
    }

    // Test user login
    try {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await axios.post(`${this.baseURL}/api/auth/login`, loginData);
      if (response.data.token) {
        this.authToken = response.data.token;
        this.logTest('User Login', true, 'Login successful');
      }
    } catch (error) {
      this.logTest('User Login', false, error.response?.data?.error?.message || error.message);
    }
  }

  async testPapersAPI() {
    console.log('\n3. 📄 Testing Papers API...');

    const headers = this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {};

    // Test GET papers
    try {
      const response = await axios.get(`${this.baseURL}/api/papers`, { headers });
      this.logTest('Get Papers', true, `Retrieved ${response.data.data?.papers?.length || 0} papers`);
    } catch (error) {
      this.logTest('Get Papers', false, error.response?.data?.error?.message || error.message);
    }

    // Test POST paper (create)
    if (this.authToken) {
      try {
        const paperData = {
          title: 'Test Paper for RAG System',
          abstract: 'This is a test paper to verify the functionality of our Academic Paper RAG system.',
          authors: [{ name: 'Test Author', affiliation: 'Test University' }],
          content: {
            fullText: 'Introduction\nThis paper explores testing methodologies...\n\nMethodology\nWe implement comprehensive testing...',
            sections: ['Introduction', 'Methodology', 'Results', 'Conclusion']
          },
          keywords: ['testing', 'RAG', 'academic papers'],
          researchArea: { primary: 'Computer Science', secondary: 'Software Engineering' }
        };

        const response = await axios.post(`${this.baseURL}/api/papers`, paperData, { headers });
        this.logTest('Create Paper', true, 'Paper created successfully');
        
        // Store paper ID for further tests
        this.testPaperId = response.data.data.paper.id;
      } catch (error) {
        this.logTest('Create Paper', false, error.response?.data?.error?.message || error.message);
      }
    }
  }

  async testSearchAPI() {
    console.log('\n4. 🔍 Testing Search API...');

    // Test basic search
    try {
      const response = await axios.get(`${this.baseURL}/api/search?q=test`);
      this.logTest('Basic Search', true, `Search completed`);
    } catch (error) {
      this.logTest('Basic Search', false, error.response?.data?.error?.message || error.message);
    }

    // Test semantic search
    if (this.authToken) {
      try {
        const response = await axios.post(
          `${this.baseURL}/api/search/semantic`,
          { query: 'What are the latest trends in machine learning?' },
          { headers: { Authorization: `Bearer ${this.authToken}` } }
        );
        this.logTest('Semantic Search', true, 'RAG search completed');
      } catch (error) {
        this.logTest('Semantic Search', false, error.response?.data?.error?.message || error.message);
      }
    }
  }

  async testStatsAPI() {
    console.log('\n5. 📊 Testing Stats API...');

    if (this.authToken) {
      try {
        const response = await axios.get(
          `${this.baseURL}/api/papers/stats`,
          { headers: { Authorization: `Bearer ${this.authToken}` } }
        );
        this.logTest('Stats Endpoint', true, `Stats retrieved: ${JSON.stringify(response.data.data)}`);
      } catch (error) {
        this.logTest('Stats Endpoint', false, error.response?.data?.error?.message || error.message);
      }
    } else {
      this.logTest('Stats Endpoint', false, 'No auth token available');
    }
  }

  testFileStructure() {
    console.log('\n6. 📁 Testing File Structure...');

    const requiredFiles = [
      'backend/package.json',
      'backend/src/index.js',
      'backend/.env',
      'frontend/package.json',
      'frontend/src/App.jsx',
      'README.md'
    ];

    requiredFiles.forEach(file => {
      const exists = fs.existsSync(file);
      this.logTest(`File: ${file}`, exists, exists ? 'Exists' : 'Missing');
    });
  }

  logTest(testName, success, message) {
    const status = success ? '✅' : '❌';
    const result = { testName, success, message };
    this.testResults.push(result);
    console.log(`${status} ${testName}: ${message}`);
  }

  displayResults() {
    console.log('\n📊 Test Results Summary');
    console.log('=' .repeat(50));
    
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(test => test.success).length;
    const failedTests = totalTests - passedTests;

    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    if (failedTests > 0) {
      console.log('\n🔧 Failed Tests:');
      this.testResults
        .filter(test => !test.success)
        .forEach(test => console.log(`   - ${test.testName}: ${test.message}`));
    }

    console.log('\n🎯 Next Steps:');
    console.log('1. Start your frontend: cd frontend && npm start');
    console.log('2. Visit: http://localhost:3000');
    console.log('3. Test user interface manually');
    console.log('4. Check TESTING_GUIDE.md for detailed testing steps');
  }
}

// Run the tests
const tester = new RAGTester();
tester.runAllTests().catch(console.error);
