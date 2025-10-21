# Dynamic Application Security Testing (DAST)

## Overview
This directory contains scripts and configurations for dynamic security testing of the running application using OWASP ZAP.

## What is DAST?

DAST (Dynamic Application Security Testing) tests your application while it's running to identify security vulnerabilities that only appear at runtime, such as:
- Authentication bypass
- Session management issues
- SQL injection
- Cross-Site Scripting (XSS)
- CSRF vulnerabilities
- Insecure direct object references

## Tools

### OWASP ZAP (Zed Attack Proxy)
Industry-standard open-source web application security scanner.

#### Installation

**Windows:**
```bash
# Download and install from:
https://www.zaproxy.org/download/

# Or use Chocolatey:
choco install zap
```

**Linux/Mac:**
```bash
# Download from: https://www.zaproxy.org/download/
# Or use package manager:
sudo apt install zaproxy  # Ubuntu/Debian
brew install --cask owasp-zap  # macOS
```

#### Quick Start

1. **Start your application:**
   ```bash
   # Terminal 1 - Backend
   cd backend && npm start

   # Terminal 2 - Frontend
   cd frontend && npm run dev
   ```

2. **Run ZAP scan (Windows):**
   ```powershell
   .\security\dast\run-zap-scan.ps1 -TargetUrl "http://localhost:3001"
   ```

3. **Run ZAP scan (Node.js):**
   ```bash
   node security/dast/zap-scan.js
   ```

## Scan Types

### 1. Baseline Scan (Quick)
Fast scan for common vulnerabilities (~5-10 minutes)
```powershell
.\security\dast\run-zap-scan.ps1
```

### 2. Full Scan (Comprehensive)
Thorough scan including active attacks (~30-60 minutes)
```bash
# Start ZAP GUI
zap.sh  # or zap.bat on Windows

# Use the GUI to configure and run a full active scan
```

### 3. API Scan
Scan REST API endpoints
```bash
# Import OpenAPI spec
zap-cli --api-key <key> open-url http://localhost:5000/api-docs

# Run API scan
zap-cli --api-key <key> active-scan http://localhost:5000/api/v1
```

## Reports Directory

All scan reports are saved to `./security/dast/reports/`:
- `zap-report-TIMESTAMP.html` - HTML report (open in browser)
- `zap-report-TIMESTAMP.xml` - XML report (for CI/CD integration)
- `zap-report-TIMESTAMP.json` - JSON report (for automation)

## Common Vulnerabilities Found

### High Severity
- ❌ SQL Injection
- ❌ Cross-Site Scripting (XSS)
- ❌ Authentication bypass
- ❌ Remote code execution

### Medium Severity
- ⚠️ CSRF vulnerabilities
- ⚠️ Insecure session management
- ⚠️ Missing security headers
- ⚠️ Insecure cookies

### Low/Informational
- ℹ️ Information disclosure
- ℹ️ Missing HTTPS
- ℹ️ Weak SSL/TLS configuration

## CI/CD Integration

### GitHub Actions Example
```yaml
name: DAST Scan

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  zap-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Start application
        run: |
          docker-compose up -d
          sleep 30  # Wait for app to be ready
      
      - name: ZAP Baseline Scan
        uses: zaproxy/action-baseline@v0.7.0
        with:
          target: 'http://localhost:3001'
          rules_file_name: '.zap/rules.tsv'
          cmd_options: '-a'
      
      - name: Upload ZAP Report
        uses: actions/upload-artifact@v3
        with:
          name: zap-report
          path: zap-report.html
```

## Security Testing Checklist

### Authentication & Authorization
- [ ] Test password reset flow
- [ ] Test session timeout
- [ ] Test role-based access control
- [ ] Test JWT token validation
- [ ] Test authentication bypass attempts

### Input Validation
- [ ] Test all form inputs for XSS
- [ ] Test API endpoints for SQL injection
- [ ] Test file upload restrictions
- [ ] Test parameter tampering

### Session Management
- [ ] Test session fixation
- [ ] Test session hijacking
- [ ] Test concurrent sessions
- [ ] Test logout functionality

### Business Logic
- [ ] Test payment flow manipulation
- [ ] Test event registration limits
- [ ] Test admin privilege escalation

## Remediation Process

1. **Review Report**: Open HTML report and review all findings
2. **Prioritize**: Fix High → Medium → Low severity issues
3. **Fix Code**: Update backend/frontend code to address vulnerabilities
4. **Re-test**: Run scan again to verify fixes
5. **Document**: Update security documentation

## Best Practices

1. **Regular Scans**: Run DAST scans weekly or before each release
2. **Test All Flows**: Test both authenticated and unauthenticated paths
3. **Use Baseline**: Start with baseline scan, then do full scan
4. **Review Manually**: Don't rely solely on automated tools
5. **Fix Quickly**: Address High/Critical issues within 24 hours

## Resources

- [OWASP ZAP Documentation](https://www.zaproxy.org/docs/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [ZAP API Documentation](https://www.zaproxy.org/docs/api/)
- [ZAP Automation Framework](https://www.zaproxy.org/docs/desktop/addons/automation-framework/)

## Troubleshooting

**Issue: ZAP can't reach application**
```bash
# Check if app is running
curl http://localhost:3001
curl http://localhost:5000/api/v1/health

# Check firewall settings
# Ensure ZAP proxy (8080) is not blocked
```

**Issue: Scan takes too long**
```bash
# Use baseline scan instead of full scan
# Reduce scan scope to specific paths
# Adjust ZAP attack strength settings
```

**Issue: Too many false positives**
```bash
# Configure ZAP context
# Use .zap/rules.tsv to suppress known false positives
# Review and tune scan policies
```
