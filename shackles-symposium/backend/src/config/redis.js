const Redis = require('ioredis');
const colors = require('colors');

let redisClient = null;
let isConnected = false;

/**
 * Docker Redis Configuration
 * Optimized for Docker container deployment (100% FREE)
 * Perfect for AWS Free Tier - uses ~40MB RAM, handles 500+ concurrent users
 * Optional: Redis is not required for basic functionality
 */

// Check if Redis is configured
if (!process.env.REDIS_HOST) {
  console.warn('⚠️  REDIS_HOST not configured - Redis features disabled'.yellow);
  
  // Export mock functions when Redis is not configured
  module.exports = {
    connectRedis: async () => {
      console.log('⚠️  Redis not configured - skipping connection'.yellow);
    },
    getRedisClient: () => null,
    isRedisConnected: () => false,
    disconnectRedis: async () => {},
    clearCache: async () => {},
    getCachedData: async () => null,
    setCachedData: async () => {},
    deleteCachedData: async () => {}
  };
  return;
}

const redisConfig = {
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  enableOfflineQueue: true,
  lazyConnect: false,
  connectTimeout: 10000,
  // Connection name for debugging
  connectionName: 'shackles-symposium-docker-redis',
};

// Only enable TLS if explicitly set to true (not needed for Docker Redis)
if (process.env.REDIS_TLS === 'true') {
  redisConfig.tls = {
    rejectUnauthorized: false,
  };
  console.log('🔒 Redis TLS encryption enabled'.cyan);
} else {
  console.log('🐳 Docker Redis connection (no TLS)'.cyan);
}

/**
 * Connect to Redis
 * @returns {Promise<void>}
 */
const connectRedis = async () => {
  try {
    // Create Redis client
    redisClient = new Redis(redisConfig);

    // Event: Connected
    redisClient.on('connect', () => {
      console.log('📡 Connecting to Redis...'.cyan);
    });

    // Event: Ready (connection established and ready to use)
    redisClient.on('ready', () => {
      isConnected = true;
      console.log(`✅ Docker Redis Connected: ${redisConfig.host}:${redisConfig.port}`.green.bold);
    });

    // Event: Error
    redisClient.on('error', (err) => {
      isConnected = false;
      console.error('❌ Redis Connection Error:'.red, err.message);
    });

    // Event: Reconnecting
    redisClient.on('reconnecting', () => {
      console.log('🔄 Redis Reconnecting...'.yellow);
    });

    // Event: Close
    redisClient.on('close', () => {
      isConnected = false;
      console.log('📴 Redis Connection Closed'.yellow);
    });

    // Event: End
    redisClient.on('end', () => {
      isConnected = false;
      console.log('🔌 Redis Connection Ended'.yellow);
    });

    // Wait for connection to be ready
    await redisClient.ping();
    console.log('🏓 Redis PING successful'.green);

    return redisClient;
  } catch (error) {
    console.error('❌ Redis Connection Failed:'.red.bold, error.message);
    console.warn('⚠️  Application will continue without Redis cache'.yellow);
    redisClient = null;
    isConnected = false;
    throw error;
  }
};

/**
 * Get Redis client instance
 * @returns {Redis|null}
 */
const getRedisClient = () => {
  return redisClient;
};

/**
 * Check if Redis is connected
 * @returns {boolean}
 */
const isRedisConnected = () => {
  return isConnected && redisClient !== null;
};

/**
 * Disconnect from Redis
 * @returns {Promise<void>}
 */
const disconnectRedis = async () => {
  try {
    if (redisClient) {
      await redisClient.quit();
      redisClient = null;
      isConnected = false;
      console.log('👋 Redis Disconnected Successfully'.green);
    }
  } catch (error) {
    console.error('❌ Error disconnecting from Redis:'.red, error.message);
    // Force disconnect
    if (redisClient) {
      redisClient.disconnect();
      redisClient = null;
      isConnected = false;
    }
  }
};

/**
 * Get Redis connection status and info
 * @returns {Object}
 */
const getRedisInfo = () => {
  return {
    connected: isConnected,
    host: redisConfig.host,
    port: redisConfig.port,
    tls: process.env.REDIS_TLS === 'true',
    type: 'Docker Redis',
  };
};

/**
 * Test Redis connection
 * @returns {Promise<boolean>}
 */
const testRedisConnection = async () => {
  try {
    if (!redisClient) {
      console.log('❌ Redis client not initialized'.red);
      return false;
    }

    const pong = await redisClient.ping();
    if (pong === 'PONG') {
      console.log('✅ Redis connection test successful'.green);
      
      // Test SET and GET
      const testKey = 'test:connection';
      const testValue = { timestamp: Date.now(), message: 'Connection test' };
      
      await redisClient.set(testKey, JSON.stringify(testValue), 'EX', 60);
      const retrieved = await redisClient.get(testKey);
      const parsed = JSON.parse(retrieved);
      
      console.log('✅ Redis SET/GET test successful'.green);
      console.log('   Stored:', testValue);
      console.log('   Retrieved:', parsed);
      
      // Clean up test key
      await redisClient.del(testKey);
      console.log('✅ Redis cleanup successful'.green);
      
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('❌ Redis connection test failed:'.red, error.message);
    return false;
  }
};

/**
 * Get Redis statistics
 * @returns {Promise<Object>}
 */
const getRedisStats = async () => {
  try {
    if (!redisClient || !isConnected) {
      return { connected: false };
    }

    const info = await redisClient.info();
    const dbSize = await redisClient.dbsize();
    
    return {
      connected: true,
      dbSize,
      info: parseRedisInfo(info),
    };
  } catch (error) {
    console.error('Error getting Redis stats:', error.message);
    return { connected: false, error: error.message };
  }
};

/**
 * Parse Redis INFO command output
 * @param {string} infoString - Raw INFO output
 * @returns {Object}
 */
const parseRedisInfo = (infoString) => {
  const lines = infoString.split('\r\n');
  const info = {};
  
  let section = 'general';
  
  for (const line of lines) {
    if (line.startsWith('#')) {
      section = line.substring(2).toLowerCase().replace(/ /g, '_');
      info[section] = {};
      continue;
    }
    
    if (line.includes(':')) {
      const [key, value] = line.split(':');
      if (section && info[section]) {
        info[section][key] = value;
      }
    }
  }
  
  return info;
};

/**
 * Flush all Redis data (use with caution!)
 * @returns {Promise<boolean>}
 */
const flushRedis = async () => {
  try {
    if (!redisClient || !isConnected) {
      console.log('❌ Redis not connected'.red);
      return false;
    }

    await redisClient.flushdb();
    console.log('🗑️  Redis database flushed'.yellow);
    return true;
  } catch (error) {
    console.error('❌ Error flushing Redis:'.red, error.message);
    return false;
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⚠️  SIGINT received, closing Redis connection...'.yellow);
  await disconnectRedis();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n⚠️  SIGTERM received, closing Redis connection...'.yellow);
  await disconnectRedis();
  process.exit(0);
});

module.exports = {
  connectRedis,
  getRedisClient,
  isRedisConnected,
  disconnectRedis,
  getRedisInfo,
  testRedisConnection,
  getRedisStats,
  flushRedis,
};
