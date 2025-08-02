const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Paper = require('../models/Paper');
const { performSemanticSearch, performHybridSearch, generateResponse } = require('../services/ragService');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * /api/search/semantic:
 *   post:
 *     summary: Perform semantic search for academic papers
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *               limit:
 *                 type: number
 *                 default: 10
 *               filters:
 *                 type: object
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 *       400:
 *         description: Invalid query
 */
router.post('/semantic', protect, async (req, res) => {
  try {
    const { query, limit = 10, filters = {} } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Query is required'
        }
      });
    }

    const results = await performSemanticSearch(query, limit, filters);

    res.status(200).json({
      success: true,
      data: {
        query,
        results,
        total: results.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Semantic search error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Search failed. Please try again.'
      }
    });
  }
});

/**
 * @swagger
 * /api/search/hybrid:
 *   post:
 *     summary: Perform hybrid search (semantic + keyword)
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *               limit:
 *                 type: number
 *                 default: 10
 *               semanticWeight:
 *                 type: number
 *                 default: 0.7
 *               keywordWeight:
 *                 type: number
 *                 default: 0.3
 *     responses:
 *       200:
 *         description: Hybrid search results retrieved successfully
 *       400:
 *         description: Invalid query
 */
router.post('/hybrid', protect, async (req, res) => {
  try {
    const { 
      query, 
      limit = 10, 
      semanticWeight = 0.7, 
      keywordWeight = 0.3,
      filters = {}
    } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Query is required'
        }
      });
    }

    const results = await performHybridSearch(
      query, 
      limit, 
      semanticWeight, 
      keywordWeight, 
      filters
    );

    res.status(200).json({
      success: true,
      data: {
        query,
        results,
        total: results.length,
        weights: {
          semantic: semanticWeight,
          keyword: keywordWeight
        },
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Hybrid search error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Search failed. Please try again.'
      }
    });
  }
});

/**
 * @swagger
 * /api/search/chat:
 *   post:
 *     summary: Chat with RAG system
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *               conversationId:
 *                 type: string
 *               context:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Chat response generated successfully
 *       400:
 *         description: Invalid message
 */
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, conversationId, context = [] } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Message is required'
        }
      });
    }

    const response = await generateResponse(message, conversationId, context, req.user.id);

    res.status(200).json({
      success: true,
      data: {
        response,
        conversationId: response.conversationId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Chat error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate response. Please try again.'
      }
    });
  }
});

/**
 * @swagger
 * /api/search/suggestions:
 *   get:
 *     summary: Get search suggestions based on query
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Partial query string
 *     responses:
 *       200:
 *         description: Search suggestions retrieved successfully
 */
router.get('/suggestions', protect, async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          suggestions: []
        }
      });
    }

    // Get suggestions from papers
    const papers = await Paper.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { abstract: { $regex: q, $options: 'i' } },
        { keywords: { $regex: q, $options: 'i' } },
        { 'authors.name': { $regex: q, $options: 'i' } }
      ]
    })
    .select('title abstract keywords authors.name')
    .limit(5);

    const suggestions = papers.map(paper => ({
      type: 'paper',
      title: paper.title,
      authors: paper.authors.map(a => a.name).join(', '),
      abstract: paper.abstract.substring(0, 100) + '...'
    }));

    res.status(200).json({
      success: true,
      data: {
        suggestions
      }
    });
  } catch (error) {
    logger.error('Search suggestions error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get suggestions'
      }
    });
  }
});

/**
 * @swagger
 * /api/search/trending:
 *   get:
 *     summary: Get trending research topics
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *         description: Number of trending topics to return
 *     responses:
 *       200:
 *         description: Trending topics retrieved successfully
 */
router.get('/trending', protect, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get papers from last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const trendingPapers = await Paper.find({
      publicationDate: { $gte: sixMonthsAgo },
      'metrics.citationCount': { $gt: 0 }
    })
    .sort({ 'metrics.citationCount': -1, publicationDate: -1 })
    .limit(parseInt(limit))
    .select('title authors keywords researchArea metrics publicationDate');

    const trendingTopics = trendingPapers.map(paper => ({
      title: paper.title,
      authors: paper.authors.map(a => a.name).join(', '),
      researchArea: paper.researchArea.primary,
      citationCount: paper.metrics.citationCount,
      publicationDate: paper.publicationDate,
      keywords: paper.keywords.slice(0, 5)
    }));

    res.status(200).json({
      success: true,
      data: {
        trendingTopics,
        total: trendingTopics.length
      }
    });
  } catch (error) {
    logger.error('Trending topics error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get trending topics'
      }
    });
  }
});

/**
 * @swagger
 * /api/search/advanced:
 *   post:
 *     summary: Advanced search with multiple filters
 *     tags: [Search]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               query:
 *                 type: string
 *               authors:
 *                 type: array
 *                 items:
 *                   type: string
 *               journals:
 *                 type: array
 *                 items:
 *                   type: string
 *               researchAreas:
 *                 type: array
 *                 items:
 *                   type: string
 *               dateRange:
 *                 type: object
 *                 properties:
 *                   start:
 *                     type: string
 *                     format: date
 *                   end:
 *                     type: string
 *                     format: date
 *               minCitations:
 *                 type: number
 *               limit:
 *                 type: number
 *                 default: 20
 *     responses:
 *       200:
 *         description: Advanced search results retrieved successfully
 */
router.post('/advanced', protect, async (req, res) => {
  try {
    const {
      query,
      authors = [],
      journals = [],
      researchAreas = [],
      dateRange = {},
      minCitations = 0,
      limit = 20
    } = req.body;

    // Build search criteria
    const searchCriteria = {};

    if (query) {
      searchCriteria.$text = { $search: query };
    }

    if (authors.length > 0) {
      searchCriteria['authors.name'] = { $in: authors };
    }

    if (journals.length > 0) {
      searchCriteria['journal.name'] = { $in: journals };
    }

    if (researchAreas.length > 0) {
      searchCriteria['researchArea.primary'] = { $in: researchAreas };
    }

    if (dateRange.start || dateRange.end) {
      searchCriteria.publicationDate = {};
      if (dateRange.start) {
        searchCriteria.publicationDate.$gte = new Date(dateRange.start);
      }
      if (dateRange.end) {
        searchCriteria.publicationDate.$lte = new Date(dateRange.end);
      }
    }

    if (minCitations > 0) {
      searchCriteria['metrics.citationCount'] = { $gte: minCitations };
    }

    const papers = await Paper.find(searchCriteria)
      .sort({ 'metrics.citationCount': -1, publicationDate: -1 })
      .limit(parseInt(limit))
      .populate('uploadedBy', 'name');

    const results = papers.map(paper => ({
      id: paper._id,
      title: paper.title,
      abstract: paper.abstract,
      authors: paper.authors,
      journal: paper.journal,
      publicationDate: paper.publicationDate,
      metrics: paper.metrics,
      researchArea: paper.researchArea,
      doi: paper.doi,
      uploadedBy: paper.uploadedBy
    }));

    res.status(200).json({
      success: true,
      data: {
        results,
        total: results.length,
        filters: {
          query,
          authors,
          journals,
          researchAreas,
          dateRange,
          minCitations
        }
      }
    });
  } catch (error) {
    logger.error('Advanced search error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Advanced search failed. Please try again.'
      }
    });
  }
});

module.exports = router; 