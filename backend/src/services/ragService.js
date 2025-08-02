// Load environment variables first
require('dotenv').config();

const OpenAI = require('openai');
const { ChromaClient } = require('chromadb');
const Paper = require('../models/Paper');
const { logger } = require('../utils/logger');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Initialize Chroma client with error handling
let chromaClient;
let collection;

try {
  chromaClient = new ChromaClient({
    path: `http://${process.env.CHROMA_HOST || 'localhost'}:${process.env.CHROMA_PORT || 8000}`
  });
  
  // Don't initialize collection immediately - do it when needed
  console.log('📊 Chroma client configured (will connect when needed)');
} catch (error) {
  console.warn('⚠️  Chroma client initialization failed - vector search will be disabled:', error.message);
  chromaClient = null;
}

/**
 * Generate embeddings for text using OpenAI
 * @param {string} text - Text to embed
 * @returns {Array} - Embedding vector
 */
async function generateEmbedding(text) {
  try {
    const response = await openai.embeddings.create({
      model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-ada-002',
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    logger.error('Error generating embedding:', error);
    throw new Error('Failed to generate embedding');
  }
}

/**
 * Perform semantic search using vector similarity
 * @param {string} query - Search query
 * @param {number} limit - Number of results to return
 * @param {object} filters - Additional filters
 * @returns {Array} - Search results
 */
async function performSemanticSearch(query, limit = 10, filters = {}) {
  try {
    // Check if Chroma is available
    if (!chromaClient) {
      logger.warn('Chroma not available, falling back to keyword search');
      return await performKeywordSearch(query, limit, filters);
    }

    // Get or create collection
    if (!collection) {
      try {
        collection = await chromaClient.getCollection({
          name: process.env.CHROMA_COLLECTION_NAME || 'academic-papers'
        });
      } catch (error) {
        logger.warn('Failed to get Chroma collection, falling back to keyword search');
        return await performKeywordSearch(query, limit, filters);
      }
    }

    // Generate embedding for query
    const queryEmbedding = await generateEmbedding(query);

    // Search in Chroma
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: limit,
      where: filters
    });

    // Get paper details from MongoDB
    const paperIds = results.ids[0].map(id => id);
    const papers = await Paper.find({ _id: { $in: paperIds } })
      .populate('uploadedBy', 'name')
      .select('-content.fullText');

    // Combine results with similarity scores
    const searchResults = papers.map((paper, index) => ({
      id: paper._id,
      title: paper.title,
      abstract: paper.abstract,
      authors: paper.authors,
      journal: paper.journal,
      publicationDate: paper.publicationDate,
      metrics: paper.metrics,
      researchArea: paper.researchArea,
      doi: paper.doi,
      similarity: results.distances[0][index],
      uploadedBy: paper.uploadedBy
    }));

    return searchResults;
  } catch (error) {
    logger.error('Semantic search error:', error);
    throw new Error('Semantic search failed');
  }
}

/**
 * Fallback keyword search when vector search is not available
 * @param {string} query - Search query
 * @param {number} limit - Number of results to return
 * @param {object} filters - Additional filters
 * @returns {Array} - Search results
 */
async function performKeywordSearch(query, limit = 10, filters = {}) {
  try {
    const papers = await Paper.find({
      $and: [
        { $text: { $search: query } },
        filters
      ]
    })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .populate('uploadedBy', 'name')
    .select('-content.fullText');

    return papers.map((paper, index) => ({
      id: paper._id,
      title: paper.title,
      abstract: paper.abstract,
      authors: paper.authors,
      journal: paper.journal,
      publicationDate: paper.publicationDate,
      metrics: paper.metrics,
      researchArea: paper.researchArea,
      doi: paper.doi,
      similarity: 1 / (index + 1), // Simple relevance score
      uploadedBy: paper.uploadedBy
    }));
  } catch (error) {
    logger.error('Keyword search error:', error);
    throw new Error('Search failed');
  }
}

/**
 * Perform hybrid search combining semantic and keyword search
 * @param {string} query - Search query
 * @param {number} limit - Number of results to return
 * @param {number} semanticWeight - Weight for semantic search (0-1)
 * @param {number} keywordWeight - Weight for keyword search (0-1)
 * @param {object} filters - Additional filters
 * @returns {Array} - Search results
 */
async function performHybridSearch(query, limit = 10, semanticWeight = 0.7, keywordWeight = 0.3, filters = {}) {
  try {
    // Perform semantic search
    const semanticResults = await performSemanticSearch(query, limit * 2, filters);

    // Perform keyword search
    const keywordResults = await Paper.find({
      $text: { $search: query },
      ...filters
    })
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit * 2)
    .populate('uploadedBy', 'name')
    .select('-content.fullText');

    // Combine and rank results
    const combinedResults = new Map();

    // Add semantic results
    semanticResults.forEach((result, index) => {
      combinedResults.set(result.id.toString(), {
        ...result,
        hybridScore: semanticWeight * (1 - result.similarity)
      });
    });

    // Add keyword results
    keywordResults.forEach((result, index) => {
      const existing = combinedResults.get(result._id.toString());
      if (existing) {
        existing.hybridScore += keywordWeight * (1 / (index + 1));
      } else {
        combinedResults.set(result._id.toString(), {
          id: result._id,
          title: result.title,
          abstract: result.abstract,
          authors: result.authors,
          journal: result.journal,
          publicationDate: result.publicationDate,
          metrics: result.metrics,
          researchArea: result.researchArea,
          doi: result.doi,
          uploadedBy: result.uploadedBy,
          hybridScore: keywordWeight * (1 / (index + 1))
        });
      }
    });

    // Sort by hybrid score and return top results
    const finalResults = Array.from(combinedResults.values())
      .sort((a, b) => b.hybridScore - a.hybridScore)
      .slice(0, limit);

    return finalResults;
  } catch (error) {
    logger.error('Hybrid search error:', error);
    throw new Error('Hybrid search failed');
  }
}

