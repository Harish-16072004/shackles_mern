#!/usr/bin/env pwsh

<#
.SYNOPSIS
    OWASP ZAP DAST Scan using Docker with host networking
.DESCRIPTION
    Runs ZAP scan with direct access to localhost
.EXAMPLE
    .\run-zap-simple.ps1
#>

Write-Host "OWASP ZAP Docker DAST Scan (Simplified)" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
try {
    docker version | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "Docker is not running"
    }
} catch {
    Write-Host "[ERROR] Docker is not running or not installed" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "[CHECK] Docker is running" -ForegroundColor Green
Write-Host ""

# Check if frontend is accessible
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001" -Method Head -TimeoutSec 5 -UseBasicParsing
    Write-Host "[CHECK] Frontend is running on http://localhost:3001" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Frontend is not accessible on http://localhost:3001" -ForegroundColor Red
    Write-Host "Please start your frontend: cd frontend && npm run dev" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Create reports directory
$ReportsDir = ".\security\dast\reports"
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$ReportName = "zap-report-$Timestamp.html"
$ReportPath = Join-Path (Resolve-Path $ReportsDir) $ReportName

Write-Host "[INFO] Starting ZAP baseline scan..." -ForegroundColor Cyan
Write-Host "[INFO] Target: http://localhost:3001" -ForegroundColor Cyan
Write-Host "[INFO] Report: $ReportName" -ForegroundColor Cyan
Write-Host ""
Write-Host "[WAIT] This will take 5-10 minutes..." -ForegroundColor Yellow
Write-Host "       You'll see scan progress below..." -ForegroundColor Gray
Write-Host ""

# Run ZAP scan with host network mode (Windows: use gateway.docker.internal)
docker run --rm `
    --add-host=host.docker.internal:host-gateway `
    -v "${ReportsDir}:/zap/wrk:rw" `
    ghcr.io/zaproxy/zaproxy:stable `
    zap-baseline.py `
    -t "http://host.docker.internal:3001" `
    -r $ReportName

$scanExitCode = $LASTEXITCODE

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "SCAN COMPLETE" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if report was created
if (Test-Path $ReportPath) {
    Write-Host "[SUCCESS] Security scan completed!" -ForegroundColor Green
    Write-Host "[REPORT] $ReportPath" -ForegroundColor Green
    Write-Host ""
    
    # Try to open the report
    try {
        Start-Process $ReportPath
        Write-Host "[INFO] Opening report in browser..." -ForegroundColor Cyan
    } catch {
        Write-Host "[INFO] Please open the report manually:" -ForegroundColor Yellow
        Write-Host "       $ReportPath" -ForegroundColor White
    }
    
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host "   1. Review the HTML report for vulnerabilities" -ForegroundColor White
    Write-Host "   2. Focus on HIGH and MEDIUM severity findings" -ForegroundColor White
    Write-Host "   3. Fix vulnerabilities in your code" -ForegroundColor White
    Write-Host "   4. Re-run scan to verify fixes" -ForegroundColor White
    Write-Host ""
    
    exit 0
} else {
    Write-Host "[ERROR] Report file was not generated" -ForegroundColor Red
    Write-Host ""
    Write-Host "Possible issues:" -ForegroundColor Yellow
    Write-Host "   - Frontend might not be running" -ForegroundColor White
    Write-Host "   - Docker networking issue" -ForegroundColor White
    Write-Host "   - Firewall blocking connections" -ForegroundColor White
    Write-Host ""
    Write-Host "Exit code: $scanExitCode" -ForegroundColor Gray
    exit 1
}
