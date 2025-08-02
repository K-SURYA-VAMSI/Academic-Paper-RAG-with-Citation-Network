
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
    await User.deleteMany({ email: /test.*@example\.com/ });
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
      try {
        const existingUser = await User.findOne({ email: userData.email });
        if (existingUser) {
          createdUsers.push(existingUser);
          console.log(`✅ Found existing user: ${existingUser.email}`);
        } else {
          const user = await User.create(userData);
          createdUsers.push(user);
          console.log(`✅ Created user: ${user.email}`);
        }
      } catch (error) {
        if (error.code === 11000) {
          const existingUser = await User.findOne({ email: userData.email });
          createdUsers.push(existingUser);
          console.log(`✅ Found existing user: ${existingUser.email}`);
        } else {
          throw error;
        }
      }
    }

    // Create sample papers
    console.log('📄 Creating sample papers...');
    
    const samplePapers = [
      {
        title: 'Sample Paper: Introduction to Machine Learning',
        abstract: 'This paper provides a comprehensive introduction to machine learning algorithms and their applications in modern data science.',
        authors: [
          { name: 'Dr. Jane Smith', institution: 'MIT' },
          { name: 'Prof. John Doe', institution: 'Stanford' }
        ],
        content: {
          fullText: `Introduction

Machine learning has become one of the most important fields in computer science and artificial intelligence. This paper provides an overview of fundamental machine learning concepts and algorithms.

Methodology

We explore various machine learning approaches including supervised learning, unsupervised learning, and reinforcement learning. Each approach is evaluated using standard datasets and performance metrics.

Results

Our analysis shows that ensemble methods often provide the best performance across different types of datasets. Deep learning approaches excel in image and text processing tasks.

Conclusion

Machine learning continues to evolve rapidly, with new algorithms and techniques being developed regularly. Future work should focus on interpretability and ethical considerations.
`,
          sections: [
            { title: 'Introduction', content: 'Introduction content...', pageNumber: 1 },
            { title: 'Methodology', content: 'Methodology content...', pageNumber: 2 },
            { title: 'Results', content: 'Results content...', pageNumber: 3 },
            { title: 'Conclusion', content: 'Conclusion content...', pageNumber: 4 }
          ]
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
          { name: 'Dr. Alice Johnson', institution: 'Carnegie Mellon' },
          { name: 'Prof. Bob Wilson', institution: 'UC Berkeley' }
        ],
        content: {
          fullText: `Abstract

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
`,
          sections: [
            { title: 'Abstract', content: 'Abstract content...', pageNumber: 1 },
            { title: 'Introduction', content: 'Introduction content...', pageNumber: 2 },
            { title: 'Deep Learning Architectures', content: 'Deep Learning Architectures content...', pageNumber: 3 },
            { title: 'Applications', content: 'Applications content...', pageNumber: 4 },
            { title: 'Results and Discussion', content: 'Results and Discussion content...', pageNumber: 5 },
            { title: 'Future Directions', content: 'Future Directions content...', pageNumber: 6 }
          ]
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
          { name: 'Dr. Carol Chen', institution: 'Caltech' },
          { name: 'Prof. David Kim', institution: 'Harvard' }
        ],
        content: {
          fullText: `Introduction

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
`,
          sections: [
            { title: 'Introduction', content: 'Introduction content...', pageNumber: 1 },
            { title: 'Quantum Computing Fundamentals', content: 'Quantum Computing Fundamentals content...', pageNumber: 2 },
            { title: 'Cryptographic Implications', content: 'Cryptographic Implications content...', pageNumber: 3 },
            { title: 'Quantum Algorithms', content: 'Quantum Algorithms content...', pageNumber: 4 },
            { title: 'Post-Quantum Cryptography', content: 'Post-Quantum Cryptography content...', pageNumber: 5 },
            { title: 'Conclusion', content: 'Conclusion content...', pageNumber: 6 }
          ]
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
      console.log(`✅ Created paper: ${paper.title}`);
    }

    console.log('\n🎉 Sample data created successfully!');
    console.log('\n📊 Created:');
    console.log(`- ${createdUsers.length} test users`);
    console.log(`- ${samplePapers.length} sample papers`);
    
    console.log('\n🔑 Test Credentials:');
    testUsers.forEach(user => {
      console.log(`- ${user.email} / password123 (${user.role})`);
    });

    await mongoose.disconnect();
    console.log('\n✅ Sample data setup complete!');

  } catch (error) {
    console.error('❌ Sample data creation failed:', error.message);
    process.exit(1);
  }
}

createSampleData();
