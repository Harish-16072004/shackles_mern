const dotenv = require('dotenv');
const colors = require('colors');
const connectDB = require('./config/database');
const { connectRedis } = require('./config/redis');
const app = require('./app');  // ✅ Import app from app.js
const logger = require('./config/logger');

// Load env vars
dotenv.config();

// ✅ Only connect to DB when starting server (not when importing for tests)
if (process.env.NODE_ENV !== 'test') {
  // Connect to database
  connectDB();

  // Connect to Redis (optional - won't crash if unavailable)
  connectRedis().catch(err => {
    logger.warn('Redis not available - running without cache', { error: err.message });
    console.warn('⚠️  Redis not available - running without cache:', err.message);
  });
}

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  // Log to Winston
  logger.info('SHACKLES Backend Server Started', {
    port: PORT,
    environment: process.env.NODE_ENV,
    database: process.env.MONGODB_URI ? 'Connected' : 'Not Connected',
    cors: process.env.FRONTEND_URL,
  });

  // Pretty console output for developers
  console.log('\n' + '═'.repeat(70).cyan);
  console.log('  🚀 SHACKLES 25-26 BACKEND SERVER'.green.bold);
  console.log('  Department of Mechanical Engineering, ACGCET'.gray);
  console.log('═'.repeat(70).cyan + '\n');
  console.log(`  ⚡ Server:      ${`http://localhost:${PORT}`.green}`);
  console.log(`  🌍 Environment: ${process.env.NODE_ENV.yellow}`);
  console.log(`  📊 Database:    ${process.env.MONGODB_URI ? 'Connected'.green : 'Not Connected'.red}`);
  console.log(`  🔒 CORS:        ${process.env.FRONTEND_URL.cyan}`);
  console.log(`  📝 API Docs:    ${`http://localhost:${PORT}/api-docs`.cyan}`);
  console.log(`  📋 Logs:        ${`logs/ directory`.yellow}`);
  console.log('\n' + '═'.repeat(70).cyan + '\n');
  console.log('  ✨ Ready to accept requests!'.cyan.bold + '\n');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  logger.error('Unhandled Promise Rejection', {
    error: err.message,
    stack: err.stack,
    promise: promise,
  });
  console.log(`❌ Error: ${err.message}`.red);
  
  // Close server & exit process
  server.close(() => {
    logger.info('Server closed due to unhandled rejection');
    process.exit(1);
  });
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  console.log('👋 SIGTERM received, shutting down gracefully...');
  
  server.close(() => {
    logger.info('Server shut down successfully');
    console.log('✅ Process terminated');
  });
});

module.exports = app;
