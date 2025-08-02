const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Paper = require('../models/Paper');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * /api/citations/network/{paperId}:
 *   get:
 *     summary: Get citation network for a specific paper
 *     tags: [Citations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: paperId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: depth
 *         schema:
 *           type: number
 *           default: 2
 *     responses:
 *       200:
 *         description: Citation network retrieved successfully
 */
router.get('/network/:paperId', protect, async (req, res) => {
  try {
    const { paperId } = req.params;
    const { depth = 2 } = req.query;

    const paper = await Paper.findById(paperId);
    if (!paper) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Paper not found'
        }
      });
    }

    // Build citation network
    const network = await buildCitationNetwork(paperId, parseInt(depth));

    res.status(200).json({
      success: true,
      data: {
        network,
        centerPaper: {
          id: paper._id,
          title: paper.title,
          authors: paper.authors.map(a => a.name)
        }
      }
    });
  } catch (error) {
    logger.error('Citation network error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve citation network'
      }
    });
  }
});

/**
 * @swagger
 * /api/citations/impact/{paperId}:
 *   get:
 *     summary: Get impact analysis for a paper
 *     tags: [Citations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: paperId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Impact analysis retrieved successfully
 */
router.get('/impact/:paperId', protect, async (req, res) => {
  try {
    const { paperId } = req.params;

    const paper = await Paper.findById(paperId);
    if (!paper) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Paper not found'
        }
      });
    }

    // Calculate impact metrics
    const impactAnalysis = await calculateImpactMetrics(paperId);

    res.status(200).json({
      success: true,
      data: {
        paper: {
          id: paper._id,
          title: paper.title,
          authors: paper.authors.map(a => a.name),
          metrics: paper.metrics
        },
        impactAnalysis
      }
    });
  } catch (error) {
    logger.error('Impact analysis error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to calculate impact analysis'
      }
    });
  }
});

/**
 * @swagger
 * /api/citations/trends:
 *   get:
 *     summary: Get citation trends over time
 *     tags: [Citations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: researchArea
 *         schema:
 *           type: string
 *       - in: query
 *         name: years
 *         schema:
 *           type: number
 *           default: 5
 *     responses:
 *       200:
 *         description: Citation trends retrieved successfully
 */
router.get('/trends', protect, async (req, res) => {
  try {
    const { researchArea, years = 5 } = req.query;

    const trends = await calculateCitationTrends(researchArea, parseInt(years));

    res.status(200).json({
      success: true,
      data: {
        trends
      }
    });
  } catch (error) {
    logger.error('Citation trends error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve citation trends'
      }
    });
  }
});

/**
 * @swagger
 * /api/citations/seminal:
 *   get:
 *     summary: Get seminal papers in a research area
 *     tags: [Citations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: researchArea
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *           default: 10
 *     responses:
 *       200:
 *         description: Seminal papers retrieved successfully
 */
router.get('/seminal', protect, async (req, res) => {
  try {
    const { researchArea, limit = 10 } = req.query;

    const seminalPapers = await findSeminalPapers(researchArea, parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        seminalPapers
      }
    });
  } catch (error) {
    logger.error('Seminal papers error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve seminal papers'
      }
    });
  }
});

// Helper functions
async function buildCitationNetwork(paperId, depth) {
  const nodes = new Map();
  const edges = [];

  async function addPaperToNetwork(pid, currentDepth) {
    if (currentDepth > depth) return;

    const paper = await Paper.findById(pid);
    if (!paper) return;

    // Add node
    nodes.set(pid, {
      id: pid,
      title: paper.title,
      authors: paper.authors.map(a => a.name),
      citationCount: paper.metrics.citationCount,
      impactScore: paper.metrics.impactScore,
      depth: currentDepth
    });

    // Add edges for references
    for (const ref of paper.citations.references) {
      if (ref.paperId) {
        edges.push({
          source: pid,
          target: ref.paperId.toString(),
          type: 'references'
        });
        await addPaperToNetwork(ref.paperId, currentDepth + 1);
      }
    }

    // Add edges for cited by
    for (const citedBy of paper.citations.citedBy) {
      edges.push({
        source: citedBy.toString(),
        target: pid,
        type: 'citedBy'
      });
      await addPaperToNetwork(citedBy, currentDepth + 1);
    }
  }

  await addPaperToNetwork(paperId, 0);

  return {
    nodes: Array.from(nodes.values()),
    edges
  };
}

