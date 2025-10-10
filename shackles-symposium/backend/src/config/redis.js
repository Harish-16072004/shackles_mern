const Redis = require('ioredis');

/**
 * Redis Client Configuration
 * Handles connection to Redis for caching and session management
 * Supports both local Redis and AWS ElastiCache
 */

let redisClient = null;

const createRedisClient = () => {
  try {
    const client = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: false,
      connectTimeout: 10000,
      // AWS ElastiCache specific settings
      tls: process.env.REDIS_TLS === 'true' ? {} : undefined,
      showFriendlyErrorStack: process.env.NODE_ENV === 'development'
    });

    // Event Listeners
    client.on('connect', () => {
      console.log('✅ Redis Client: Connecting...'.cyan);
    });

    client.on('ready', () => {
      console.log('✅ Redis Client: Ready for commands'.green);
    });

    client.on('error', (err) => {
      console.error('❌ Redis Client Error:'.red, err.message);
    });

    client.on('close', () => {
      console.log('⚠️  Redis Client: Connection closed'.yellow);
    });

    client.on('reconnecting', () => {
      console.log('🔄 Redis Client: Reconnecting...'.yellow);
    });

    return client;
  } catch (error) {
    console.error('❌ Failed to create Redis client:', error.message);
    return null;
  }
};

const connectRedis = async () => {
  try {
    redisClient = createRedisClient();
    return redisClient;
  } catch (error) {
    console.error('❌ Redis connection error:', error.message);
    return null;
  }
};

// Cache helper functions
const cache = {
  get: async (key) => {
    if (!redisClient) return null;
    try {
      const data = await getAsync(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Cache get error:', error.message);
      return null;
    }
  },

  set: async (key, value, expiresIn = 3600) => {
    if (!redisClient) return false;
    try {
      await setAsync(key, JSON.stringify(value), 'EX', expiresIn);
      return true;
    } catch (error) {
      console.error('Cache set error:', error.message);
      return false;
    }
  },

  del: async (key) => {
    if (!redisClient) return false;
    try {
      await delAsync(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error.message);
      return false;
    }
  },

  clear: async (pattern = '*') => {
    if (!redisClient) return false;
    try {
      const keys = await keysAsync(pattern);
      if (keys.length > 0) {
        await delAsync(...keys);
      }
      return true;
    } catch (error) {
      console.error('Cache clear error:', error.message);
      return false;
    }
  }
};

/**
 * Get Redis Client Instance (Singleton)
 */
const getRedisClient = () => {
  if (!redisClient) {
    redisClient = createRedisClient();
  }
  return redisClient;
};

/**
 * Close Redis Connection
 */
const closeRedisConnection = async () => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    console.log('✅ Redis connection closed'.cyan);
  }
};

/**
 * Check if Redis is available
 */
const isRedisAvailable = async () => {
  try {
    const client = getRedisClient();
    if (!client) return false;
    
    await client.ping();
    return true;
  } catch (error) {
    console.error('Redis availability check failed:', error.message);
    return false;
  }
};

module.exports = {
  connectRedis,
  getRedisClient,
  closeRedisConnection,
  isRedisAvailable,
  redisClient: () => redisClient
};
