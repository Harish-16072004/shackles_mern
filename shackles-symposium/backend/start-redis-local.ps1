# Redis Local Setup Script for Windows
# Run this script to download and start Redis with password protection

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "  REDIS LOCAL SETUP FOR SHACKLES 2025" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$redisVersion = "5.0.14.1"
$redisZipUrl = "https://github.com/tporadowski/redis/releases/download/v$redisVersion/Redis-x64-$redisVersion.zip"
$redisFolder = "$PWD\redis-local"
$redisZipFile = "$redisFolder\redis.zip"

# Step 1: Create Redis folder
Write-Host "[1/5] Creating Redis folder..." -ForegroundColor Yellow
if (-not (Test-Path $redisFolder)) {
    New-Item -ItemType Directory -Path $redisFolder | Out-Null
    Write-Host "  Created: $redisFolder" -ForegroundColor Green
} else {
    Write-Host "  Folder already exists" -ForegroundColor Gray
}

# Step 2: Download Redis
Write-Host ""
Write-Host "[2/5] Downloading Redis $redisVersion..." -ForegroundColor Yellow
if (-not (Test-Path "$redisFolder\redis-server.exe")) {
    try {
        $ProgressPreference = 'SilentlyContinue'
        Invoke-WebRequest -Uri $redisZipUrl -OutFile $redisZipFile -UseBasicParsing
        Write-Host "  Downloaded successfully" -ForegroundColor Green
    } catch {
        Write-Host "  Error downloading Redis: $_" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  Redis already downloaded" -ForegroundColor Gray
}

# Step 3: Extract Redis
Write-Host ""
Write-Host "[3/5] Extracting Redis..." -ForegroundColor Yellow
if (-not (Test-Path "$redisFolder\redis-server.exe")) {
    try {
        Expand-Archive -Path $redisZipFile -DestinationPath $redisFolder -Force
        Remove-Item $redisZipFile
        Write-Host "  Extracted successfully" -ForegroundColor Green
    } catch {
        Write-Host "  Error extracting: $_" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "  Already extracted" -ForegroundColor Gray
}

# Step 4: Copy configuration file
Write-Host ""
Write-Host "[4/5] Setting up Redis configuration..." -ForegroundColor Yellow
if (Test-Path "redis.windows.conf") {
    Copy-Item "redis.windows.conf" "$redisFolder\redis.windows.conf" -Force
    Write-Host "  Configuration file copied" -ForegroundColor Green
} else {
    Write-Host "  Warning: redis.windows.conf not found, creating default..." -ForegroundColor Yellow
    
    $defaultConfig = @"
# Redis Configuration
bind 127.0.0.1
port 6379
requirepass shackles_redis_2025
save 900 1
save 300 10
save 60 10000
maxmemory 256mb
maxmemory-policy allkeys-lru
appendonly yes
"@
    Set-Content -Path "$redisFolder\redis.windows.conf" -Value $defaultConfig
    Write-Host "  Default configuration created" -ForegroundColor Green
}

# Step 5: Start Redis server
Write-Host ""
Write-Host "[5/5] Starting Redis server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "  REDIS SERVER STARTING" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "  Host: localhost" -ForegroundColor White
Write-Host "  Port: 6379" -ForegroundColor White
Write-Host "  Password: Check redis.windows.conf" -ForegroundColor White
Write-Host ""
Write-Host "  Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Start Redis with configuration file
Set-Location $redisFolder
.\redis-server.exe redis.windows.conf
