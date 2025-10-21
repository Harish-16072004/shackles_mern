# DAST Scan - Quick Start Guide (Docker Method)

## ✅ What You Need
- ✅ Docker Desktop (INSTALLED)
- ✅ Frontend running on http://localhost:3001 (RUNNING)
- ✅ ZAP Docker scripts (READY)

## 🚀 Run DAST Scan Now

### Quick Baseline Scan (5-10 minutes)
```powershell
cd "C:\Users\Harish J\Desktop\shackles-master\shackles-symposium"
.\security\dast\run-zap-docker.ps1
```

### Full Comprehensive Scan (30-60 minutes)
```powershell
.\security\dast\run-zap-docker.ps1 -ScanType full
```

## 📊 What Happens

1. **Docker pulls ZAP image** (~300MB, one-time download)
2. **Scans your running app** (frontend at localhost:3001)
3. **Tests for vulnerabilities:**
   - SQL Injection
   - Cross-Site Scripting (XSS)
   - CSRF token issues
   - Authentication bypass
   - Session management
   - Insecure headers

4. **Generates HTML report** in `security/dast/reports/`
5. **Opens report in browser** automatically

## 🎯 Current Status

**Ready to scan!** Your frontend is running and Docker is installed.

Just run:
```powershell
.\security\dast\run-zap-docker.ps1
```

## 📁 Reports Location

All scan reports are saved to:
```
security/dast/reports/zap-docker-report-TIMESTAMP.html
```

## ⚠️ Note

**Important:** Make sure your frontend is running before scanning:
```powershell
cd frontend
npm run dev
```

Then in another terminal:
```powershell
cd ..
.\security\dast\run-zap-docker.ps1
```

## 🔧 Troubleshooting

**If Docker Desktop is not running:**
```
[ERROR] Docker is not running or not installed
```
**Solution:** Start Docker Desktop from the Start menu

**If frontend is not running:**
```
Connection refused to http://host.docker.internal:3001
```
**Solution:** Start frontend: `cd frontend && npm run dev`

## 📖 More Info

See full DAST documentation: `security/dast/README.md`
