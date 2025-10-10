# 🚀 Automated Redis Setup Script for Windows
# This script downloads and sets up Redis for local development

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  🚀 SHACKLES 2025 - Local Redis Setup" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""

# Configuration
$redisVersion = "5.0.14.1"
$downloadUrl = "https://github.com/tporadowski/redis/releases/download/v$redisVersion/Redis-x64-$redisVersion.zip"
$installPath = "C:\Redis"
$zipFile = "$env:TEMP\Redis.zip"

# Step 1: Check if Redis is already installed
Write-Host "🔍 Checking for existing Redis installation..." -ForegroundColor Yellow
if (Test-Path "$installPath\redis-server.exe") {
    Write-Host "✅ Redis already installed at $installPath" -ForegroundColor Green
    $response = Read-Host "Do you want to reinstall? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Skipping installation..." -ForegroundColor Yellow
        Start-Process "$installPath\redis-server.exe"
        exit
    }
}

# Step 2: Create installation directory
Write-Host ""
Write-Host "📁 Creating installation directory..." -ForegroundColor Yellow
if (-not (Test-Path $installPath)) {
    New-Item -ItemType Directory -Path $installPath -Force | Out-Null
    Write-Host "✅ Created directory: $installPath" -ForegroundColor Green
} else {
    Write-Host "✅ Directory exists: $installPath" -ForegroundColor Green
}

# Step 3: Download Redis
Write-Host ""
Write-Host "⬇️  Downloading Redis $redisVersion..." -ForegroundColor Yellow
Write-Host "   URL: $downloadUrl" -ForegroundColor Gray
try {
    # Use .NET WebClient for better progress display
    $webClient = New-Object System.Net.WebClient
    $webClient.DownloadFile($downloadUrl, $zipFile)
    Write-Host "✅ Download completed!" -ForegroundColor Green
} catch {
    Write-Host "❌ Download failed: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please download manually from:" -ForegroundColor Yellow
    Write-Host "https://github.com/tporadowski/redis/releases" -ForegroundColor Cyan
    exit 1
}

# Step 4: Extract Redis
Write-Host ""
Write-Host "📦 Extracting Redis files..." -ForegroundColor Yellow
try {
    Expand-Archive -Path $zipFile -DestinationPath $installPath -Force
    Write-Host "✅ Extraction completed!" -ForegroundColor Green
} catch {
    Write-Host "❌ Extraction failed: $_" -ForegroundColor Red
    exit 1
}

# Step 5: Clean up
Write-Host ""
Write-Host "🧹 Cleaning up temporary files..." -ForegroundColor Yellow
Remove-Item $zipFile -Force
Write-Host "✅ Cleanup completed!" -ForegroundColor Green

# Step 6: Add to PATH (optional)
Write-Host ""
$addToPath = Read-Host "Do you want to add Redis to PATH? (Y/n)"
if ($addToPath -ne "n" -and $addToPath -ne "N") {
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if ($currentPath -notlike "*$installPath*") {
        [Environment]::SetEnvironmentVariable("Path", $currentPath + ";" + $installPath, "User")
        Write-Host "[OK] Added to PATH! (Restart terminal to use redis-cli globally)" -ForegroundColor Green
    } else {
        Write-Host "[OK] Already in PATH!" -ForegroundColor Green
    }
}

# Step 7: Test Redis
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  ✅ Redis Installation Complete!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "📍 Installation location: $installPath" -ForegroundColor Cyan
Write-Host ""
Write-Host "To start Redis server, run:" -ForegroundColor Yellow
Write-Host "  cd $installPath" -ForegroundColor White
Write-Host "  .\redis-server.exe" -ForegroundColor White
Write-Host ""

# Ask if user wants to start Redis now
$startNow = Read-Host "Do you want to start Redis now? (Y/n)"
if ($startNow -ne "n" -and $startNow -ne "N") {
    Write-Host ""
    Write-Host "🚀 Starting Redis server..." -ForegroundColor Green
    Write-Host ""
    
    # Start Redis in a new window
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$installPath'; .\redis-server.exe"
    
    # Wait a moment for Redis to start
    Start-Sleep -Seconds 3
    
    # Test connection
    Write-Host "🧪 Testing Redis connection..." -ForegroundColor Yellow
    $testResult = & "$installPath\redis-cli.exe" ping 2>&1
    if ($testResult -eq "PONG") {
        Write-Host "✅ Redis is running and responding!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "1. Update your backend/.env file:" -ForegroundColor Yellow
        Write-Host "   REDIS_HOST=localhost" -ForegroundColor White
        Write-Host "   REDIS_PORT=6379" -ForegroundColor White
        Write-Host "   REDIS_PASSWORD=" -ForegroundColor White
        Write-Host "   # REDIS_TLS=false" -ForegroundColor Gray
        Write-Host ""
        Write-Host "2. Comment out AWS ElastiCache settings" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "3. Restart your backend:" -ForegroundColor Yellow
        Write-Host "   npm run dev" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host "⚠️  Redis started but connection test failed" -ForegroundColor Yellow
        Write-Host "   Please check the Redis window for errors" -ForegroundColor Gray
    }
} else {
    Write-Host ""
    Write-Host "Manual start instructions:" -ForegroundColor Cyan
    Write-Host "1. Open PowerShell" -ForegroundColor Yellow
    Write-Host "2. cd $installPath" -ForegroundColor White
    Write-Host "3. .\redis-server.exe" -ForegroundColor White
    Write-Host ""
}

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "  📚 For more help, see REDIS_LOCAL_SETUP.md" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
