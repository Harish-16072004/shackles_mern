/**
 * Test App Configuration
 * 
 * This file creates an Express app for testing without starting a server.
 * It replicates the backend setup but skips database connection and server startup.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');

// Create Express app
const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Enable CORS
app.use(cors({
  origin: true,
  credentials: true
}));

// Sanitize data
app.use(mongoSanitize());

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// Mount API routes (only if backend routes are available)
try {
  const authRoutes = require('../../backend/src/routes/authRoutes');
  const userRoutes = require('../../backend/src/routes/userRoutes');
  const eventRoutes = require('../../backend/src/routes/eventRoutes');
  const adminRoutes = require('../../backend/src/routes/adminRoutes');

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/admin', adminRoutes);
} catch (error) {
  console.warn('⚠️  Routes not found - tests will need to mock endpoints');
}

// Error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

module.exports = app;