async function calculateImpactMetrics(paperId) {
  const paper = await Paper.findById(paperId);
  if (!paper) return null;

  // Calculate centrality
  const centrality = await calculateCentrality(paperId);

  // Calculate h-index of authors
  const authorHIndex = await calculateAuthorHIndex(paper.authors.map(a => a.name));

  // Calculate citation velocity
  const citationVelocity = await calculateCitationVelocity(paperId);

  return {
    centrality,
    authorHIndex,
    citationVelocity,
    totalCitations: paper.metrics.citationCount,
    impactScore: paper.metrics.impactScore
  };
}

async function calculateCentrality(paperId) {
  // Simplified centrality calculation
  const paper = await Paper.findById(paperId);
  const inDegree = paper.citations.citedBy.length;
  const outDegree = paper.citations.references.length;
  
  return {
    inDegree,
    outDegree,
    centrality: (inDegree + outDegree) / 2
  };
}

async function calculateAuthorHIndex(authorNames) {
  // Calculate h-index for authors
  const authorPapers = await Paper.find({
    'authors.name': { $in: authorNames }
  }).sort({ 'metrics.citationCount': -1 });

  const citationCounts = authorPapers.map(p => p.metrics.citationCount);
  let hIndex = 0;
  
  for (let i = 0; i < citationCounts.length; i++) {
    if (citationCounts[i] >= i + 1) {
      hIndex = i + 1;
    } else {
      break;
    }
  }

  return hIndex;
}

async function calculateCitationVelocity(paperId) {
  const paper = await Paper.findById(paperId);
  if (!paper.publicationDate) return 0;

  const yearsSincePublication = (new Date() - paper.publicationDate) / (1000 * 60 * 60 * 24 * 365);
  return yearsSincePublication > 0 ? paper.metrics.citationCount / yearsSincePublication : 0;
}

async function calculateCitationTrends(researchArea, years) {
  const query = {};
  if (researchArea) {
    query['researchArea.primary'] = researchArea;
  }

  const papers = await Paper.find(query)
    .select('publicationDate metrics.citationCount')
    .sort({ publicationDate: -1 });

  const trends = {};
  const currentYear = new Date().getFullYear();

  for (let year = currentYear - years; year <= currentYear; year++) {
    trends[year] = {
      papersPublished: 0,
      totalCitations: 0,
      avgCitations: 0
    };
  }

  papers.forEach(paper => {
    if (paper.publicationDate) {
      const year = paper.publicationDate.getFullYear();
      if (trends[year]) {
        trends[year].papersPublished++;
        trends[year].totalCitations += paper.metrics.citationCount;
      }
    }
  });

  // Calculate averages
  Object.keys(trends).forEach(year => {
    if (trends[year].papersPublished > 0) {
      trends[year].avgCitations = trends[year].totalCitations / trends[year].papersPublished;
    }
  });

  return trends;
}

async function findSeminalPapers(researchArea, limit) {
  const query = {};
  if (researchArea) {
    query['researchArea.primary'] = researchArea;
  }

  const papers = await Paper.find(query)
    .sort({ 'metrics.citationCount': -1, 'metrics.impactScore': -1 })
    .limit(limit)
    .select('title authors abstract metrics publicationDate researchArea');

  return papers.map(paper => ({
    id: paper._id,
    title: paper.title,
    authors: paper.authors.map(a => a.name),
    abstract: paper.abstract,
    citationCount: paper.metrics.citationCount,
    impactScore: paper.metrics.impactScore,
    publicationDate: paper.publicationDate,
    researchArea: paper.researchArea.primary
  }));
}

module.exports = router; 