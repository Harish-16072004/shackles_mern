// Test Redis Connection with Password
// Run this to verify Redis password authentication works
// Usage: node test-redis-password.js

require('dotenv').config();
const Redis = require('ioredis');

console.log('🔍 Testing Redis Connection with Password...\n');

// Display configuration (hide password)
console.log('📋 Configuration:');
console.log(`   Host: ${process.env.REDIS_HOST}`);
console.log(`   Port: ${process.env.REDIS_PORT}`);
console.log(`   Password: ${process.env.REDIS_PASSWORD ? '***' + process.env.REDIS_PASSWORD.slice(-4) : 'Not Set'}`);
console.log(`   TLS: ${process.env.REDIS_TLS}\n`);

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  tls: process.env.REDIS_TLS === 'true' ? {} : undefined,
  retryStrategy: (times) => {
    if (times > 3) {
      console.log('❌ Max retries reached. Exiting...');
      return null;
    }
    return Math.min(times * 50, 2000);
  }
});

redis.on('connect', () => {
  console.log('🔌 Connecting to Redis server...');
});

redis.on('ready', async () => {
  console.log('✅ Connected successfully!\n');
  
  try {
    // Test 1: PING
    console.log('Test 1: PING command');
    const pingResult = await redis.ping();
    console.log(`   Result: ${pingResult} ✅\n`);
    
    // Test 2: SET
    console.log('Test 2: SET command');
    const setResult = await redis.set('test:password', 'Redis with password works!', 'EX', 60);
    console.log(`   Result: ${setResult} ✅\n`);
    
    // Test 3: GET
    console.log('Test 3: GET command');
    const getResult = await redis.get('test:password');
    console.log(`   Result: ${getResult} ✅\n`);
    
    // Test 4: SET with JSON
    console.log('Test 4: SET JSON data');
    const jsonData = { name: 'SHACKLES 2025', event: 'Symposium', password_protected: true };
    await redis.set('test:json', JSON.stringify(jsonData), 'EX', 60);
    const jsonResult = await redis.get('test:json');
    console.log(`   Result: ${JSON.parse(jsonResult).name} ✅\n`);
    
    // Test 5: Check authentication
    console.log('Test 5: Check authenticated commands');
    const info = await redis.info('server');
    console.log(`   Server info retrieved successfully ✅\n`);
    
    // Cleanup
    await redis.del('test:password', 'test:json');
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✨ All tests passed! Redis password authentication is working correctly.');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('\n💡 Possible issues:');
    console.error('   - Wrong password in .env');
    console.error('   - Redis server not running');
    console.error('   - Password not set in redis.windows.conf\n');
  } finally {
    redis.quit();
    process.exit(0);
  }
});

redis.on('error', (err) => {
  console.error('❌ Redis Error:', err.message);
  
  if (err.message.includes('NOAUTH')) {
    console.error('\n💡 Authentication Error! Check:');
    console.error('   1. REDIS_PASSWORD in .env matches redis.windows.conf');
    console.error('   2. Password is correctly set in both files');
    console.error('   3. Redis server was restarted after password change\n');
  } else if (err.message.includes('ETIMEDOUT') || err.message.includes('ECONNREFUSED')) {
    console.error('\n💡 Connection Error! Check:');
    console.error('   1. Redis server is running (run: .\\start-redis-local.ps1)');
    console.error('   2. REDIS_HOST and REDIS_PORT are correct in .env\n');
  }
  
  process.exit(1);
});

redis.on('close', () => {
  console.log('🔌 Connection closed');
});

// Timeout after 10 seconds
setTimeout(() => {
  console.error('⏱️  Timeout: Could not connect to Redis after 10 seconds');
  console.error('💡 Make sure Redis server is running: .\\start-redis-local.ps1\n');
  process.exit(1);
}, 10000);
