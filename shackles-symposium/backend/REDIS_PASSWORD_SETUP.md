# Redis Password Setup Guide for SHACKLES 2025

## 🔐 Setting Up Redis with Password Authentication

This guide covers how to set up Redis with password protection for both local development and production (AWS ElastiCache).

---

## 📋 Quick Start (Local Redis with Password)

### Step 1: Start Redis Server

Open PowerShell in the backend folder and run:

```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium\backend"
.\start-redis-local.ps1
```

This script will:
- ✅ Download Redis 5.0.14.1 for Windows
- ✅ Extract it to `redis-local` folder
- ✅ Configure it with password: `shackles_redis_2025`
- ✅ Start the Redis server on `localhost:6379`

### Step 2: Verify Connection

Keep the Redis server running in one terminal, open a new terminal, and start your backend:

```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium\backend"
npm run dev
```

You should see:
```
✅ Redis Client: Connected successfully
```

---

## 🔑 Current Configuration

### Local Development (.env)
```properties
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=shackles_redis_2025
REDIS_TLS=false
```

### Production AWS ElastiCache (.env)
```properties
# Uncomment these lines to use AWS ElastiCache
#REDIS_HOST=shackles-redis-cache-zeknvo.serverless.aps1.cache.amazonaws.com
#REDIS_PORT=6379
#REDIS_PASSWORD=your_aws_elasticache_password
#REDIS_TLS=true
```

---

## 🛠️ How to Change Redis Password

### For Local Redis:

1. **Edit `redis.windows.conf`**:
   ```conf
   requirepass your_new_password_here
   ```

2. **Update `.env`**:
   ```properties
   REDIS_PASSWORD=your_new_password_here
   ```

3. **Restart Redis server**:
   - Press `Ctrl+C` in Redis terminal
   - Run `.\start-redis-local.ps1` again

### For AWS ElastiCache:

AWS ElastiCache Serverless **does not support password authentication** by default. It uses:
- **VPC Security Groups** (network-level security)
- **IAM Authentication** (optional, for enhanced security)
- **TLS/SSL Encryption** (mandatory for Serverless)

To add password to AWS ElastiCache:
1. Go to AWS ElastiCache Console
2. Modify your cache
3. Enable "AUTH token" (Redis password)
4. Set your password
5. Update `.env` with the password

---

## 🧪 Testing Redis Connection

### Option 1: Using redis-cli (Command Line)

```powershell
cd redis-local
.\redis-cli.exe -h localhost -p 6379 -a shackles_redis_2025
```

Then test with:
```redis
PING
# Should return: PONG

SET test "Hello Redis"
GET test
# Should return: "Hello Redis"
```

### Option 2: Using Your Backend API

Start your backend and check the logs:
```powershell
npm run dev
```

Look for:
```
✅ Redis Client: Connected successfully
```

### Option 3: Test with Node.js Script

Create a test file:

```javascript
// test-redis.js
const Redis = require('ioredis');

const redis = new Redis({
  host: 'localhost',
  port: 6379,
  password: 'shackles_redis_2025'
});

redis.on('connect', () => {
  console.log('✅ Connected to Redis!');
  
  redis.set('test', 'Hello from Node.js!', (err, result) => {
    if (err) {
      console.error('❌ Error setting key:', err);
      return;
    }
    console.log('✅ Set key successfully:', result);
    
    redis.get('test', (err, result) => {
      if (err) {
        console.error('❌ Error getting key:', err);
        return;
      }
      console.log('✅ Get key result:', result);
      redis.quit();
    });
  });
});

redis.on('error', (err) => {
  console.error('❌ Redis Error:', err);
});
```

Run it:
```powershell
node test-redis.js
```

---

## 🔒 Security Best Practices

### 1. **Strong Password**
Use a complex password in production:
```properties
REDIS_PASSWORD=MyC0mpl3x!P@ssw0rd#2025$Redis
```

### 2. **Bind to Localhost Only** (Local Development)
In `redis.windows.conf`:
```conf
bind 127.0.0.1
```
This prevents external access.

### 3. **Disable Dangerous Commands**
In `redis.windows.conf`:
```conf
rename-command FLUSHDB ""
rename-command FLUSHALL ""
rename-command CONFIG "CONFIG_SECRET_NAME"
```

### 4. **Use TLS/SSL in Production**
For AWS ElastiCache:
```properties
REDIS_TLS=true
```

### 5. **Never Commit Passwords**
Add to `.gitignore`:
```
.env
redis.windows.conf
```

---

## 🚨 Troubleshooting

### Problem: "NOAUTH Authentication required"

**Solution**: You forgot to set the password in your connection.

Update `backend/src/config/redis.js`:
```javascript
const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD, // ← Make sure this is set
  tls: process.env.REDIS_TLS === 'true' ? {} : undefined
});
```

### Problem: "Connection timeout"

**Solution**: Redis server is not running.

Start the server:
```powershell
.\start-redis-local.ps1
```

### Problem: "Wrong password"

**Solution**: Password mismatch between Redis server and client.

1. Check `redis.windows.conf`:
   ```conf
   requirepass shackles_redis_2025
   ```

2. Check `.env`:
   ```properties
   REDIS_PASSWORD=shackles_redis_2025
   ```

3. Restart both Redis server and backend.

---

## 📊 Password Configuration Summary

| Environment | Host | Port | Password | TLS |
|------------|------|------|----------|-----|
| **Local Dev** | localhost | 6379 | `shackles_redis_2025` | No |
| **AWS ElastiCache** | shackles-redis-cache-...amazonaws.com | 6379 | (Optional AUTH token) | Yes (Required) |

---

## ⚡ Quick Commands

```powershell
# Start Redis Server
.\start-redis-local.ps1

# Connect with redis-cli
cd redis-local
.\redis-cli.exe -h localhost -p 6379 -a shackles_redis_2025

# Test connection
redis-cli PING  # Without password (will fail)
redis-cli -a shackles_redis_2025 PING  # With password (will work)

# Start backend
npm run dev

# Stop Redis
# Press Ctrl+C in the Redis terminal
```

---

## 📚 Additional Resources

- **Redis Security Documentation**: https://redis.io/docs/management/security/
- **ioredis Password Auth**: https://github.com/redis/ioredis#connect-to-redis
- **AWS ElastiCache AUTH**: https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/auth.html

---

## ✅ Success Checklist

- [ ] Redis server running on localhost:6379
- [ ] Password set in `redis.windows.conf`
- [ ] Password set in `.env`
- [ ] Backend connects successfully (see "✅ Redis Client: Connected" in logs)
- [ ] Can execute Redis commands through backend
- [ ] Sessions are being stored in Redis
- [ ] Caching is working for API routes

---

**Note**: For production deployment, consider using AWS ElastiCache with VPC security groups and IAM authentication for enhanced security instead of just password-based authentication.
