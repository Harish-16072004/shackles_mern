# Dependency Vulnerability Checking

## Overview
This directory contains scripts for scanning project dependencies for known security vulnerabilities using npm audit and other tools.

## Why Dependency Checking?

Modern applications rely on hundreds of third-party packages. Each package can introduce security vulnerabilities. Regular dependency scanning helps:
- Identify known vulnerabilities (CVEs)
- Track outdated packages
- Prevent supply chain attacks
- Maintain security compliance

## Tools Used

### 1. npm audit
Built-in npm tool that checks for known vulnerabilities in dependencies.

### 2. Snyk (Optional)
Advanced vulnerability scanning with detailed remediation advice.

### 3. OWASP Dependency-Check (Optional)
Comprehensive dependency analysis tool.

## Quick Start

### Windows (PowerShell)
```powershell
.\security\dependency-check\check-dependencies.ps1
```

### Linux/Mac (Bash)
```bash
chmod +x security/dependency-check/check-dependencies.sh
./security/dependency-check/check-dependencies.sh
```

## Manual Checking

### Check Backend Dependencies
```bash
cd backend
npm audit
npm outdated
```

### Check Frontend Dependencies
```bash
cd frontend
npm audit
npm outdated
```

### Fix Vulnerabilities Automatically
```bash
# Try automatic fixes
npm audit fix

# Force major version updates (use with caution)
npm audit fix --force
```

### Update Specific Package
```bash
npm update <package-name>
npm install <package-name>@latest
```

## Understanding npm audit Output

### Severity Levels

**Critical (🔴)**
- Immediate attention required
- Can lead to system compromise
- Fix within 24 hours

**High (🟠)**
- Serious security issue
- Fix within 1 week
- May allow unauthorized access

**Moderate (🟡)**
- Medium risk vulnerability
- Fix within 1 month
- Could be exploited under specific conditions

**Low (🔵)**
- Minor security concern
- Fix in next release cycle
- Limited impact

**Info (ℹ️)**
- Informational only
- No immediate action required
- Review and plan updates

### Example Output
```
┌───────────────┬──────────────────────────────────────────────────────────────┐
│ High          │ Prototype Pollution                                          │
├───────────────┼──────────────────────────────────────────────────────────────┤
│ Package       │ lodash                                                       │
├───────────────┼──────────────────────────────────────────────────────────────┤
│ Patched in    │ >=4.17.19                                                    │
├───────────────┼──────────────────────────────────────────────────────────────┤
│ Dependency of │ express                                                      │
├───────────────┼──────────────────────────────────────────────────────────────┤
│ Path          │ express > lodash                                             │
├───────────────┼──────────────────────────────────────────────────────────────┤
│ More info     │ https://npmjs.com/advisories/1523                            │
└───────────────┴──────────────────────────────────────────────────────────────┘
```

## Reports Directory

All scan reports are saved to `./security/dependency-check/reports/`:
- `dependency-audit-TIMESTAMP.txt` - Audit results summary
- Contains vulnerability counts and recommendations

## Common Vulnerabilities in Dependencies

### Backend (Node.js/Express)
- ❌ **jsonwebtoken** - Algorithm confusion
- ❌ **mongoose** - Query injection
- ❌ **express** - HTTP pollution
- ❌ **multer** - File upload bypass
- ❌ **bcrypt** - Timing attacks

### Frontend (React/Vite)
- ❌ **react-scripts** - XSS vulnerabilities
- ❌ **axios** - SSRF vulnerabilities
- ❌ **lodash** - Prototype pollution
- ❌ **minimist** - Prototype pollution

## Remediation Workflow

### 1. Run Audit
```bash
npm audit
```

### 2. Review Vulnerabilities
- Check severity levels
- Read advisory details
- Understand impact on your app

### 3. Attempt Auto-Fix
```bash
npm audit fix
```

### 4. Manual Updates (if auto-fix fails)
```bash
# Update to specific version
npm install package@version

# Update package.json
npm update package
```

