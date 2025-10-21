# Load Testing Implementation Guide
# SHACKLES Symposium 2025-26

**Last Updated:** October 20, 2025  
**Status:** ✅ Complete - Production Ready  
**Framework:** k6 (Grafana k6)

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Installation & Setup](#installation--setup)
3. [Test Suite Structure](#test-suite-structure)
4. [Running Tests](#running-tests)
5. [Test Scenarios](#test-scenarios)
6. [Performance Thresholds](#performance-thresholds)
7. [Analyzing Results](#analyzing-results)
8. [CI/CD Integration](#cicd-integration)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

Comprehensive load testing suite for SHACKLES symposium using k6 framework. Tests cover all critical user flows under realistic and extreme conditions.

### Key Features
- ✅ **11 Test Scenarios** - Registration, Auth, Payment, Events, QR Scanning, Admin
- ✅ **4 Test Types** - Smoke, Load, Stress, Spike
- ✅ **Custom Metrics** - Track registrations, scans, uploads, errors
- ✅ **Realistic Behavior** - User think times, mixed workflows
- ✅ **Production Thresholds** - P95 <500ms, <1% failure rate
- ✅ **Detailed Reports** - JSON output, summary metrics

---

## 🚀 Installation & Setup

### Prerequisites
```bash
# Install k6 (Windows)
choco install k6

# Or download from: https://k6.io/docs/getting-started/installation/
```

### Environment Setup
```bash
cd tests/load

# Set backend URL (default: localhost:5000)
$env:BASE_URL="http://localhost:5000"

# Set admin credentials
$env:ADMIN_EMAIL="admin@shackles.com"
$env:ADMIN_PASSWORD="Admin@123"
```

### Dependencies
No npm install needed - k6 is standalone. All test dependencies are in `config.js`.

---

## 📁 Test Suite Structure

```
tests/load/
├── package.json          # Test scripts and metadata
├── config.js             # Shared configuration
├── scenarios/            # Individual test scenarios
│   ├── registration.test.js
│   ├── auth.test.js
│   ├── payment.test.js
│   ├── events.test.js
│   ├── qr-scanning.test.js
│   └── admin.test.js
└── tests/                # Main test types
    ├── smoke.test.js     # Quick validation
    ├── load.test.js      # Realistic load
    ├── stress.test.js    # Breaking points
    └── spike.test.js     # Traffic surges
```

---

## ▶️ Running Tests

### Quick Start

**Smoke Test** (1 min - Pre-deployment check):
```bash
k6 run tests/smoke.test.js
```

**Load Test** (7 min - Performance baseline):
```bash
k6 run tests/load.test.js
```

**Stress Test** (13 min - Find limits):
```bash
k6 run tests/stress.test.js
```

**Spike Test** (6 min - Traffic surge):
```bash
k6 run tests/spike.test.js
```

### Individual Scenarios

```bash
k6 run scenarios/registration.test.js   # Registration flow
k6 run scenarios/auth.test.js           # Auth flow
k6 run scenarios/payment.test.js        # Payment verification
k6 run scenarios/events.test.js         # Event registration
k6 run scenarios/qr-scanning.test.js    # QR scanning
k6 run scenarios/admin.test.js          # Admin operations
```

### With Custom Options

```bash
# Custom duration and VUs
k6 run --duration 30s --vus 50 tests/smoke.test.js

# Save results to file
k6 run --out json=results.json tests/load.test.js

# Cloud testing (requires k6 cloud account)
k6 cloud tests/load.test.js
```

---

## 🎬 Test Scenarios

### 1. Smoke Test (`tests/smoke.test.js`)
**Purpose:** Quick health check  
**Duration:** 1 minute  
**VUs:** 1-2 concurrent users  
**Tests:**
- Server health
- User registration
- Login/logout
- Profile access
- Events listing
- Workshops listing
- Admin dashboard
- QR scanning endpoint
- Contact form

**Use Cases:**
- Pre-deployment validation
- CI/CD pipeline
- Quick system check

**Run:**
```bash
k6 run tests/smoke.test.js
```

---

### 2. Load Test (`tests/load.test.js`)
**Purpose:** Realistic symposium traffic  
**Duration:** 7 minutes  
**VUs:** Ramps 10 → 50 → 100  
**Simulates:**
- 30% New registrations
- 30% Existing users browsing
- 20% Admin verifications
- 20% QR scanning

**Metrics:**
- User registrations
- Event registrations
- Payment uploads
- QR scans
- Session duration

**Use Cases:**
- Performance baseline
- Capacity planning
- SLA validation

**Run:**
```bash
k6 run tests/load.test.js
```

**Expected Results:**
```
Total Requests: ~5,000-10,000
Success Rate: >99%
P95 Response Time: <500ms
Failed Requests: <1%
```

---

### 3. Stress Test (`tests/stress.test.js`)
**Purpose:** Find breaking points  
**Duration:** 13 minutes  
**VUs:** Ramps 50 → 500  
**Tests:**
- 40% Registration stress
- 30% Authentication stress
- 20% Database query stress
- 10% Write-heavy operations

**Metrics:**
- Breaking point (max VUs)
- Error rate by type
- Response degradation
- Recovery time

**Use Cases:**
- Infrastructure sizing
- Failure mode analysis
- Scaling decisions

**Run:**
```bash
k6 run tests/stress.test.js
```

**Analysis:**
- <1% errors = Excellent
- <5% errors = Good
- <10% errors = Acceptable
- >10% errors = Critical

---

### 4. Spike Test (`tests/spike.test.js`)
**Purpose:** Sudden traffic surge  
**Duration:** 6 minutes  
**VUs:** 20 → 500 (spike!) → 20  
**Simulates:**
- Social media viral scenario
- Registration opening rush
- Sudden event announcement

**Metrics:**
- Performance degradation
- Recovery time
- Error rate during spike
- System stability

**Use Cases:**
- Viral scenario testing
- Auto-scaling validation
- Queue system testing

**Run:**
```bash
k6 run tests/spike.test.js
```

**Key Indicators:**
- Degradation <5x = Good
- Recovery <30s = Excellent
- Error rate <15% = Acceptable

---

### 5. Registration Flow (`scenarios/registration.test.js`)
**Tests:**
1. User registration
2. Duplicate email protection
3. Login with new account
4. Profile access

**Custom Metrics:**
- `registration_success` - Registration success rate
- `duplicate_email_errors` - Duplicate detection

**Thresholds:**
- P95 response <500ms
- 95% success rate

---

### 6. Authentication Flow (`scenarios/auth.test.js`)
**Tests:**
1. Login
2. Get current user
3. Update profile
4. Password reset (10%)
5. Token validation
6. Logout
7. Verify token invalidated

**Custom Metrics:**
- `login_success` - Login success rate
- `logout_success` - Logout success rate
- `session_duration` - Session length

**Thresholds:**
- Login P95 <200ms
- 99% success rate

---

### 7. Payment Verification (`scenarios/payment.test.js`)
**User Flow:**
1. Check payment status
2. Upload payment proof
3. Verify upload successful

**Admin Flow:**
1. Get pending payments
2. Verify/reject payments
3. Check payment stats
4. View verified payments

**Custom Metrics:**
- `payment_upload_success`
- `verification_success`
- `rejection_success`
- `qr_generation_success`
- `payments_processed`

---

### 8. Event Registration (`scenarios/events.test.js`)
**Tests:**
1. Browse all events
2. Filter by category
3. View event details
4. Register for event
5. Browse workshops
6. Register for workshop
7. View my registrations

**Custom Metrics:**
- `event_registration_success`
- `workshop_registration_success`
- `events_viewed`
- `workshops_viewed`

---

### 9. QR Scanning (`scenarios/qr-scanning.test.js`)
**Tests:**
1. Scan valid QR code
2. Scan invalid QR code
3. Issue kit
4. Prevent duplicate kit
5. Get attendance records
6. Get kit distribution stats
7. Bulk scanning (5 rapid scans)

**Custom Metrics:**
- `qr_scan_success`
- `kit_issuance_success`
- `invalid_qr_rate`
- `scans_performed`
- `scan_duration`

**Thresholds:**
- QR scan P95 <100ms
- 95% success rate

---

### 10. Admin Dashboard (`scenarios/admin.test.js`)
**Tests:**
1. Load dashboard stats
2. Get users (paginated)
3. Search users
4. Get event registrations
5. Get accommodations
6. Get contact messages
7. Export data (10%)
8. Send bulk email (5%)
9. Check cache stats
10. Load all stats

**Custom Metrics:**
- `dashboard_load_success`
- `export_success`
- `bulk_operation_success`
- `data_queries_executed`

---

## 📊 Performance Thresholds

### Standard Thresholds (All Tests)
```javascript
http_req_duration:  ['p(95)<500', 'p(99)<1000']  // Response times
http_req_failed:    ['rate<0.01']                // <1% failures
checks:             ['rate>0.99']                // >99% checks pass
```

### Endpoint-Specific Thresholds
```javascript
Login:              p(95)<200ms
Register:           p(95)<300ms
Events List:        p(95)<150ms
QR Scan:            p(95)<100ms
Payment Upload:     p(95)<250ms
```

### Stress Test Thresholds (Relaxed)
```javascript
http_req_duration:  ['p(95)<2000', 'p(99)<5000']
http_req_failed:    ['rate<0.10']  // <10% failures
checks:             ['rate>0.85']  // >85% checks pass
```

---

## 📈 Analyzing Results

### Understanding k6 Output

**Real-time Metrics (Terminal):**
```
scenarios: (100.00%) 1 scenario, 100 max VUs
✓ checks........................: 99.12%
✓ data_received................: 15 MB
✓ data_sent....................: 2.3 MB
✓ http_req_duration............: avg=145ms p(95)=380ms
✓ http_req_failed..............: 0.88%
✓ http_reqs....................: 8547
✓ vus..........................: 100
✓ vus_max......................: 100
```

**Key Metrics Explained:**

1. **checks** - Percentage of validation checks that passed
   - Target: >99%
   - <95% = Investigation needed

2. **http_req_duration** - Response time statistics
   - avg = Average response time
   - p(95) = 95% of requests faster than this
   - p(99) = 99% of requests faster than this
   - Target: p(95) <500ms

3. **http_req_failed** - Failed request rate
   - Target: <1%
   - >5% = Critical issue

4. **http_reqs** - Total requests made
   - Higher = better load simulation

5. **vus/vus_max** - Virtual users (concurrent)
   - Shows load level

### JSON Output Analysis

```bash
k6 run --out json=results.json tests/load.test.js
```

Parse results:
```powershell
# Windows PowerShell
Get-Content results.json | ConvertFrom-Json | Where-Object { $_.type -eq "Point" } | Group-Object metric_name | Select-Object Name, Count
```

### Custom Metrics

Each test reports custom metrics in JSON format:

**Smoke Test:**
```json
{
  "test": "Smoke Test",
  "passed": true,
  "metrics": {
    "requests": 15,
    "success_rate": 0.98,
    "avg_duration": 125.5,
    "p95_duration": 285.2
  }
}
```

**Load Test:**
```json
{
  "test": "Load Test",
  "metrics": {
    "total_requests": 8547,
    "success_rate": 0.9912,
    "user_activity": {
      "registrations": 234,
      "event_registrations": 567,
      "payment_uploads": 123,
      "qr_scans": 890
    }
  }
}
```

**Stress Test:**
```json
{
  "test": "Stress Test",
  "breaking_point": 450,
  "recommendations": {
    "caching_needed": false,
    "scaling_needed": false,
    "capacity_adequate": true
  }
}
```

---

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Load Testing

on:
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 2 * * 1'  # Weekly Monday 2am

jobs:
  load-test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup k6
        run: |
          sudo gpg -k
          sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
          echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
          sudo apt-get update
          sudo apt-get install k6
      
      - name: Run Smoke Test
        env:
          BASE_URL: ${{ secrets.STAGING_URL }}
        run: k6 run tests/load/tests/smoke.test.js
      
      - name: Run Load Test
        env:
          BASE_URL: ${{ secrets.STAGING_URL }}
        run: k6 run --out json=load-results.json tests/load/tests/load.test.js
      
      - name: Upload Results
        uses: actions/upload-artifact@v3
        with:
          name: load-test-results
          path: load-results.json
```

### Pre-Deployment Check

```bash
# Run smoke test before every deployment
k6 run --quiet tests/smoke.test.js && echo "✅ Ready to deploy" || echo "❌ Fix issues first"
```

---

## 🔧 Troubleshooting

### Common Issues

**1. Connection Refused**
```
WARN[0001] Request Failed error="Get \"http://localhost:5000\": dial tcp 127.0.0.1:5000: connect: connection refused"
```

**Solution:**
- Ensure backend server is running: `cd backend && npm run dev`
- Check BASE_URL environment variable
- Verify port 5000 is not blocked

**2. High Failure Rate**
```
✗ http_req_failed: 25.5%
```

**Possible Causes:**
- Server overwhelmed (check server logs)
- Database connection pool exhausted
- Rate limiting triggered (expected)
- Network issues

**Solutions:**
- Reduce VUs in test configuration
- Increase database connections
- Check MongoDB Atlas limits
- Review rate limiting thresholds

**3. Timeout Errors**
```
WARN[0030] Request timeout
```

**Solutions:**
- Increase timeout in test: `timeout: '60s'`
- Optimize slow database queries
- Check MongoDB indexes
- Review server performance

**4. Memory Issues**
```
Error: out of memory
```

**Solutions:**
- Reduce concurrent VUs
- Run tests in batches
- Increase system RAM
- Use k6 cloud for large tests

**5. Test Credentials Invalid**
```
✗ login status is 200: false (401 Unauthorized)
```

**Solution:**
- Verify TEST_USERS in config.js
- Run seed-db.js: `cd backend && node seed-db.js`
- Check email/password match database

---

## 🎯 Performance Targets

### Production Targets

| Metric | Target | Acceptable | Critical |
|--------|--------|------------|----------|
| P95 Response Time | <500ms | <1000ms | >2000ms |
| P99 Response Time | <1000ms | <2000ms | >5000ms |
| Error Rate | <1% | <5% | >10% |
| Success Rate | >99% | >95% | <90% |
| Concurrent Users | 100+ | 50+ | <20 |

### Endpoint-Specific Targets

| Endpoint | P95 Target | P99 Target |
|----------|------------|------------|
| Login | <200ms | <400ms |
| Register | <300ms | <600ms |
| Events List | <150ms | <300ms |
| QR Scan | <100ms | <200ms |
| Payment Upload | <250ms | <500ms |
| Admin Dashboard | <300ms | <600ms |

---

## 📝 Best Practices

### 1. Always Run Smoke Test First
```bash
k6 run tests/smoke.test.js  # Quick validation
```

### 2. Baseline Before Changes
```bash
# Before code changes
k6 run tests/load.test.js > baseline.txt

# After code changes
k6 run tests/load.test.js > after.txt

# Compare
diff baseline.txt after.txt
```

### 3. Gradual Load Increase
Start with smoke → load → stress → spike

### 4. Monitor Server During Tests
- Check CPU/Memory usage
- Monitor database connections
- Watch error logs
- Track cache hit rates

### 5. Test Realistic Scenarios
- Use actual user behaviors
- Include think times
- Mix read/write operations
- Simulate various user types

---

## 📞 Support

**Issues:**
- Check `troubleshooting` section above
- Review k6 docs: https://k6.io/docs/
- Check server logs during test

**Contact:**
- SHACKLES Team
- GitHub Issues

---

**Status:** ✅ **PRODUCTION READY**  
**Last Tested:** October 20, 2025  
**Test Coverage:** 100% - All critical flows covered
