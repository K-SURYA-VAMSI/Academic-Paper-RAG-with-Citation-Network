const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Paper = require('../models/Paper');
const { logger } = require('../utils/logger');

/**
 * @swagger
 * /api/analytics/trends:
 *   get:
 *     summary: Get research trends and analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: researchArea
 *         schema:
 *           type: string
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [1y, 3y, 5y, 10y]
 *     responses:
 *       200:
 *         description: Research trends retrieved successfully
 */
router.get('/trends', protect, async (req, res) => {
  try {
    const { researchArea, timeRange = '5y' } = req.query;

    const trends = await analyzeResearchTrends(researchArea, timeRange);

    res.status(200).json({
      success: true,
      data: {
        trends
      }
    });
  } catch (error) {
    logger.error('Research trends error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve research trends'
      }
    });
  }
});

/**
 * @swagger
 * /api/analytics/collaboration:
 *   get:
 *     summary: Get collaboration network analysis
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *       - in: query
 *         name: institution
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Collaboration network retrieved successfully
 */
router.get('/collaboration', protect, async (req, res) => {
  try {
    const { author, institution } = req.query;

    const collaboration = await analyzeCollaborationNetwork(author, institution);

    res.status(200).json({
      success: true,
      data: {
        collaboration
      }
    });
  } catch (error) {
    logger.error('Collaboration analysis error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve collaboration analysis'
      }
    });
  }
});

/**
 * @swagger
 * /api/analytics/impact:
 *   get:
 *     summary: Get impact analysis across research areas
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Impact analysis retrieved successfully
 */
router.get('/impact', protect, async (req, res) => {
  try {
    const impactAnalysis = await analyzeImpactAcrossAreas();

    res.status(200).json({
      success: true,
      data: {
        impactAnalysis
      }
    });
  } catch (error) {
    logger.error('Impact analysis error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve impact analysis'
      }
    });
  }
});

/**
 * @swagger
 * /api/analytics/evolution:
 *   get:
 *     summary: Get research field evolution analysis
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: researchArea
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Field evolution analysis retrieved successfully
 */
router.get('/evolution', protect, async (req, res) => {
  try {
    const { researchArea } = req.query;

    const evolution = await analyzeFieldEvolution(researchArea);

    res.status(200).json({
      success: true,
      data: {
        evolution
      }
    });
  } catch (error) {
    logger.error('Field evolution error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve field evolution analysis'
      }
    });
  }
});

// Helper functions
async function analyzeResearchTrends(researchArea, timeRange) {
  const query = {};
  if (researchArea) {
    query['researchArea.primary'] = researchArea;
  }

  // Calculate time range
  const years = parseInt(timeRange.replace('y', ''));
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - years);

  query.publicationDate = { $gte: startDate };

  const papers = await Paper.find(query)
    .select('publicationDate researchArea keywords metrics')
    .sort({ publicationDate: 1 });

  // Analyze trends by year
  const yearlyTrends = {};
  const keywordTrends = {};
  const citationTrends = {};

  papers.forEach(paper => {
    const year = paper.publicationDate.getFullYear();
    
    // Yearly trends
    if (!yearlyTrends[year]) {
      yearlyTrends[year] = {
        papers: 0,
        citations: 0,
        avgImpact: 0
      };
    }
    yearlyTrends[year].papers++;
    yearlyTrends[year].citations += paper.metrics.citationCount;

    // Keyword trends
    paper.keywords.forEach(keyword => {
      if (!keywordTrends[keyword]) {
        keywordTrends[keyword] = { count: 0, years: {} };
      }
      keywordTrends[keyword].count++;
      if (!keywordTrends[keyword].years[year]) {
        keywordTrends[keyword].years[year] = 0;
      }
      keywordTrends[keyword].years[year]++;
    });

    // Citation trends
    if (!citationTrends[year]) {
      citationTrends[year] = [];
    }
    citationTrends[year].push(paper.metrics.citationCount);
  });

  // Calculate averages
  Object.keys(yearlyTrends).forEach(year => {
    yearlyTrends[year].avgImpact = yearlyTrends[year].citations / yearlyTrends[year].papers;
  });

  // Get top keywords
  const topKeywords = Object.entries(keywordTrends)
    .sort(([,a], [,b]) => b.count - a.count)
    .slice(0, 10)
    .map(([keyword, data]) => ({ keyword, ...data }));

  return {
    yearlyTrends,
    keywordTrends: topKeywords,
    citationTrends
  };
}

