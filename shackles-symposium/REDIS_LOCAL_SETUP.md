# 🚀 Local Redis Setup for Windows - SHACKLES Project

Since AWS ElastiCache requires VPC configuration and is timing out, we'll set up **local Redis** for development and testing.

---

## 📥 **Option 1: Manual Download (Easiest - No Admin Required)**

### Step 1: Download Redis for Windows
1. Visit: https://github.com/tporadowski/redis/releases
2. Download the latest **Redis-x64-X.X.XXX.zip** file
3. Extract to `C:\Redis` (or any location)

### Step 2: Start Redis Server
Open PowerShell in the Redis directory and run:
```powershell
cd C:\Redis
.\redis-server.exe
```

You should see:
```
                _._
           _.-``__ ''-._
      _.-``    `.  `_.  ''-._           Redis 5.0.14.1 (00000000/0) 64 bit
  .-`` .-```.  ```\/    _.,_ ''-._
 (    '      ,       .-`  | `,    )     Running in standalone mode
 |`-._`-...-` __...-.``-._|'` _.-'|     Port: 6379
 |    `-._   `._    /     _.-'    |     PID: 12345
  `-._    `-._  `-./  _.-'    _.-'
 |`-._`-._    `-.__.-'    _.-'_.-'|
 |    `-._`-._        _.-'_.-'    |           http://redis.io
  `-._    `-._`-.__.-'_.-'    _.-'
 |`-._`-._    `-.__.-'    _.-'_.-'|
 |    `-._`-._        _.-'_.-'    |
  `-._    `-._`-.__.-'_.-'    _.-'
      `-._    `-.__.-'    _.-'
          `-._        _.-'
              `-.__.-'
```

### Step 3: Test Redis Connection
Open a NEW PowerShell window and run:
```powershell
cd C:\Redis
.\redis-cli.exe
```

In the Redis CLI, test:
```redis
ping
# Should return: PONG

set test "Hello Redis!"
get test
# Should return: "Hello Redis!"
```

### Step 4: Update .env File
Edit `backend/.env` and **comment out AWS ElastiCache** settings:
```properties
# ==========================================
# REDIS CACHING (OPTIONAL)
# ==========================================
# For session storage and caching (improves performance)

# LOCAL DEVELOPMENT (USE THIS):
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
# REDIS_TLS=false  # Don't set TLS for local Redis (or set to false)

# AWS ELASTICACHE (PRODUCTION) - COMMENTED FOR LOCAL TESTING:
# REDIS_HOST=shackles-redis-cache-zeknvo.serverless.aps1.cache.amazonaws.com
# REDIS_PORT=6379
# REDIS_PASSWORD=
# REDIS_TLS=true
```

### Step 5: Restart Backend
```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium\backend"
npm run dev
```

You should now see:
```
✅ Redis Client: Connected successfully
✅ Session: Enabled with Redis
✅ Cache: Ready for use
```

---

## 🐳 **Option 2: Using Docker (If You Have Docker Installed)**

### Step 1: Install Docker Desktop
Download from: https://www.docker.com/products/docker-desktop/

### Step 2: Run Redis Container
```powershell
docker run --name redis-local -p 6379:6379 -d redis:latest
```

### Step 3: Test Connection
```powershell
docker exec -it redis-local redis-cli ping
# Should return: PONG
```

### Step 4: Update .env
Same as Option 1 (use localhost configuration)

### Step 5: Stop/Start Redis
```powershell
# Stop
docker stop redis-local

# Start
docker start redis-local

# Remove (if needed)
docker rm redis-local
```

---

## 🪟 **Option 3: Windows Subsystem for Linux (WSL)**

If you have WSL installed:

```bash
# In WSL terminal
sudo apt update
sudo apt install redis-server -y

# Start Redis
sudo service redis-server start

# Test
redis-cli ping
```

Then use `localhost:6379` in your .env file.

---

## 🧪 **Testing Your Redis Setup**

### 1. Check Redis Server is Running
```powershell
# Try connecting with redis-cli
redis-cli ping
# Should return: PONG
```

### 2. Check Backend Connection
Start your backend and look for:
```
✅ Redis Client: Connected successfully
```

### 3. Test Caching
```bash
# Login to get a token
POST http://localhost:5000/api/v1/auth/login

# Access a cached endpoint
GET http://localhost:5000/api/v1/events
# First request: Will fetch from MongoDB
# Second request: Will fetch from Redis cache (faster)
```

---

## 🔧 **Troubleshooting**

### Redis Server Won't Start
```powershell
# Check if port 6379 is already in use
netstat -ano | findstr :6379

# Kill the process if needed
taskkill /PID <process_id> /F
```

### Backend Still Timing Out
1. Verify Redis server is running: `redis-cli ping`
2. Check .env has correct settings (localhost, not AWS endpoint)
3. Remove REDIS_TLS line or set it to false for local Redis
4. Restart backend: `npm run dev`

### Connection Refused Error
- Make sure Redis server is running in a separate terminal
- Check firewall isn't blocking port 6379
- Verify REDIS_HOST=localhost (not 127.0.0.1 if that doesn't work, try the other)

---

## 📊 **Redis Commands for Testing**

```redis
# View all keys
KEYS *

# Get session data
GET session:user_id_here

# View cached data
GET cache:events
GET cache:workshops

# Clear all cache
FLUSHDB

# Monitor Redis activity in real-time
MONITOR
```

---

## 🚀 **Running Redis as a Service (Optional)**

If you want Redis to start automatically with Windows:

### Using NSSM (Non-Sucking Service Manager)
1. Download NSSM: https://nssm.cc/download
2. Extract and run:
```powershell
cd path\to\nssm\win64
.\nssm.exe install Redis "C:\Redis\redis-server.exe"
.\nssm.exe start Redis
```

---

## 🎯 **Next Steps After Setup**

1. ✅ Start Redis server
2. ✅ Update .env to use localhost
3. ✅ Restart backend
4. ✅ Test login (creates session in Redis)
5. ✅ Test cached endpoints (events/workshops)
6. ✅ Monitor Redis with `redis-cli MONITOR`

---

## 🔄 **Switching Between Local and AWS Redis**

When you want to use AWS ElastiCache again (after VPC issues are fixed):

```properties
# LOCAL TESTING:
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
# REDIS_TLS=false

# AWS PRODUCTION:
# REDIS_HOST=shackles-redis-cache-zeknvo.serverless.aps1.cache.amazonaws.com
# REDIS_PORT=6379
# REDIS_PASSWORD=
# REDIS_TLS=true
```

Just comment/uncomment the appropriate section and restart backend.

---

## 📚 **Useful Links**

- Redis for Windows: https://github.com/tporadowski/redis/releases
- Redis Documentation: https://redis.io/docs/
- Docker Redis: https://hub.docker.com/_/redis
- Redis Desktop Manager (GUI): https://github.com/RedisInsight/RedisInsight

---

**Now you can develop and test Redis features locally without AWS!** 🎉
