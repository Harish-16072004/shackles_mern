const { getRedisClient } = require('../config/redis');

/**
 * Cache Middleware for API Response Caching
 * Implements Redis caching for high-traffic read-heavy endpoints
 */

/**
 * Generic cache middleware
 * @param {number} ttl - Time to live in seconds (default: 300 = 5 minutes)
 * @param {function} keyGenerator - Custom function to generate cache key
 */
const cacheMiddleware = (ttl = 300, keyGenerator = null) => {
  return async (req, res, next) => {
    try {
      const redis = getRedisClient();
      
      // Skip caching if Redis is not available
      if (!redis) {
        return next();
      }

      // Generate cache key
      const cacheKey = keyGenerator 
        ? keyGenerator(req) 
        : `cache:${req.originalUrl || req.url}`;

      // Try to get cached response
      const cachedData = await redis.get(cacheKey);
      
      if (cachedData) {
        // Cache hit - return cached response
        const data = JSON.parse(cachedData);
        
        // Add cache hit header
        res.set('X-Cache', 'HIT');
        res.set('X-Cache-Key', cacheKey);
        
        // Track cache hit (for monitoring)
        await redis.incr('cache:stats:hits').catch(() => {});
        
        console.log(`🎯 Cache HIT: ${cacheKey}`.green);
        return res.status(200).json(data);
      }

      // Cache miss - continue to controller
      console.log(`❌ Cache MISS: ${cacheKey}`.yellow);
      await redis.incr('cache:stats:misses').catch(() => {});
      
      // Store original res.json function
      const originalJson = res.json.bind(res);
      
      // Override res.json to cache the response
      res.json = function(data) {
        // Only cache successful responses
        if (res.statusCode === 200) {
          // Cache the response asynchronously (don't wait)
          redis.setex(cacheKey, ttl, JSON.stringify(data))
            .then(() => {
              console.log(`💾 Cached: ${cacheKey} (TTL: ${ttl}s)`.cyan);
            })
            .catch((err) => {
              console.error(`❌ Cache SET error:`, err.message);
            });
        }
        
        // Add cache miss header
        res.set('X-Cache', 'MISS');
        res.set('X-Cache-Key', cacheKey);
        
        // Call original res.json
        return originalJson(data);
      };
      
      next();
    } catch (error) {
      console.error('❌ Cache middleware error:', error.message);
      // On error, just continue without caching
      next();
    }
  };
};

/**
 * Cache invalidation middleware
 * Deletes cache keys matching the given pattern after successful write operations
 * @param {string} pattern - Cache key pattern to delete (e.g., 'cache:events:*')
 */
const invalidateCache = (pattern) => {
  return async (req, res, next) => {
    try {
      const redis = getRedisClient();
      
      if (!redis) {
        return next();
      }

      // Store original res.json
      const originalJson = res.json.bind(res);
      
      // Override res.json to invalidate cache after successful response
      res.json = function(data) {
        // Only invalidate on successful write operations (2xx status codes)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          // Invalidate cache asynchronously
          redis.keys(pattern)
            .then(async (keys) => {
              if (keys && keys.length > 0) {
                await redis.del(...keys);
                console.log(`🗑️  Invalidated ${keys.length} cache keys: ${pattern}`.magenta);
              }
            })
            .catch((err) => {
              console.error(`❌ Cache invalidation error:`, err.message);
            });
        }
        
        return originalJson(data);
      };
      
      next();
    } catch (error) {
      console.error('❌ Cache invalidation middleware error:', error.message);
      next();
    }
  };
};

/**
 * Events cache middleware - 5 minutes TTL
 */
const cacheEvents = cacheMiddleware(300, (req) => {
  const category = req.params.category || 'all';
  const query = req.query ? JSON.stringify(req.query) : '';
  return `cache:events:${category}:${query}`;
});

/**
 * Workshops cache middleware - 5 minutes TTL
 */
const cacheWorkshops = cacheMiddleware(300, (req) => {
  const query = req.query ? JSON.stringify(req.query) : '';
  return `cache:workshops:${query}`;
});

/**
 * Dashboard stats cache middleware - 2 minutes TTL
 * Stats change frequently so shorter TTL
 */
const cacheDashboardStats = cacheMiddleware(120, () => {
  return 'cache:admin:dashboard:stats';
});

/**
 * Analytics cache middleware - 5 minutes TTL
 */
const cacheAnalytics = cacheMiddleware(300, () => {
  return 'cache:admin:analytics';
});

/**
 * Payment stats cache middleware - 2 minutes TTL
 */
const cachePaymentStats = cacheMiddleware(120, () => {
  return 'cache:admin:payment:stats';
});

/**
 * Event stats cache middleware - 3 minutes TTL
 */
const cacheEventStats = cacheMiddleware(180, () => {
  return 'cache:admin:event:stats';
});

/**
 * Kit stats cache middleware - 3 minutes TTL
 */
const cacheKitStats = cacheMiddleware(180, () => {
  return 'cache:admin:kit:stats';
});

/**
 * User list cache middleware - 2 minutes TTL
 * User data changes frequently
 */
const cacheUserList = cacheMiddleware(120, (req) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const search = req.query.search || '';
  return `cache:admin:users:page${page}:limit${limit}:search${search}`;
});

/**
 * Get cache statistics
 * Middleware to expose cache hit/miss rates
 */
const getCacheStats = async (req, res, next) => {
  try {
    const redis = getRedisClient();
    
    if (!redis) {
      return res.status(200).json({
        success: false,
        message: 'Redis not available',
        data: null
      });
    }

    const hits = await redis.get('cache:stats:hits') || 0;
    const misses = await redis.get('cache:stats:misses') || 0;
    const total = parseInt(hits) + parseInt(misses);
    const hitRate = total > 0 ? ((parseInt(hits) / total) * 100).toFixed(2) : 0;

    const keys = await redis.keys('cache:*');
    const cacheSize = keys.length;

    res.status(200).json({
      success: true,
      data: {
        hits: parseInt(hits),
        misses: parseInt(misses),
        total,
        hitRate: `${hitRate}%`,
        cachedKeys: cacheSize,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('❌ Get cache stats error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to get cache statistics',
      error: error.message
    });
  }
};

/**
 * Clear all cache
 * Admin endpoint to flush entire cache
 */
const clearAllCache = async (req, res, next) => {
  try {
    const redis = getRedisClient();
    
    if (!redis) {
      return res.status(200).json({
        success: false,
        message: 'Redis not available'
      });
    }

    const keys = await redis.keys('cache:*');
    
    if (keys.length > 0) {
      await redis.del(...keys);
      console.log(`🗑️  Cleared ${keys.length} cache keys`.magenta);
    }

    res.status(200).json({
      success: true,
      message: `Cleared ${keys.length} cache keys`,
      data: {
        clearedKeys: keys.length
      }
    });
  } catch (error) {
    console.error('❌ Clear cache error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cache',
      error: error.message
    });
  }
};

module.exports = {
  cacheMiddleware,
  invalidateCache,
  cacheEvents,
  cacheWorkshops,
  cacheDashboardStats,
  cacheAnalytics,
  cachePaymentStats,
  cacheEventStats,
  cacheKitStats,
  cacheUserList,
  getCacheStats,
  clearAllCache
};
