const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');
const Paper = require('../models/Paper');
const { processPaperFile, extractMetadata } = require('../services/paperProcessor');
const { indexPaper } = require('../services/ragService');
const { logger } = require('../utils/logger');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOCX, and TXT files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB default
  }
});

/**
 * @swagger
 * /api/upload/paper:
 *   post:
 *     summary: Upload and process a paper file
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               researchArea:
 *                 type: string
 *               tags:
 *                 type: string
 *     responses:
 *       201:
 *         description: Paper uploaded and processed successfully
 *       400:
 *         description: Invalid file or processing error
 */
router.post('/paper', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'No file uploaded'
        }
      });
    }

    const { researchArea, tags } = req.body;
    const filePath = req.file.path;
    const originalName = req.file.originalname;

    // Process the uploaded file
    const processingResult = await processPaperFile(filePath, originalName);

    if (!processingResult.success) {
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      
      return res.status(400).json({
        success: false,
        error: {
          message: processingResult.error
        }
      });
    }

    // Extract metadata
    const metadata = await extractMetadata(processingResult.content);

    // Create paper document
    const paperData = {
      title: metadata.title || processingResult.title,
      abstract: metadata.abstract || '',
      authors: metadata.authors || [],
      keywords: metadata.keywords || [],
      content: {
        fullText: processingResult.content,
        sections: processingResult.sections || []
      },
      researchArea: {
        primary: researchArea || metadata.researchArea || 'General'
      },
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      fileInfo: {
        originalName: originalName,
        filePath: filePath,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      },
      uploadedBy: req.user.id,
      processingStatus: 'processing'
    };

    // Create paper in database
    const paper = await Paper.create(paperData);

    // Index paper in vector database (async)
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
          processingStatus: paper.processingStatus,
          fileInfo: paper.fileInfo
        },
        metadata: {
          extracted: !!metadata.title,
          authors: metadata.authors?.length || 0,
          keywords: metadata.keywords?.length || 0
        }
      }
    });
  } catch (error) {
    logger.error('File upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to process uploaded file'
      }
    });
  }
});

/**
 * @swagger
 * /api/upload/batch:
 *   post:
 *     summary: Upload multiple paper files
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - files
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Batch upload completed
 *       400:
 *         description: Invalid files or processing error
 */
router.post('/batch', protect, upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'No files uploaded'
        }
      });
    }

    const results = [];
    const errors = [];

    for (const file of req.files) {
      try {
        const filePath = file.path;
        const originalName = file.originalname;

        // Process the uploaded file
        const processingResult = await processPaperFile(filePath, originalName);

        if (!processingResult.success) {
          errors.push({
            file: originalName,
            error: processingResult.error
          });
          fs.unlinkSync(filePath);
          continue;
        }

        // Extract metadata
        const metadata = await extractMetadata(processingResult.content);

        // Create paper document
        const paperData = {
          title: metadata.title || processingResult.title,
          abstract: metadata.abstract || '',
          authors: metadata.authors || [],
          keywords: metadata.keywords || [],
          content: {
            fullText: processingResult.content,
            sections: processingResult.sections || []
          },
          researchArea: {
            primary: metadata.researchArea || 'General'
          },
          fileInfo: {
            originalName: originalName,
            filePath: filePath,
            fileSize: file.size,
            mimeType: file.mimetype
          },
          uploadedBy: req.user.id,
          processingStatus: 'processing'
        };

        // Create paper in database
        const paper = await Paper.create(paperData);

        // Index paper in vector database (async)
        try {
          await indexPaper(paper);
        } catch (indexError) {
          logger.error('Paper indexing failed:', indexError);
        }

        results.push({
          file: originalName,
          paperId: paper._id,
          title: paper.title,
          status: 'success'
        });
      } catch (error) {
        logger.error(`Batch upload error for ${file.originalname}:`, error);
        errors.push({
          file: file.originalname,
          error: 'Processing failed'
        });
        
        // Clean up file
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    res.status(201).json({
      success: true,
      data: {
        processed: results.length,
        total: req.files.length,
        results,
        errors
      }
    });
  } catch (error) {
    logger.error('Batch upload error:', error);
    
    // Clean up all uploaded files
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to process batch upload'
      }
    });
  }
});

/**
 * @swagger
 * /api/upload/status/{paperId}:
 *   get:
 *     summary: Get processing status of uploaded paper
 *     tags: [Upload]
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
 *         description: Processing status retrieved successfully
 */
router.get('/status/:paperId', protect, async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.paperId)
      .select('processingStatus title indexedAt fileInfo');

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
        paperId: paper._id,
        title: paper.title,
        status: paper.processingStatus,
        indexedAt: paper.indexedAt,
        fileInfo: paper.fileInfo
      }
    });
  } catch (error) {
    logger.error('Get status error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get processing status'
      }
    });
  }
});

module.exports = router; 