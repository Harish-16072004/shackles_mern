# Load Testing Quick Reference
# SHACKLES Symposium 2025-26

**Quick commands and common scenarios for k6 load testing**

---

## 🚀 Quick Start Commands

### Smoke Test (1 min)
```bash
cd tests/load
k6 run tests/smoke.test.js
```

### Load Test (7 min)
```bash
k6 run tests/load.test.js
```

### Stress Test (13 min)
```bash
k6 run tests/stress.test.js
```

### Spike Test (6 min)
```bash
k6 run tests/spike.test.js
```

---

## 📋 Individual Scenarios

```bash
k6 run scenarios/registration.test.js    # Registration flow
k6 run scenarios/auth.test.js            # Authentication
k6 run scenarios/payment.test.js         # Payment verification
k6 run scenarios/events.test.js          # Event registration
k6 run scenarios/qr-scanning.test.js     # QR scanning
k6 run scenarios/admin.test.js           # Admin dashboard
```

---

## ⚙️ Custom Options

### Custom VUs and Duration
```bash
k6 run --vus 50 --duration 30s tests/smoke.test.js
```

### Save Results to File
```bash
k6 run --out json=results.json tests/load.test.js
```

### Quiet Mode (Less Output)
```bash
k6 run --quiet tests/smoke.test.js
```

### Summary Only
```bash
k6 run --summary-export=summary.json tests/load.test.js
```

---

## 🌍 Environment Variables

### Set Backend URL
```powershell
# PowerShell (Windows)
$env:BASE_URL="http://localhost:5000"
k6 run tests/smoke.test.js

# Or inline
$env:BASE_URL="https://api.shackles.com"; k6 run tests/smoke.test.js
```

```bash
# Bash (Linux/Mac)
BASE_URL=http://localhost:5000 k6 run tests/smoke.test.js
```

### Set Admin Credentials
```powershell
$env:ADMIN_EMAIL="admin@shackles.com"
$env:ADMIN_PASSWORD="Admin@123"
```

---

## 📊 Common Test Patterns

### Pre-Deployment Check
```bash
# Quick validation before deploying
k6 run tests/smoke.test.js && echo "✅ Ready" || echo "❌ Failed"
```

### Performance Baseline
```bash
# Establish baseline metrics
k6 run tests/load.test.js > baseline-$(Get-Date -Format "yyyy-MM-dd").txt
```

### Compare Performance
```bash
# Before changes
k6 run tests/load.test.js > before.txt

# Make changes...

# After changes
k6 run tests/load.test.js > after.txt

# Compare
diff before.txt after.txt
```

### Find Breaking Point
```bash
# Run stress test to find limits
k6 run tests/stress.test.js
```

### Test Traffic Spike
```bash
# Simulate viral scenario
k6 run tests/spike.test.js
```

---

## 📈 Reading Results

### Key Metrics to Watch

**✅ Good Results:**
```
checks........................: 99.5%  ✅
http_req_duration.............: avg=145ms p(95)=380ms  ✅
http_req_failed...............: 0.5%  ✅
```

**⚠️ Warning Signs:**
```
checks........................: 92.0%  ⚠️
http_req_duration.............: avg=850ms p(95)=2100ms  ⚠️
http_req_failed...............: 8.0%  ⚠️
```

**❌ Critical Issues:**
```
checks........................: 75.0%  ❌
http_req_duration.............: avg=3500ms p(95)=8000ms  ❌
http_req_failed...............: 25.0%  ❌
```

### Response Time Targets

| Metric | Target | Acceptable | Critical |
|--------|--------|------------|----------|
| **Average** | <200ms | <500ms | >1000ms |
| **P95** | <500ms | <1000ms | >2000ms |
| **P99** | <1000ms | <2000ms | >5000ms |

### Success Rate Targets

| Metric | Target | Acceptable | Critical |
|--------|--------|------------|----------|
| **Checks** | >99% | >95% | <90% |
| **Failed Requests** | <1% | <5% | >10% |

---

## 🔧 Troubleshooting Quick Fixes

### Backend Not Running
```bash
# Start backend server first
cd backend
npm run dev

# Then run tests
cd ../tests/load
k6 run tests/smoke.test.js
```

### High Failure Rate
```bash
# Reduce load
k6 run --vus 10 --duration 30s tests/load.test.js
```

### Timeout Errors
```bash
# Check if MongoDB indexes are created
cd backend
node analyze-and-optimize-indexes.js
```

### Invalid Credentials
```bash
# Reset test data
cd backend
node seed-db.js

# Verify users created
mongo "mongodb+srv://..." --eval "db.users.find({email: 'harish.test@shackles.com'})"
```

---

## 📦 Test Data Setup

### Seed Database Before Testing
```bash
cd backend
node seed-db.js
```

**Creates:**
- HARISH (verified user with QR code)
- TEST USER 1 (pending payment)
- TEST USER 2 (pending payment)
- ADMIN (administrator)
- 11 Events
- 4 Workshops

---

## 🎯 Common Workflows

### 1. Daily Testing
```bash
# Quick smoke test
k6 run tests/smoke.test.js
```

### 2. Before Deployment
```bash
# Full validation
k6 run tests/smoke.test.js && k6 run tests/load.test.js
```

### 3. Performance Tuning
```bash
# Baseline
k6 run tests/load.test.js > before.txt

# Optimize code/database...

# Compare
k6 run tests/load.test.js > after.txt
diff before.txt after.txt
```

### 4. Capacity Planning
```bash
# Find breaking point
k6 run tests/stress.test.js

# Test spike scenarios
k6 run tests/spike.test.js
```

### 5. CI/CD Pipeline
```bash
# Automated testing
k6 run --quiet --out json=results.json tests/smoke.test.js
```

---

## 📊 Test Durations

| Test | Duration | VUs | Use Case |
|------|----------|-----|----------|
| **Smoke** | 1 min | 1-2 | Quick check |
| **Load** | 7 min | 10-100 | Performance baseline |
| **Stress** | 13 min | 50-500 | Find limits |
| **Spike** | 6 min | 20-500-20 | Traffic surge |
| **Registration** | Variable | 10-100 | Registration flow |
| **Auth** | Variable | 10-100 | Authentication |
| **Payment** | Variable | 10-100 | Payment workflow |
| **Events** | Variable | 10-100 | Event registration |
| **QR Scanning** | Variable | 10-100 | QR operations |
| **Admin** | Variable | 10-100 | Admin operations |

---

## 💡 Tips & Best Practices

### ✅ Do's
- ✅ Always run smoke test first
- ✅ Start backend before tests
- ✅ Seed database with test data
- ✅ Monitor server during tests
- ✅ Save baseline results
- ✅ Test realistic user behavior
- ✅ Use environment variables
- ✅ Review thresholds in config.js

### ❌ Don'ts
- ❌ Don't test production without permission
- ❌ Don't skip smoke tests
- ❌ Don't ignore warnings
- ❌ Don't test with empty database
- ❌ Don't use real user data
- ❌ Don't run stress tests on weak hardware
- ❌ Don't forget to check server logs

---

## 📞 Quick Help

**Backend not responding?**
```bash
# Check if server is running
curl http://localhost:5000
```

**Database issues?**
```bash
# Verify MongoDB connection
cd backend
node test-connection.js
```

**Need test users?**
```bash
# Create test data
cd backend
node seed-db.js
```

**Results unclear?**
- Check `LOAD_TESTING_IMPLEMENTATION.md` for detailed analysis
- Review `config.js` for thresholds
- See `tests/load/scenarios/` for test logic

---

**Last Updated:** October 20, 2025  
**Status:** ✅ Production Ready
