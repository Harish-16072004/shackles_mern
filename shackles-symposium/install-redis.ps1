# Redis Quick Setup for Windows
# This script installs Redis locally for development

Write-Host "🚀 Installing Redis for Shackles Symposium..." -ForegroundColor Cyan
Write-Host ""

# Check if Chocolatey is installed
if (!(Get-Command choco -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Chocolatey not found. Installing Chocolatey first..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Run this command in an ADMIN PowerShell:" -ForegroundColor Red
    Write-Host 'Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString("https://community.chocolatey.org/install.ps1"))' -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Then run this script again!" -ForegroundColor Cyan
    exit 1
}

Write-Host "✅ Chocolatey found!" -ForegroundColor Green
Write-Host ""

# Install Redis
Write-Host "📦 Installing Redis..." -ForegroundColor Cyan
choco install redis-64 -y

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Redis installed successfully!" -ForegroundColor Green
    Write-Host ""
    
    # Start Redis
    Write-Host "🔄 Starting Redis server..." -ForegroundColor Cyan
    Start-Process redis-server -WindowStyle Hidden
    Start-Sleep -Seconds 2
    
    # Test Redis
    Write-Host "🧪 Testing Redis connection..." -ForegroundColor Cyan
    $testResult = redis-cli ping
    
    if ($testResult -eq "PONG") {
        Write-Host "✅ Redis is running!" -ForegroundColor Green
        Write-Host ""
        Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host "  🎉 REDIS SETUP COMPLETE!" -ForegroundColor Green
        Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
        Write-Host ""
        Write-Host "Redis Status:" -ForegroundColor Cyan
        Write-Host "  Host: localhost" -ForegroundColor White
        Write-Host "  Port: 6379" -ForegroundColor White
        Write-Host "  Status: Running ✅" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next Steps:" -ForegroundColor Yellow
        Write-Host "  1. Restart your backend: npm run dev" -ForegroundColor White
        Write-Host "  2. Look for: '✅ Redis Client: Ready'" -ForegroundColor White
        Write-Host "  3. Test caching: GET /api/v1/events" -ForegroundColor White
        Write-Host ""
        Write-Host "Redis CLI Commands:" -ForegroundColor Yellow
        Write-Host "  redis-cli ping          # Test connection" -ForegroundColor White
        Write-Host "  redis-cli KEYS *        # View all keys" -ForegroundColor White
        Write-Host "  redis-cli MONITOR       # Watch commands" -ForegroundColor White
        Write-Host "  redis-cli FLUSHDB       # Clear cache" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host "⚠️  Redis installed but not responding" -ForegroundColor Yellow
        Write-Host "Try running: redis-server" -ForegroundColor White
    }
} else {
    Write-Host "❌ Redis installation failed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Alternative Method:" -ForegroundColor Yellow
    Write-Host "  1. Download: https://github.com/microsoftarchive/redis/releases" -ForegroundColor White
    Write-Host "  2. Install Redis-x64-3.2.100.msi" -ForegroundColor White
    Write-Host "  3. Redis will run as Windows Service" -ForegroundColor White
}

Write-Host ""
Write-Host "Need AWS ElastiCache? See: REDIS_IMPLEMENTATION.md" -ForegroundColor Cyan
Write-Host ""
