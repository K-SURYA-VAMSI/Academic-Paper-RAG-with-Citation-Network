// Test papers stats endpoint
require('dotenv').config();

const Paper = require('./src/models/Paper');
const { connectDB } = require('./src/config/database');

async function testStats() {
  try {
    console.log('🔍 Testing papers stats...');
    
    await connectDB();
    console.log('✅ Connected to MongoDB');

    // Test the same logic as the stats endpoint
    const totalPapers = await Paper.countDocuments();
    console.log('Total papers:', totalPapers);

    const totalCitations = await Paper.aggregate([
      { $group: { _id: null, total: { $sum: '$metrics.citationCount' } } }
    ]);
    console.log('Total citations result:', totalCitations);

    const researchAreas = await Paper.aggregate([
      { $group: { _id: '$researchArea.primary', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    console.log('Research areas:', researchAreas);

    const recentPapers = await Paper.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });
    console.log('Recent papers:', recentPapers);

    console.log('✅ Stats test completed successfully');
    process.exit(0);

  } catch (error) {
    console.log('❌ Stats test failed:', error.message);
    console.log('Error details:', error);
    process.exit(1);
  }
}

testStats();
