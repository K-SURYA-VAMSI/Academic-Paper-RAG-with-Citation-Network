// Simple upload test route - add this temporarily to test
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Simple test upload route
router.post('/test', protect, (req, res) => {
  console.log('Test upload route hit');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  
  res.json({
    success: true,
    message: 'Test upload route working',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
