# Simple Redis Setup Script for Windows
# Downloads and installs Redis for local development

Write-Host "====================================" -ForegroundColor Cyan
Write-Host " Redis Local Setup for SHACKLES" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$redisVersion = "5.0.14.1"
$downloadUrl = "https://github.com/tporadowski/redis/releases/download/v$redisVersion/Redis-x64-$redisVersion.zip"
$installPath = "C:\Redis"
$zipFile = "$env:TEMP\Redis.zip"

# Step 1: Check existing installation
Write-Host "[1/6] Checking for existing Redis installation..." -ForegroundColor Yellow
if (Test-Path "$installPath\redis-server.exe") {
    Write-Host "[OK] Redis already installed at $installPath" -ForegroundColor Green
    Write-Host ""
    $response = Read-Host "Reinstall? (y/N)"
    if ($response -ne "y" -and $response -ne "Y") {
        Write-Host "Starting existing Redis..." -ForegroundColor Yellow
        Start-Process "$installPath\redis-server.exe"
        exit
    }
}

# Step 2: Create directory
Write-Host ""
Write-Host "[2/6] Creating installation directory..." -ForegroundColor Yellow
if (-not (Test-Path $installPath)) {
    New-Item -ItemType Directory -Path $installPath -Force | Out-Null
}
Write-Host "[OK] Directory ready: $installPath" -ForegroundColor Green

# Step 3: Download
Write-Host ""
Write-Host "[3/6] Downloading Redis $redisVersion..." -ForegroundColor Yellow
Write-Host "      URL: $downloadUrl" -ForegroundColor Gray
try {
    $ProgressPreference = 'SilentlyContinue'
    Invoke-WebRequest -Uri $downloadUrl -OutFile $zipFile
    Write-Host "[OK] Download completed!" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Download failed: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please download manually from:" -ForegroundColor Yellow
    Write-Host "https://github.com/tporadowski/redis/releases" -ForegroundColor Cyan
    exit 1
}

# Step 4: Extract
Write-Host ""
Write-Host "[4/6] Extracting Redis files..." -ForegroundColor Yellow
try {
    Expand-Archive -Path $zipFile -DestinationPath $installPath -Force
    Write-Host "[OK] Extraction completed!" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Extraction failed: $_" -ForegroundColor Red
    exit 1
}

# Step 5: Cleanup
Write-Host ""
Write-Host "[5/6] Cleaning up..." -ForegroundColor Yellow
Remove-Item $zipFile -Force -ErrorAction SilentlyContinue
Write-Host "[OK] Cleanup done!" -ForegroundColor Green

# Step 6: Complete
Write-Host ""
Write-Host "====================================" -ForegroundColor Green
Write-Host " Installation Complete!" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Location: $installPath" -ForegroundColor Cyan
Write-Host ""

# Start Redis
$startNow = Read-Host "Start Redis now? (Y/n)"
if ($startNow -ne "n" -and $startNow -ne "N") {
    Write-Host ""
    Write-Host "[6/6] Starting Redis server..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$installPath'; Write-Host 'Starting Redis Server...' -ForegroundColor Cyan; .\redis-server.exe"
    
    Start-Sleep -Seconds 2
    
    # Test
    Write-Host ""
    Write-Host "Testing connection..." -ForegroundColor Yellow
    $testResult = & "$installPath\redis-cli.exe" ping 2>&1
    if ($testResult -eq "PONG") {
        Write-Host "[OK] Redis is running!" -ForegroundColor Green
    } else {
        Write-Host "[WARN] Redis started but test failed" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "====================================" -ForegroundColor Cyan
    Write-Host " Next Steps:" -ForegroundColor Cyan
    Write-Host "====================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Update backend/.env:" -ForegroundColor Yellow
    Write-Host "   REDIS_HOST=localhost" -ForegroundColor White
    Write-Host "   REDIS_PORT=6379" -ForegroundColor White
    Write-Host "   REDIS_PASSWORD=" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Comment out AWS ElastiCache lines" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "3. Restart backend: npm run dev" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
