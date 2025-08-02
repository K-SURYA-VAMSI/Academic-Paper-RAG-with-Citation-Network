#!/usr/bin/env node

// Comprehensive project setup and error fixing script
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Academic Paper RAG - Complete Project Setup');
console.log('=' .repeat(60));

async function setupProject() {
  try {
    // 1. Install all dependencies
    console.log('\n1. 📦 Installing Dependencies...');
    
    console.log('Installing backend dependencies...');
    try {
      process.chdir('./backend');
      execSync('npm install', { stdio: 'inherit' });
      console.log('✅ Backend dependencies installed');
    } catch (error) {
      console.log('⚠️ Backend install issue:', error.message);
    }
    
    try {
      process.chdir('../frontend');
      execSync('npm install', { stdio: 'inherit' });
      console.log('✅ Frontend dependencies installed');
    } catch (error) {
      console.log('⚠️ Frontend install issue:', error.message);
    }
    
    process.chdir('..');

    // 2. Create necessary directories
    console.log('\n2. 📁 Creating Required Directories...');
    const directories = [
      './backend/uploads',
      './backend/logs',
      './backend/temp'
    ];
    
    directories.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✅ Created directory: ${dir}`);
      } else {
        console.log(`✅ Directory exists: ${dir}`);
      }
    });

    // 3. Check environment file
    console.log('\n3. 🔧 Checking Environment Configuration...');
    const envPath = './backend/.env';
    if (fs.existsSync(envPath)) {
      console.log('✅ .env file exists');
    } else {
      console.log('⚠️ Creating .env file from template...');
      // Copy from env.example if it exists
      if (fs.existsSync('./backend/env.example')) {
        fs.copyFileSync('./backend/env.example', envPath);
        console.log('✅ Created .env from template');
      }
    }

    // 4. Create sample data
    console.log('\n4. 📊 Setting Up Sample Data...');
    await createSampleData();
    
    // 5. Create test scripts
    console.log('\n5. 🧪 Creating Test Scripts...');
    await createTestScripts();
    
    console.log('\n✅ Project setup complete!');
    console.log('\n🎯 Next Steps:');
    console.log('1. Start MongoDB: mongod');
    console.log('2. Start Backend: cd backend && npm start');
    console.log('3. Start Frontend: cd frontend && npm start');
    console.log('4. Visit: http://localhost:3000');
    console.log('5. Test credentials: test@example.com / password123');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

async function createSampleData() {
  const sampleDataScript = `
// Sample data creation script
require('dotenv').config();
const mongoose = require('mongoose');

async function createSampleData() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/academic-rag');
    console.log('✅ Connected to MongoDB');

    const User = require('./src/models/User');
    const Paper = require('./src/models/Paper');

    // Clear existing test data
    await User.deleteMany({ email: /test.*@example\\.com/ });
    await Paper.deleteMany({ title: /Sample|Test/ });

    // Create test users
    console.log('👥 Creating test users...');
    
    const testUsers = [
      {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'researcher',
        institution: 'Test University'
      },
      {
        name: 'Demo Researcher',
        email: 'researcher@example.com',
        password: 'password123',
        role: 'researcher',
        institution: 'Demo Institute'
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin',
        institution: 'Academic RAG System'
      }
    ];

    const createdUsers = [];
    for (const userData of testUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(\`✅ Created user: \${user.email}\`);
    }

    // Create sample papers
    console.log('📄 Creating sample papers...');
    
    const samplePapers = [
      {
        title: 'Sample Paper: Introduction to Machine Learning',
        abstract: 'This paper provides a comprehensive introduction to machine learning algorithms and their applications in modern data science.',
        authors: [
          { name: 'Dr. Jane Smith', affiliation: 'MIT' },
          { name: 'Prof. John Doe', affiliation: 'Stanford' }
        ],
        content: {
          fullText: \`Introduction

Machine learning has become one of the most important fields in computer science and artificial intelligence. This paper provides an overview of fundamental machine learning concepts and algorithms.

Methodology

We explore various machine learning approaches including supervised learning, unsupervised learning, and reinforcement learning. Each approach is evaluated using standard datasets and performance metrics.

Results

Our analysis shows that ensemble methods often provide the best performance across different types of datasets. Deep learning approaches excel in image and text processing tasks.

Conclusion

Machine learning continues to evolve rapidly, with new algorithms and techniques being developed regularly. Future work should focus on interpretability and ethical considerations.
\`,
          sections: ['Introduction', 'Methodology', 'Results', 'Conclusion']
        },
        keywords: ['machine learning', 'artificial intelligence', 'data science'],
        researchArea: { primary: 'Computer Science', secondary: 'Artificial Intelligence' },
        tags: ['ML', 'AI', 'algorithms'],
        doi: '10.1000/sample.ml.001',
        publicationDate: new Date('2024-01-15'),
        metrics: { citationCount: 25, downloadCount: 150 },
        uploadedBy: createdUsers[0]._id,
        isPublic: true
      },
      {
        title: 'Sample Paper: Deep Learning for Natural Language Processing',
        abstract: 'An exploration of deep learning techniques applied to natural language processing tasks including sentiment analysis and text generation.',
        authors: [
          { name: 'Dr. Alice Johnson', affiliation: 'Carnegie Mellon' },
          { name: 'Prof. Bob Wilson', affiliation: 'UC Berkeley' }
        ],
        content: {
          fullText: \`Abstract

Natural Language Processing (NLP) has been revolutionized by deep learning approaches. This paper examines the application of neural networks to various NLP tasks.

Introduction

Traditional NLP methods relied heavily on hand-crafted features and rule-based systems. The advent of deep learning has enabled end-to-end learning approaches that can automatically learn relevant features from data.

Deep Learning Architectures

We examine several key architectures including Recurrent Neural Networks (RNNs), Long Short-Term Memory (LSTM) networks, and Transformer models. Each architecture has unique strengths for different NLP applications.

Applications

Key applications include:
1. Sentiment Analysis
2. Machine Translation
3. Text Summarization
4. Question Answering
5. Language Generation

Results and Discussion

Our experiments demonstrate that Transformer-based models achieve state-of-the-art performance across multiple NLP benchmarks. However, these models require significant computational resources.

Future Directions

Future research should focus on developing more efficient models that maintain high performance while reducing computational requirements. Additionally, addressing bias and fairness in NLP models remains a critical challenge.
\`,
          sections: ['Abstract', 'Introduction', 'Deep Learning Architectures', 'Applications', 'Results and Discussion', 'Future Directions']
        },
        keywords: ['deep learning', 'NLP', 'neural networks', 'transformers'],
        researchArea: { primary: 'Computer Science', secondary: 'Natural Language Processing' },
        tags: ['deep learning', 'NLP', 'transformers'],
        doi: '10.1000/sample.nlp.002',
        publicationDate: new Date('2024-02-20'),
        metrics: { citationCount: 42, downloadCount: 280 },
        uploadedBy: createdUsers[1]._id,
        isPublic: true
      },
      {
        title: 'Sample Paper: Quantum Computing Applications in Cryptography',
        abstract: 'This paper explores the potential applications and implications of quantum computing in modern cryptographic systems.',
        authors: [
          { name: 'Dr. Carol Chen', affiliation: 'Caltech' },
          { name: 'Prof. David Kim', affiliation: 'Harvard' }
        ],
        content: {
          fullText: \`Introduction

Quantum computing represents a paradigm shift in computational capabilities, with significant implications for cryptography and cybersecurity.

Quantum Computing Fundamentals

Quantum computers leverage quantum mechanical phenomena such as superposition and entanglement to perform calculations that are intractable for classical computers.

Cryptographic Implications

Current cryptographic systems rely on the computational difficulty of certain mathematical problems. Quantum computers could potentially solve these problems efficiently, breaking current encryption methods.

Quantum Algorithms

Key quantum algorithms include:
- Shor's Algorithm for integer factorization
- Grover's Algorithm for database search
- Quantum Key Distribution protocols

Post-Quantum Cryptography

The development of quantum-resistant cryptographic algorithms is crucial for maintaining security in the quantum era.

Conclusion

While quantum computers pose challenges to current cryptographic systems, they also offer new opportunities for secure communication through quantum cryptography.
\`,
          sections: ['Introduction', 'Quantum Computing Fundamentals', 'Cryptographic Implications', 'Quantum Algorithms', 'Post-Quantum Cryptography', 'Conclusion']
        },
        keywords: ['quantum computing', 'cryptography', 'security', 'quantum algorithms'],
        researchArea: { primary: 'Computer Science', secondary: 'Quantum Computing' },
        tags: ['quantum', 'cryptography', 'security'],
        doi: '10.1000/sample.quantum.003',
        publicationDate: new Date('2024-03-10'),
        metrics: { citationCount: 18, downloadCount: 95 },
        uploadedBy: createdUsers[0]._id,
        isPublic: true
      }
    ];

    for (const paperData of samplePapers) {
      const paper = await Paper.create(paperData);
      console.log(\`✅ Created paper: \${paper.title}\`);
    }

    console.log('\\n🎉 Sample data created successfully!');
    console.log('\\n📊 Created:');
    console.log(\`- \${createdUsers.length} test users\`);
    console.log(\`- \${samplePapers.length} sample papers\`);
    
    console.log('\\n🔑 Test Credentials:');
    testUsers.forEach(user => {
      console.log(\`- \${user.email} / password123 (\${user.role})\`);
    });

    await mongoose.disconnect();
    console.log('\\n✅ Sample data setup complete!');

  } catch (error) {
    console.error('❌ Sample data creation failed:', error.message);
    process.exit(1);
  }
}

createSampleData();
`;

  fs.writeFileSync('./backend/create-sample-data.js', sampleDataScript);
  console.log('✅ Created sample data script');
}

async function createTestScripts() {
  // Health check script
  const healthCheckScript = `
// Quick health check for all services
require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');

async function healthCheck() {
  console.log('🏥 Health Check Report');
  console.log('=' .repeat(30));
  
  // Check environment variables
  console.log('\\n📋 Environment Variables:');
  console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing');
  console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Missing');
  console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Missing');
  
  // Check MongoDB connection
  console.log('\\n🗄️ Database Connection:');
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
    
    const User = require('./src/models/User');
    const userCount = await User.countDocuments();
    const Paper = require('./src/models/Paper');
    const paperCount = await Paper.countDocuments();
    
    console.log(\`📊 Database contents: \${userCount} users, \${paperCount} papers\`);
    await mongoose.disconnect();
  } catch (error) {
    console.log('❌ MongoDB connection failed:', error.message);
  }
  
  // Check backend API
  console.log('\\n🌐 Backend API:');
  try {
    const response = await axios.get('http://localhost:5000/api/papers');
    console.log('✅ Backend API responding');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Backend not running (start with: npm start)');
    } else {
      console.log('✅ Backend responding (got', error.response?.status, ')');
    }
  }
  
  // Check frontend
  console.log('\\n🎨 Frontend:');
  try {
    const response = await axios.get('http://localhost:3000');
    console.log('✅ Frontend responding');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Frontend not running (start with: npm start)');
    } else {
      console.log('⚠️ Frontend issue:', error.message);
    }
  }
  
  console.log('\\n🎯 Quick Start:');
  console.log('1. Backend: cd backend && npm start');
  console.log('2. Frontend: cd frontend && npm start');
  console.log('3. Visit: http://localhost:3000');
}

healthCheck();
`;

  fs.writeFileSync('./backend/health-check.js', healthCheckScript);
  console.log('✅ Created health check script');

  // Authentication test script
  const authTestScript = `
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
      headers: { Authorization: \`Bearer \${token}\` }
    });
    
    console.log('✅ Protected route access successful');
    console.log('📊 Stats:', protectedResponse.data.data);
    
  } catch (error) {
    console.log('❌ Auth test failed:', error.response?.data || error.message);
  }
}

testAuth();
`;

  fs.writeFileSync('./backend/test-auth.js', authTestScript);
  console.log('✅ Created auth test script');
}

// Run setup
setupProject();
