// Simple test to check environment variable loading
require('dotenv').config();

console.log('🔍 Environment Variables Check:');
console.log('================================');

console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? `Set (${process.env.JWT_SECRET.substring(0, 10)}...)` : 'Not set');
console.log('JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN);
console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? 'Set' : 'Not set');

if (!process.env.JWT_SECRET) {
  console.log('\n❌ JWT_SECRET is not loaded!');
  console.log('This will cause authentication failures.');
} else {
  console.log('\n✅ JWT_SECRET is properly loaded');
}

// Test JWT token creation
if (process.env.JWT_SECRET) {
  const jwt = require('jsonwebtoken');
  try {
    const testToken = jwt.sign({ id: 'test123' }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
    console.log('✅ JWT token creation works');
    console.log('Test token (first 30 chars):', testToken.substring(0, 30) + '...');
    
    // Test verification
    const verified = jwt.verify(testToken, process.env.JWT_SECRET);
    console.log('✅ JWT token verification works');
    console.log('Verified payload:', verified);
    
  } catch (error) {
    console.log('❌ JWT token creation/verification failed:', error.message);
  }
}