/**
 * Generate RAG response using retrieved context
 * @param {string} message - User message
 * @param {string} conversationId - Conversation ID
 * @param {Array} context - Previous conversation context
 * @param {string} userId - User ID
 * @returns {object} - Generated response
 */
async function generateResponse(message, conversationId, context = [], userId) {
  try {
    // Search for relevant papers with fallback
    let searchResults = [];
    try {
      searchResults = await performSemanticSearch(message, 5);
    } catch (searchError) {
      logger.warn('Search failed in generateResponse, proceeding with general response:', searchError.message);
    }
    
    // Prepare context from retrieved papers
    const contextText = searchResults.length > 0 ? 
      searchResults.map((paper, index) => {
        return `Paper ${index + 1}:
Title: ${paper.title}
Authors: ${paper.authors.map(a => a.name).join(', ')}
Abstract: ${paper.abstract}
DOI: ${paper.doi || 'N/A'}
Citation Count: ${paper.metrics.citationCount}
Research Area: ${paper.researchArea.primary}`;
      }).join('\n\n') : 
      'No relevant papers found in the database. Please provide a general academic research response.';

    // Prepare conversation history
    const conversationHistory = context.map(msg => {
      return `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`;
    }).join('\n');

    // Create prompt for OpenAI
    const prompt = `You are an academic research assistant. ${searchResults.length > 0 ? 'Use the following context from academic papers to answer the user\'s question. Always cite the papers you reference.' : 'Provide a helpful academic research response based on your knowledge.'}

${searchResults.length > 0 ? `Context from academic papers:\n${contextText}` : contextText}

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n` : ''}

User: ${message}

Assistant:`;

    // Generate response using OpenAI
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an academic research assistant. Always provide accurate, well-cited responses based on the provided academic context. When referencing papers, include the paper title and authors.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    const response = completion.choices[0].message.content;

    // Create conversation ID if not provided
    const finalConversationId = conversationId || `conv_${Date.now()}_${userId}`;

    return {
      message: response,
      conversationId: finalConversationId,
      sources: searchResults.map(paper => ({
        id: paper.id,
        title: paper.title,
        authors: paper.authors.map(a => a.name),
        doi: paper.doi,
        similarity: paper.similarity
      })),
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Response generation error:', error);
    throw new Error('Failed to generate response');
  }
}

/**
 * Index a paper in the vector database
 * @param {object} paper - Paper object
 * @returns {boolean} - Success status
 */
async function indexPaper(paper) {
  try {
    // Generate embeddings for different parts of the paper
    const titleEmbedding = await generateEmbedding(paper.title);
    const abstractEmbedding = await generateEmbedding(paper.abstract);
    const fullTextEmbedding = await generateEmbedding(paper.content.fullText.substring(0, 4000)); // Limit text length

    // Add to Chroma collection
    await collection.add({
      ids: [paper._id.toString()],
      embeddings: [fullTextEmbedding], // Use full text embedding as primary
      metadatas: [{
        title: paper.title,
        abstract: paper.abstract.substring(0, 500),
        authors: paper.authors.map(a => a.name).join(', '),
        doi: paper.doi || '',
        researchArea: paper.researchArea.primary || '',
        publicationDate: paper.publicationDate?.toISOString() || '',
        citationCount: paper.metrics.citationCount || 0
      }],
      documents: [paper.content.fullText.substring(0, 4000)]
    });

    // Update paper with embeddings
    await Paper.findByIdAndUpdate(paper._id, {
      'embeddings.title': titleEmbedding,
      'embeddings.abstract': abstractEmbedding,
      'embeddings.fullText': fullTextEmbedding,
      indexedAt: new Date(),
      processingStatus: 'completed'
    });

    logger.info(`Paper indexed successfully: ${paper.title}`);
    return true;
  } catch (error) {
    logger.error('Paper indexing error:', error);
    throw new Error('Failed to index paper');
  }
}

/**
 * Update paper embeddings
 * @param {string} paperId - Paper ID
 * @returns {boolean} - Success status
 */
async function updatePaperEmbeddings(paperId) {
  try {
    const paper = await Paper.findById(paperId);
    if (!paper) {
      throw new Error('Paper not found');
    }

    await indexPaper(paper);
    return true;
  } catch (error) {
    logger.error('Update embeddings error:', error);
    throw new Error('Failed to update embeddings');
  }
}

module.exports = {
  performSemanticSearch,
  performHybridSearch,
  generateResponse,
  indexPaper,
  updatePaperEmbeddings,
  generateEmbedding
}; 