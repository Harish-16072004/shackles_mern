# 🔐 Redis Password Setup - Complete Summary

## ✅ What We've Done

### 1. **Created Redis Configuration File** (`redis.windows.conf`)
   - Set password: `shackles_redis_2025`
   - Configured for localhost binding (security)
   - Set memory limits and persistence options
   - Disabled dangerous commands

### 2. **Updated Environment Variables** (`.env`)
   ```properties
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=shackles_redis_2025
   REDIS_TLS=false
   ```

### 3. **Created Automation Script** (`start-redis-local.ps1`)
   - Downloads Redis 5.0.14.1 for Windows
   - Extracts to `redis-local` folder
   - Applies configuration with password
   - Starts Redis server

### 4. **Created Test Script** (`test-redis-password.js`)
   - Validates password authentication
   - Tests basic Redis operations
   - Provides helpful error messages

### 5. **Created Documentation** (`REDIS_PASSWORD_SETUP.md`)
   - Complete guide for password setup
   - Troubleshooting section
   - Security best practices

---

## 🚀 How to Use (Step-by-Step)

### Step 1: Start Redis Server (Terminal 1)

```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium\backend"
.\start-redis-local.ps1
```

**Expected Output:**
```
=================================================
  REDIS LOCAL SETUP FOR SHACKLES 2025
=================================================

[1/5] Creating Redis folder...
[2/5] Downloading Redis 5.0.14.1...
[3/5] Extracting Redis...
[4/5] Setting up Redis configuration...
[5/5] Starting Redis server...

=================================================
  REDIS SERVER STARTING
=================================================
  Host: localhost
  Port: 6379
  Password: Check redis.windows.conf

  Press Ctrl+C to stop the server
=================================================

[PID] Ready to accept connections
```

**Keep this terminal open!** Redis must stay running.

---

### Step 2: Test Redis Connection (Terminal 2)

Open a **new terminal** and run:

```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium\backend"
node test-redis-password.js
```

**Expected Output:**
```
🔍 Testing Redis Connection with Password...

📋 Configuration:
   Host: localhost
   Port: 6379
   Password: ***2025
   TLS: false

🔌 Connecting to Redis server...
✅ Connected successfully!

Test 1: PING command
   Result: PONG ✅

Test 2: SET command
   Result: OK ✅

Test 3: GET command
   Result: Redis with password works! ✅

Test 4: SET JSON data
   Result: SHACKLES 2025 ✅

Test 5: Check authenticated commands
   Server info retrieved successfully ✅

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ All tests passed! Redis password authentication is working correctly.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

If you see this, **Redis password is working perfectly!** ✅

---

### Step 3: Start Your Backend (Terminal 3)

Open **another new terminal** and run:

```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium\backend"
npm run dev
```

**Expected Output:**
```
[nodemon] starting `node src/server.js`
✅ MongoDB Connected: ...
✅ Redis Client: Connecting...
✅ Redis Client: Ready for commands
🚀 Server running on port 5000 in development mode
```

---

## 🔑 Password Configuration Details

### Files Modified:

1. **`.env`** - Environment variables:
   ```properties
   REDIS_PASSWORD=shackles_redis_2025
   ```

2. **`redis.windows.conf`** - Redis server configuration:
   ```conf
   requirepass shackles_redis_2025
   ```

### Important Notes:

- ✅ Both files **MUST** have the same password
- ✅ Password is **case-sensitive**
- ✅ No quotes around the password in `.env`
- ✅ Restart Redis server after changing password

---

## 🔧 How to Change the Password

### Option 1: Change to Custom Password

1. **Edit `redis.windows.conf`** (line 8):
   ```conf
   requirepass your_new_secure_password
   ```

2. **Edit `.env`** (line 70):
   ```properties
   REDIS_PASSWORD=your_new_secure_password
   ```

3. **Restart Redis server**:
   - Press `Ctrl+C` in Redis terminal
   - Run `.\start-redis-local.ps1` again

4. **Restart backend**:
   ```powershell
   npm run dev
   ```

### Option 2: Generate Strong Password

Use PowerShell to generate a random password:

```powershell
# Generate a 32-character random password
-join ((65..90) + (97..122) + (48..57) + @(33,35,36,37,38,42) | Get-Random -Count 32 | % {[char]$_})
```

Example output: `Xy7#mK$9pQw2*Ln5vRt8%bFd3jGh6cZa`

Then update both files with this password.

---

## ❌ Troubleshooting Common Issues

### Issue 1: "NOAUTH Authentication required"

**Cause:** Password not set in connection or mismatch

**Solution:**
1. Check `.env` has `REDIS_PASSWORD=shackles_redis_2025`
2. Check `redis.windows.conf` has `requirepass shackles_redis_2025`
3. Restart Redis server and backend

