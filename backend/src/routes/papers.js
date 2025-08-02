const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Paper = require('../models/Paper');
const { indexPaper } = require('../services/ragService');
const { processPaperFile, extractMetadata } = require('../services/paperProcessor');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * /api/papers:
 *   get:
 *     summary: Get all papers with pagination and filtering
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: researchArea
 *         schema:
 *           type: string
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Papers retrieved successfully
 */
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, researchArea, author, sortBy = 'publicationDate', sortOrder = 'desc' } = req.query;

    // Build query
    const query = {};

    if (search) {
      query.$text = { $search: search };
    }

    if (researchArea) {
      query['researchArea.primary'] = researchArea;
    }

    if (author) {
      query['authors.name'] = { $regex: author, $options: 'i' };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const papers = await Paper.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('uploadedBy', 'name')
      .select('-content.fullText');

    const total = await Paper.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        papers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get papers error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve papers'
      }
    });
  }
});

/**
 * @swagger
 * /api/papers/stats:
 *   get:
 *     summary: Get paper statistics
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 */
router.get('/stats', protect, async (req, res) => {
  try {
    const totalPapers = await Paper.countDocuments();
    const totalCitations = await Paper.aggregate([
      { $group: { _id: null, total: { $sum: '$metrics.citationCount' } } }
    ]);

    const researchAreas = await Paper.aggregate([
      { $group: { _id: '$researchArea.primary', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const recentPapers = await Paper.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });

    res.status(200).json({
      success: true,
      data: {
        totalPapers,
        totalCitations: totalCitations[0]?.total || 0,
        researchAreas,
        recentPapers
      }
    });
  } catch (error) {
    logger.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get statistics'
      }
    });
  }
});

/**
 * @swagger
 * /api/papers/{id}:
 *   get:
 *     summary: Get a specific paper by ID
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paper retrieved successfully
 *       404:
 *         description: Paper not found
 */
router.get('/:id', protect, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id)
      .populate('uploadedBy', 'name')
      .populate('citations.references.paperId', 'title authors doi');

    if (!paper) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Paper not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        paper
      }
    });
  } catch (error) {
    logger.error('Get paper error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve paper'
      }
    });
  }
});

/**
 * @swagger
 * /api/papers:
 *   post:
 *     summary: Create a new paper
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - abstract
 *               - authors
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *               abstract:
 *                 type: string
 *               authors:
 *                 type: array
 *                 items:
 *                   type: object
 *               content:
 *                 type: object
 *     responses:
 *       201:
 *         description: Paper created successfully
 *       400:
 *         description: Invalid input data
 */
router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      abstract,
      authors,
      keywords,
      doi,
      arxivId,
      publicationDate,
      journal,
      conference,
      content,
      researchArea,
      tags,
      notes,
      isPublic = true
    } = req.body;

    // Validate required fields
    if (!title || !abstract || !authors || !content) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Title, abstract, authors, and content are required'
        }
      });
    }

    // Create paper
    const paper = await Paper.create({
      title,
      abstract,
      authors,
      keywords,
      doi,
      arxivId,
      publicationDate,
      journal,
      conference,
      content,
      researchArea,
      tags,
      notes,
      isPublic,
      uploadedBy: req.user.id
    });

    // Index paper in vector database
    try {
      await indexPaper(paper);
    } catch (indexError) {
      logger.error('Paper indexing failed:', indexError);
      // Don't fail the request if indexing fails
    }

    res.status(201).json({
      success: true,
      data: {
        paper: {
          id: paper._id,
          title: paper.title,
          abstract: paper.abstract,
          authors: paper.authors,
          processingStatus: paper.processingStatus
        }
      }
    });
  } catch (error) {
    logger.error('Create paper error:', error);
    res.status(400).json({
      success: false,
      error: {
        message: error.message
      }
    });
  }
});

/**
 * @swagger
 * /api/papers/{id}:
 *   put:
 *     summary: Update a paper
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Paper updated successfully
 *       404:
 *         description: Paper not found
 */
router.put('/:id', protect, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Paper not found'
        }
      });
    }

    // Check if user can edit this paper
    if (paper.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to edit this paper'
        }
      });
    }

    const updatedPaper = await Paper.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    // Re-index paper if content changed
    if (req.body.content || req.body.title || req.body.abstract) {
      try {
        await indexPaper(updatedPaper);
      } catch (indexError) {
        logger.error('Paper re-indexing failed:', indexError);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        paper: updatedPaper
      }
    });
  } catch (error) {
    logger.error('Update paper error:', error);
    res.status(400).json({
      success: false,
      error: {
        message: error.message
      }
    });
  }
});

/**
 * @swagger
 * /api/papers/{id}:
 *   delete:
 *     summary: Delete a paper
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paper deleted successfully
 *       404:
 *         description: Paper not found
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Paper not found'
        }
      });
    }

    // Check if user can delete this paper
    if (paper.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Not authorized to delete this paper'
        }
      });
    }

    await Paper.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Paper deleted successfully'
    });
  } catch (error) {
    logger.error('Delete paper error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to delete paper'
      }
    });
  }
});

/**
 * @swagger
 * /api/papers/{id}/reindex:
 *   post:
 *     summary: Re-index a paper in the vector database
 *     tags: [Papers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paper re-indexed successfully
 *       404:
 *         description: Paper not found
 */
router.post('/:id/reindex', protect, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Paper not found'
        }
      });
    }

    await indexPaper(paper);

    res.status(200).json({
      success: true,
      message: 'Paper re-indexed successfully'
    });
  } catch (error) {
    logger.error('Re-index paper error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to re-index paper'
      }
    });
  }
});

module.exports = router; 