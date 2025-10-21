# Security Testing Infrastructure

## Overview
This directory contains comprehensive security testing tools and configurations for the Shackles Symposium Event Management System.

## Directory Structure

```
security/
├── sast/                    # Static Application Security Testing
│   ├── sonarqube.properties # SonarQube configuration
│   └── README.md            # SAST documentation
│
├── dast/                    # Dynamic Application Security Testing
│   ├── zap-scan.js          # OWASP ZAP Node.js script
│   ├── run-zap-scan.ps1     # ZAP PowerShell script
│   ├── reports/             # DAST scan reports
│   └── README.md            # DAST documentation
│
└── dependency-check/        # Dependency Vulnerability Scanning
    ├── check-dependencies.ps1   # Windows script
    ├── check-dependencies.sh    # Linux/Mac script
    ├── reports/                 # Audit reports
    └── README.md                # Dependency check docs
```

## Quick Start

### 1. Run All Security Scans (Comprehensive)
```powershell
# Windows
.\security\run-all-scans.ps1

# Linux/Mac
./security/run-all-scans.sh
```

### 2. Run Individual Scans

#### Static Analysis (SAST)
```bash
# Install SonarQube Scanner
npm install -g sonar-scanner

# Run analysis
sonar-scanner -Dproject.settings=./security/sast/sonarqube.properties
```

#### Dynamic Analysis (DAST)
```powershell
# Ensure app is running on http://localhost:3001
.\security\dast\run-zap-scan.ps1
```

#### Dependency Check
```powershell
# Windows
.\security\dependency-check\check-dependencies.ps1

# Linux/Mac
./security/dependency-check/check-dependencies.sh
```

## Security Testing Workflow

### Development Phase
1. **Pre-commit**: Run dependency check
   ```bash
   npm audit
   ```

2. **Daily**: SAST scans on code changes
   ```bash
   sonar-scanner
   ```

### Testing Phase
3. **Weekly**: Full DAST scan
   ```powershell
   .\security\dast\run-zap-scan.ps1
   ```

4. **Before Release**: All security scans
   ```powershell
   .\security\run-all-scans.ps1
   ```

## Security Checklist

### Before Every Commit
- [ ] No secrets in code (use .env)
- [ ] No console.log with sensitive data
- [ ] Input validation on all user inputs
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (input sanitization)

### Before Every Release
- [ ] All dependencies up to date
- [ ] No critical/high vulnerabilities
- [ ] SAST scan passed
- [ ] DAST scan passed
- [ ] Security headers configured
- [ ] HTTPS enabled in production
- [ ] Rate limiting enabled
- [ ] Authentication working correctly
- [ ] Authorization checks in place
- [ ] Session management secure

## Common Vulnerabilities & Fixes

### 1. SQL Injection
**Bad:**
```javascript
const query = `SELECT * FROM users WHERE email = '${email}'`;
```

**Good:**
```javascript
const user = await User.findOne({ email });
```

### 2. Cross-Site Scripting (XSS)
**Bad:**
```jsx
<div dangerouslySetInnerHTML={{ __html: userInput }} />
```

**Good:**
```jsx
<div>{userInput}</div>  {/* React auto-escapes */}
```

### 3. Hardcoded Secrets
**Bad:**
```javascript
const JWT_SECRET = 'my-secret-key-123';
```

**Good:**
```javascript
const JWT_SECRET = process.env.JWT_SECRET;
```

### 4. Weak Password Hashing
**Bad:**
```javascript
const hashedPassword = crypto.createHash('md5').update(password).digest('hex');
```

**Good:**
```javascript
const hashedPassword = await bcrypt.hash(password, 12);
```

### 5. Missing Rate Limiting
**Bad:**
```javascript
app.post('/login', loginController);
```

**Good:**
```javascript
app.post('/login', authLimiter, loginController);
```

## Security Headers

Ensure these headers are set in production:

```javascript
// helmet.js configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

## Secure Configuration

### Backend (.env)
```env
# Required for production
NODE_ENV=production
JWT_SECRET=<strong-random-secret-min-32-chars>
JWT_EXPIRE=24h
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/shackles
REDIS_PASSWORD=<strong-redis-password>

# AWS (never commit these)
AWS_ACCESS_KEY_ID=<key-id>
AWS_SECRET_ACCESS_KEY=<secret-key>

# Email
EMAIL_PASSWORD=<app-specific-password>

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env)
```env
VITE_API_BASE_URL=https://api.shackles-symposium.com
VITE_ENABLE_DEV_TOOLS=false
```

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Security Scans

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 0 * * 0'  # Weekly

jobs:
  dependency-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: |
          cd backend && npm ci
          cd ../frontend && npm ci
      - name: Run npm audit
        run: |
          cd backend && npm audit --audit-level=high
          cd ../frontend && npm audit --audit-level=high

  sast-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: SonarQube Scan
        uses: sonarsource/sonarqube-scan-action@master
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
          SONAR_HOST_URL: ${{ secrets.SONAR_HOST_URL }}

  dast-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Start application
        run: docker-compose up -d
      - name: Wait for app
        run: sleep 30
      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.7.0
        with:
          target: 'http://localhost:3001'
```

## Security Incident Response

### If a vulnerability is discovered:

1. **Immediate (0-1 hour)**
   - Assess severity and impact
   - Notify security team
   - Block affected endpoints if necessary

2. **Short-term (1-4 hours)**
   - Apply patches or workarounds
   - Update dependencies
   - Deploy fixes to staging

3. **Medium-term (4-24 hours)**
   - Test fixes thoroughly
   - Deploy to production
   - Monitor for exploitation attempts

4. **Long-term (1-7 days)**
   - Document the incident
   - Update security policies
   - Improve detection mechanisms
   - Conduct post-mortem review

## Resources

### Tools
- [SonarQube](https://www.sonarqube.org/) - SAST platform
- [OWASP ZAP](https://www.zaproxy.org/) - DAST tool
- [Snyk](https://snyk.io/) - Dependency scanning
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit) - Built-in vulnerability checker

### Documentation
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

### Training
- [OWASP WebGoat](https://owasp.org/www-project-webgoat/) - Hands-on security training
- [PortSwigger Web Security Academy](https://portswigger.net/web-security) - Free training
- [HackerOne CTF](https://www.hackerone.com/for-hackers/hacker-101) - Capture the flag

## Team Responsibilities

### Developers
- Run dependency check before commits
- Follow secure coding guidelines
- Review security scan results
- Fix vulnerabilities promptly

### Security Team
- Configure security tools
- Review scan results weekly
- Provide remediation guidance
- Conduct security training

### DevOps
- Integrate security scans in CI/CD
- Monitor security metrics
- Manage secrets securely
- Ensure production hardening

## Metrics & Reporting

Track these security KPIs:

- **Vulnerability Count**: Critical/High/Medium/Low
- **Mean Time to Remediate**: Average time to fix vulnerabilities
- **Scan Coverage**: % of code scanned
- **False Positive Rate**: % of false alarms
- **Security Debt**: Outstanding vulnerabilities by age

## Support

For security issues:
- **Emergency**: Contact security team immediately
- **Non-urgent**: Create security issue in GitHub (private)
- **Questions**: Review documentation or ask in team channel

---

**Last Updated**: October 20, 2025
**Maintained By**: Security Team
**Review Cycle**: Quarterly