async function analyzeCollaborationNetwork(author, institution) {
  const query = {};
  
  if (author) {
    query['authors.name'] = { $regex: author, $options: 'i' };
  }
  
  if (institution) {
    query['authors.institution'] = { $regex: institution, $options: 'i' };
  }

  const papers = await Paper.find(query)
    .select('authors title publicationDate');

  const collaborations = new Map();
  const institutions = new Map();

  papers.forEach(paper => {
    const authors = paper.authors;
    
    // Analyze author collaborations
    for (let i = 0; i < authors.length; i++) {
      for (let j = i + 1; j < authors.length; j++) {
        const author1 = authors[i].name;
        const author2 = authors[j].name;
        const key = [author1, author2].sort().join('|');
        
        if (!collaborations.has(key)) {
          collaborations.set(key, {
            author1,
            author2,
            papers: 0,
            years: []
          });
        }
        
        const collab = collaborations.get(key);
        collab.papers++;
        if (paper.publicationDate) {
          collab.years.push(paper.publicationDate.getFullYear());
        }
      }
    }

    // Analyze institution collaborations
    const paperInstitutions = authors.map(a => a.institution).filter(Boolean);
    for (let i = 0; i < paperInstitutions.length; i++) {
      for (let j = i + 1; j < paperInstitutions.length; j++) {
        const inst1 = paperInstitutions[i];
        const inst2 = paperInstitutions[j];
        const key = [inst1, inst2].sort().join('|');
        
        if (!institutions.has(key)) {
          institutions.set(key, {
            institution1: inst1,
            institution2: inst2,
            papers: 0
          });
        }
        
        institutions.get(key).papers++;
      }
    }
  });

  return {
    authorCollaborations: Array.from(collaborations.values())
      .sort((a, b) => b.papers - a.papers)
      .slice(0, 20),
    institutionCollaborations: Array.from(institutions.values())
      .sort((a, b) => b.papers - a.papers)
      .slice(0, 20)
  };
}

async function analyzeImpactAcrossAreas() {
  const researchAreas = await Paper.aggregate([
    { $group: { _id: '$researchArea.primary', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);

  const impactAnalysis = [];

  for (const area of researchAreas) {
    const papers = await Paper.find({ 'researchArea.primary': area._id })
      .select('metrics publicationDate');

    const totalCitations = papers.reduce((sum, p) => sum + p.metrics.citationCount, 0);
    const avgCitations = totalCitations / papers.length;
    
    // Calculate citation velocity
    const recentPapers = papers.filter(p => {
      if (!p.publicationDate) return false;
      const yearsSince = (new Date() - p.publicationDate) / (1000 * 60 * 60 * 24 * 365);
      return yearsSince <= 5;
    });

    const recentCitations = recentPapers.reduce((sum, p) => sum + p.metrics.citationCount, 0);
    const citationVelocity = recentCitations / recentPapers.length;

    impactAnalysis.push({
      researchArea: area._id,
      paperCount: area.count,
      totalCitations,
      avgCitations,
      citationVelocity,
      recentPapers: recentPapers.length
    });
  }

  return impactAnalysis.sort((a, b) => b.avgCitations - a.avgCitations);
}

async function analyzeFieldEvolution(researchArea) {
  const query = {};
  if (researchArea) {
    query['researchArea.primary'] = researchArea;
  }

  const papers = await Paper.find(query)
    .select('publicationDate keywords researchArea metrics')
    .sort({ publicationDate: 1 });

  const evolution = {
    timeline: {},
    keywordEvolution: {},
    researchAreaEvolution: {}
  };

  papers.forEach(paper => {
    const year = paper.publicationDate.getFullYear();
    
    // Timeline analysis
    if (!evolution.timeline[year]) {
      evolution.timeline[year] = {
        papers: 0,
        citations: 0,
        keywords: new Set()
      };
    }
    evolution.timeline[year].papers++;
    evolution.timeline[year].citations += paper.metrics.citationCount;
    paper.keywords.forEach(k => evolution.timeline[year].keywords.add(k));

    // Keyword evolution
    paper.keywords.forEach(keyword => {
      if (!evolution.keywordEvolution[keyword]) {
        evolution.keywordEvolution[keyword] = {};
      }
      if (!evolution.keywordEvolution[keyword][year]) {
        evolution.keywordEvolution[keyword][year] = 0;
      }
      evolution.keywordEvolution[keyword][year]++;
    });

    // Research area evolution
    const area = paper.researchArea.primary;
    if (!evolution.researchAreaEvolution[area]) {
      evolution.researchAreaEvolution[area] = {};
    }
    if (!evolution.researchAreaEvolution[area][year]) {
      evolution.researchAreaEvolution[area][year] = 0;
    }
    evolution.researchAreaEvolution[area][year]++;
  });

  // Convert Sets to arrays
  Object.keys(evolution.timeline).forEach(year => {
    evolution.timeline[year].keywords = Array.from(evolution.timeline[year].keywords);
  });

  return evolution;
}

module.exports = router; 