---

### Issue 2: "WRONGPASS invalid username-password pair"

**Cause:** Password mismatch between server and client

**Solution:**
1. Open `redis.windows.conf` and check password
2. Open `.env` and check password
3. Make sure they **exactly match** (case-sensitive)
4. Restart Redis server
5. Restart backend

---

### Issue 3: "Connection timeout" or "ECONNREFUSED"

**Cause:** Redis server is not running

**Solution:**
```powershell
.\start-redis-local.ps1
```

Check if you see "Ready to accept connections" message.

---

### Issue 4: Redis starts but backend can't connect

**Cause:** Firewall or port already in use

**Solution:**

Check if port 6379 is available:
```powershell
netstat -ano | findstr :6379
```

If port is in use, kill the process:
```powershell
# Find PID from netstat output, then:
Stop-Process -Id <PID> -Force
```

Or change port in both `.env` and `redis.windows.conf`.

---

## 🔒 Security Best Practices

### 1. **Use Strong Passwords in Production**

❌ Weak: `redis123`, `password`, `shackles`
✅ Strong: `Xy7#mK$9pQw2*Ln5vRt8%bFd3jGh6cZa`

### 2. **Never Commit Passwords to Git**

Add to `.gitignore`:
```
.env
*.conf
redis-local/
```

### 3. **Rotate Passwords Regularly**

Change password every 90 days in production.

### 4. **Use Different Passwords for Each Environment**

- Local Development: `shackles_redis_2025`
- Staging: `staging_secure_password_xyz`
- Production: `Xy7#mK$9pQw2*Ln5vRt8%bFd3jGh6cZa`

### 5. **Enable TLS/SSL in Production**

For AWS ElastiCache, always use:
```properties
REDIS_TLS=true
```

---

## 📊 Environment Comparison

| Environment | Host | Password | TLS | Security Level |
|------------|------|----------|-----|----------------|
| **Local Dev** | localhost | `shackles_redis_2025` | No | Medium |
| **Staging** | staging.redis.cloud | `staging_password` | Yes | High |
| **Production** | AWS ElastiCache | `strong_random_password` | Yes | Very High |

---

## 🧪 Testing Checklist

Before deploying to production, verify:

- [ ] Redis server starts successfully with password
- [ ] `test-redis-password.js` passes all tests
- [ ] Backend connects to Redis successfully
- [ ] Sessions are stored in Redis (check after login)
- [ ] Caching works for API routes (check response times)
- [ ] Wrong password is rejected (test with incorrect password)
- [ ] Redis survives server restart (persistence working)

---

## 📞 Quick Commands Reference

```powershell
# Start Redis server
.\start-redis-local.ps1

# Test Redis connection
node test-redis-password.js

# Start backend
npm run dev

# Connect to Redis CLI
cd redis-local
.\redis-cli.exe -h localhost -p 6379 -a shackles_redis_2025

# Test Redis CLI commands
redis-cli -a shackles_redis_2025 PING
redis-cli -a shackles_redis_2025 SET test "hello"
redis-cli -a shackles_redis_2025 GET test

# Check Redis status
redis-cli -a shackles_redis_2025 INFO server

# Stop Redis (in Redis terminal)
# Press Ctrl+C

# Or force stop
Get-Process redis-server | Stop-Process -Force
```

---

## 🎯 Success Criteria

✅ You've successfully set up Redis with password if:

1. Redis server starts and shows "Ready to accept connections"
2. `test-redis-password.js` outputs "All tests passed!"
3. Backend logs show "✅ Redis Client: Ready for commands"
4. Login creates a session in Redis
5. API responses are faster due to caching
6. Redis survives backend restarts (data persists)

---

## 📚 Additional Resources

- **Redis Security Guide**: https://redis.io/docs/management/security/
- **ioredis Documentation**: https://github.com/redis/ioredis
- **AWS ElastiCache AUTH**: https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/auth.html
- **Redis Password Best Practices**: https://redis.io/docs/management/security/acl/

---

## 💡 Pro Tips

1. **Use Environment Variables**: Never hardcode passwords
2. **Enable Persistence**: Check `appendonly yes` in config
3. **Monitor Memory**: Set `maxmemory` to prevent OOM
4. **Log Everything**: Check Redis logs for security events
5. **Backup Regularly**: Backup `dump.rdb` and `appendonly.aof`

---

## 🆘 Need Help?

If you encounter issues:

1. Check Redis logs in `redis-local` folder
2. Run `node test-redis-password.js` for diagnostics
3. Verify `.env` and `redis.windows.conf` match
4. Restart both Redis and backend
5. Check firewall isn't blocking port 6379

---

**Last Updated:** October 8, 2025
**Password Set:** `shackles_redis_2025`
**Status:** ✅ Ready for local testing
