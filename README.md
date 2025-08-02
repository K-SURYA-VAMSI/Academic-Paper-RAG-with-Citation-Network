# Academic Paper RAG with Citation Network

A comprehensive Retrieval-Augmented Generation (RAG) system that not only retrieves relevant academic papers but also understands citation relationships, research trends, and identifies seminal works in various fields.

## 🚀 Features

### Core RAG Capabilities
- **Academic Paper Processing**: Extract and index papers from various sources
- **Smart Chunking**: Intelligent text segmentation for optimal retrieval
- **Vector Search**: Semantic similarity search using advanced embeddings
- **Context-Aware Generation**: Generate responses with proper citations

### Citation Network Analysis
- **Citation Extraction**: Parse and extract citation relationships
- **Graph Visualization**: Interactive citation network graphs
- **Impact Scoring**: Calculate influence and impact factors
- **Research Trends**: Track temporal evolution of research fields

### Advanced Analytics
- **Seminal Work Recognition**: Identify foundational papers in fields
- **Cross-disciplinary Discovery**: Find connections across research domains
- **Research Trend Analysis**: Visualize emerging and declining topics
- **Collaboration Networks**: Map researcher collaboration patterns

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Material-UI** for modern UI components
- **D3.js** for interactive visualizations
- **React Query** for state management
- **Chart.js** for analytics dashboards

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** for document storage
- **Chroma** vector database for embeddings
- **OpenAI API** for embeddings and generation
- **JWT** for authentication

### AI/ML Components
- **Sentence Transformers** for embeddings
- **Graph Neural Networks** for citation analysis
- **RAGAS** for evaluation metrics
- **Custom citation parsing** algorithms

## 📁 Project Structure

```
academic-paper-rag/
├── frontend/                 # React frontend application
├── backend/                  # Node.js/Express API
├── ml-services/             # Python ML services
├── docs/                    # Documentation
└── deployment/              # Deployment configurations
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Python 3.9+
- OpenAI API key

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd academic-paper-rag
```

2. **Install dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install

# ML Services
cd ../ml-services
pip install -r requirements.txt
```

3. **Environment Setup**
```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

4. **Start the application**
```bash
# Start backend
cd backend
npm run dev

# Start frontend (new terminal)
cd frontend
npm start

# Start ML services (new terminal)
cd ml-services
python app.py
```

## 🎯 Key Implementations

### 1. Academic Paper Processing
- PDF parsing and text extraction
- Metadata extraction (authors, abstracts, keywords)
- Citation parsing and normalization
- Multi-format support (PDF, DOCX, TXT)

### 2. Vector Database Integration
- Chroma vector database setup
- Embedding generation using OpenAI/Sentence Transformers
- Semantic search with relevance scoring
- Hybrid search (semantic + keyword)

### 3. Citation Network Analysis
- Citation graph construction
- Centrality analysis for impact scoring
- Temporal analysis for trend detection
- Community detection for research clusters

### 4. Advanced RAG Features
- Multi-turn conversations with context
- Source citation in responses
- Relevance scoring and filtering
- Cross-reference validation

### 5. Research Analytics
- Impact factor calculations
- Research trend visualization
- Collaboration network mapping
- Field evolution tracking

## 📊 Evaluation Metrics

- **Retrieval Accuracy**: Precision@K, Recall@K
- **Response Quality**: RAGAS evaluation
- **Latency**: Response time measurements
- **Citation Accuracy**: Cross-reference validation
- **User Satisfaction**: Interactive feedback system

## 🌐 Deployment

### Local Development
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`
- ML Services: `http://localhost:8000`

### Production Deployment
- **Frontend**: Vercel/Netlify
- **Backend**: Railway/Render
- **Database**: MongoDB Atlas
- **Vector DB**: Chroma Cloud

## 🔧 Configuration

### Environment Variables

**Backend (.env)**
```
MONGODB_URI=mongodb://localhost:27017/academic-rag
OPENAI_API_KEY=your-openai-key
JWT_SECRET=your-jwt-secret
CHROMA_HOST=localhost
CHROMA_PORT=8000
```

**Frontend (.env)**
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ML_SERVICE_URL=http://localhost:8000
```

## 📈 Performance Features

- **Caching**: Redis for query caching
- **Optimization**: Lazy loading and pagination
- **Scalability**: Microservices architecture
- **Monitoring**: Performance metrics and logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🎓 Academic Use

This system is designed for academic research and can be used for:
- Literature reviews
- Research trend analysis
- Citation network studies
- Academic paper discovery

## 📞 Support

For questions and support, please open an issue on GitHub.

---

**Built with ❤️ for academic research and knowledge discovery** 