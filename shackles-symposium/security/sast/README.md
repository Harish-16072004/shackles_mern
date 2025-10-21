# Static Application Security Testing (SAST)

## Overview
This directory contains configurations for static code analysis using SonarQube to identify security vulnerabilities, code smells, and bugs before deployment.

## Tools

### SonarQube
SonarQube is our primary SAST tool for continuous code quality inspection.

#### Setup

1. **Install SonarQube Scanner**
   ```bash
   npm install -g sonar-scanner
   ```

2. **Configure Environment Variables**
   Create a `.env` file in the project root:
   ```env
   SONAR_TOKEN=your_sonarqube_token
   SONAR_HOST_URL=http://localhost:9000  # or your SonarQube server URL
   ```

3. **Run Analysis**
   ```bash
   # From project root
   sonar-scanner -Dproject.settings=./security/sast/sonarqube.properties
   ```

#### What SonarQube Checks

- **Security Vulnerabilities**: SQL injection, XSS, authentication issues
- **Code Smells**: Poor coding practices, duplicated code
- **Bugs**: Potential runtime errors, logic errors
- **Code Coverage**: Test coverage metrics
- **Maintainability**: Technical debt, complexity metrics

#### Quality Gates

Our quality gates require:
- 0 vulnerabilities
- 0 bugs
- Code coverage > 80%
- Maintainability rating A
- Security rating A
- Duplicated code < 3%

## Running SAST Locally

```bash
# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Run tests with coverage
cd backend && npm run test:coverage
cd ../frontend && npm run test:coverage

# Run SonarQube analysis
sonar-scanner -Dproject.settings=./security/sast/sonarqube.properties
```

## CI/CD Integration

Add this to your GitHub Actions workflow:

```yaml
- name: SonarQube Scan
  uses: sonarsource/sonarqube-scan-action@master
  env:
    SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
    SONAR_HOST_URL: ${{ secrets.SONAR_HOST_URL }}
  with:
    projectBaseDir: .
    args: >
      -Dproject.settings=./security/sast/sonarqube.properties
```

## Common Issues Found

### Backend Security Issues
- ❌ Hardcoded secrets (use environment variables)
- ❌ SQL injection vulnerabilities (use parameterized queries)
- ❌ Missing input validation
- ❌ Weak password hashing (use bcrypt with salt rounds >= 10)
- ❌ Missing rate limiting on auth endpoints

### Frontend Security Issues
- ❌ XSS vulnerabilities (sanitize user input)
- ❌ Insecure storage of sensitive data
- ❌ Missing Content Security Policy headers
- ❌ Exposed API keys in client code

## Remediation Guidelines

1. **Fix High/Critical Issues First**: Address all security vulnerabilities
2. **Review Medium Issues**: Fix bugs and code smells
3. **Plan for Low Issues**: Technical debt and minor improvements
4. **Update Dependencies**: Keep all packages up to date
5. **Add Tests**: Increase code coverage to > 80%

## Resources

- [SonarQube Documentation](https://docs.sonarqube.org/)
- [JavaScript Security Rules](https://rules.sonarsource.com/javascript/type/Security%20Hotspot)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
