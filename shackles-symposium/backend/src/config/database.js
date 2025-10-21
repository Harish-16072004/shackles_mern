const mongoose = require('mongoose');
const colors = require('colors');

/**
 * MongoDB Database Connection Configuration
 * Connects to MongoDB Atlas with retry logic and monitoring
 */

const connectDB = async () => {
  try {
    // Validate MongoDB URI
    if (!process.env.MONGODB_URI) {
      throw new Error('❌ MONGODB_URI environment variable is not defined');
    }

    console.log('📡 Connecting to MongoDB...'.cyan);

    // MongoDB connection options
    const options = {
      // Use new URL parser
      useNewUrlParser: true,
      useUnifiedTopology: true,
      
      // Connection pool settings
      maxPoolSize: 10,
      minPoolSize: 2,
      
      // Timeout settings
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      
      // Retry settings
      retryWrites: true,
      w: 'majority',
    };

    // Connect to MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`.green.bold);
    console.log(`   Database: ${conn.connection.name}`.green);
    console.log(`   Port: ${conn.connection.port}`.green);

    // Connection event listeners
    mongoose.connection.on('connected', () => {
      console.log('📗 MongoDB connection established'.green);
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:'.red, err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('📴 MongoDB disconnected'.yellow);
    });

    // Reconnection logic
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected'.green);
    });

    // Handle process termination
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('👋 MongoDB connection closed due to app termination'.yellow);
      process.exit(0);
    });

    return conn;

  } catch (error) {
    console.error('❌ MongoDB Connection Error:'.red.bold);
    console.error('   Message:', error.message);
    
    if (error.message.includes('MONGODB_URI')) {
      console.error('\n💡 Solution:'.yellow);
      console.error('   1. Check if MONGODB_URI is set in .env file');
      console.error('   2. Format: mongodb+srv://username:password@cluster.mongodb.net/dbname');
      console.error('   3. Verify credentials are correct\n');
    } else if (error.message.includes('authentication')) {
      console.error('\n💡 Solution:'.yellow);
      console.error('   1. Verify MongoDB username and password');
      console.error('   2. Check if database user has correct permissions');
      console.error('   3. Ensure IP whitelist includes your server IP\n');
    } else if (error.message.includes('network') || error.message.includes('ENOTFOUND')) {
      console.error('\n💡 Solution:'.yellow);
      console.error('   1. Check internet connectivity');
      console.error('   2. Verify MongoDB cluster is running');
      console.error('   3. Check firewall settings\n');
    }

    // Exit process with failure code
    process.exit(1);
  }
};

/**
 * Get database connection status
 * @returns {Object}
 */
const getDBStatus = () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return {
    status: states[state] || 'unknown',
    host: mongoose.connection.host || 'N/A',
    name: mongoose.connection.name || 'N/A',
    port: mongoose.connection.port || 'N/A',
    models: Object.keys(mongoose.connection.models),
  };
};

/**
 * Close database connection
 * @returns {Promise<void>}
 */
const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('👋 MongoDB connection closed successfully'.green);
  } catch (error) {
    console.error('❌ Error closing MongoDB connection:'.red, error.message);
    throw error;
  }
};

/**
 * Test database connection
 * @returns {Promise<boolean>}
 */
const testDBConnection = async () => {
  try {
    const state = mongoose.connection.readyState;
    
    if (state !== 1) {
      console.log('❌ MongoDB not connected'.red);
      return false;
    }

    // Test database operations
    await mongoose.connection.db.admin().ping();
    console.log('✅ MongoDB connection test successful'.green);
    
    // Get database stats
    const stats = await mongoose.connection.db.stats();
    console.log('   Collections:', stats.collections);
    console.log('   Data Size:', `${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
    console.log('   Storage Size:', `${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);
    console.log('   Indexes:', stats.indexes);
    
    return true;
  } catch (error) {
    console.error('❌ Database connection test failed:'.red, error.message);
    return false;
  }
};

module.exports = connectDB;
module.exports.getDBStatus = getDBStatus;
module.exports.closeDB = closeDB;
module.exports.testDBConnection = testDBConnection;