### 5. Test Application
```bash
# Run tests
npm test

# Start app and verify functionality
npm start
```

### 6. Re-run Audit
```bash
npm audit
```

### 7. Document Changes
- Update CHANGELOG.md
- Note any breaking changes
- Update documentation if API changes

## CI/CD Integration

### GitHub Actions
```yaml
name: Dependency Audit

on:
  schedule:
    - cron: '0 0 * * 0'  # Weekly on Sunday
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  audit:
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
      
      - name: Run npm audit (Backend)
        run: cd backend && npm audit --audit-level=moderate
      
      - name: Run npm audit (Frontend)
        run: cd frontend && npm audit --audit-level=moderate
      
      - name: Check for outdated packages
        run: |
          cd backend && npm outdated || true
          cd ../frontend && npm outdated || true
```

## Best Practices

### 1. Regular Scanning
- **Daily**: Automated CI/CD scans
- **Weekly**: Manual review of all dependencies
- **Monthly**: Update all packages to latest versions

### 2. Dependency Pinning
```json
{
  "dependencies": {
    "express": "4.18.2",  // Exact version
    "mongoose": "^7.0.0"   // Allow patch updates
  }
}
```

### 3. Use Package Lock
- Always commit `package-lock.json`
- Ensures consistent installs
- Helps track dependency changes

### 4. Monitor CVE Databases
- Subscribe to npm security advisories
- Follow security mailing lists
- Use tools like Snyk or WhiteSource

### 5. Review Before Updating
- Check changelogs
- Review breaking changes
- Test in staging environment

## Advanced Tools

### Snyk
```bash
# Install Snyk CLI
npm install -g snyk

# Authenticate
snyk auth

# Test for vulnerabilities
snyk test

# Monitor project
snyk monitor
```

### OWASP Dependency-Check
```bash
# Download from: https://owasp.org/www-project-dependency-check/

# Run scan
dependency-check --project "Shackles Symposium" --scan ./backend --scan ./frontend
```

### npm-check-updates
```bash
# Install
npm install -g npm-check-updates

# Check for updates
ncu

# Update package.json
ncu -u

# Install updates
npm install
```

## Handling False Positives

Sometimes vulnerabilities don't apply to your use case:

### 1. Review the Advisory
- Understand the attack vector
- Check if your code uses the vulnerable feature

### 2. Add to Exceptions (if safe)
Create `.nsprc` file:
```json
{
  "exceptions": [
    "https://npmjs.com/advisories/1234"
  ]
}
```

### 3. Document Decision
```markdown
## Known Issues

### Advisory 1234: Prototype Pollution in lodash
**Status**: Acknowledged
**Reason**: We don't use the vulnerable _.merge() function
**Mitigation**: Monitoring for updates, will upgrade in next major release
```

## Resources

- [npm audit documentation](https://docs.npmjs.com/cli/v8/commands/npm-audit)
- [Snyk Vulnerability Database](https://snyk.io/vuln/)
- [OWASP Dependency-Check](https://owasp.org/www-project-dependency-check/)
- [Node Security Working Group](https://github.com/nodejs/security-wg)
- [CVE Database](https://cve.mitre.org/)

## Emergency Response

If a critical vulnerability is discovered:

1. **Assess Impact** (15 min)
   - Is the vulnerable code used in production?
   - What's the attack vector?
   - Are systems currently compromised?

2. **Immediate Mitigation** (1 hour)
   - Block affected endpoints
   - Update firewall rules
   - Apply temporary patches

3. **Update Dependencies** (2-4 hours)
   - Update affected packages
   - Run full test suite
   - Deploy to staging

4. **Deploy Fix** (1 hour)
   - Deploy to production
   - Monitor for issues
   - Verify fix effectiveness

5. **Post-Incident** (1-2 days)
   - Document the incident
   - Update security policies
   - Improve monitoring
   - Conduct team review
