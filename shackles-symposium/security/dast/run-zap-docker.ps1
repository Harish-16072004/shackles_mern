#!/usr/bin/env pwsh

<#
.SYNOPSIS
    OWASP ZAP DAST Scan using Docker (No Installation Required)
.DESCRIPTION
    Runs dynamic security testing using OWASP ZAP Docker container
.EXAMPLE
    .\run-zap-docker.ps1
#>

param(
    [string]$TargetUrl = "http://host.docker.internal:3001",
    [string]$ScanType = "baseline"  # baseline, full, or api
)

Write-Host "OWASP ZAP Docker DAST Scan" -ForegroundColor Cyan
Write-Host "===========================" -ForegroundColor Cyan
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

# Create reports directory
$ReportsDir = ".\security\dast\reports"
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$ReportName = "zap-docker-report-$Timestamp.html"
$ReportPath = Join-Path $ReportsDir $ReportName

Write-Host "[INFO] Scan Type: $ScanType" -ForegroundColor Cyan
Write-Host "[INFO] Target URL: $TargetUrl" -ForegroundColor Cyan
Write-Host "[INFO] Report: $ReportName" -ForegroundColor Cyan
Write-Host ""

# Pull ZAP Docker image if not present
Write-Host "[DOCKER] Checking for OWASP ZAP Docker image..." -ForegroundColor Yellow
docker pull ghcr.io/zaproxy/zaproxy:stable 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "[DOCKER] Image ready" -ForegroundColor Green
} else {
    Write-Host "[WARNING] Could not pull latest image, using cached version" -ForegroundColor Yellow
}
Write-Host ""

# Run the scan
Write-Host "[SCAN] Starting ZAP $ScanType scan..." -ForegroundColor Cyan
Write-Host "[WAIT] This may take 5-15 minutes depending on your application..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Scan Progress:" -ForegroundColor Gray
Write-Host "===============" -ForegroundColor Gray

try {
    switch ($ScanType) {
        "baseline" {
            # Quick scan for common vulnerabilities (5-10 minutes)
            docker run --rm `
                -v "${PWD}/security/dast/reports:/zap/wrk:rw" `
                -t ghcr.io/zaproxy/zaproxy:stable `
                zap-baseline.py `
                -t $TargetUrl `
                -r $ReportName `
                -I
        }
        "full" {
            # Comprehensive scan including active attacks (30-60 minutes)
            docker run --rm `
                -v "${PWD}/security/dast/reports:/zap/wrk:rw" `
                -t ghcr.io/zaproxy/zaproxy:stable `
                zap-full-scan.py `
                -t $TargetUrl `
                -r $ReportName `
                -I
        }
        "api" {
            # API-specific scan (requires OpenAPI spec)
            Write-Host "[ERROR] API scan requires OpenAPI specification file" -ForegroundColor Red
            Write-Host "Usage: docker run --rm -v `${PWD}:/zap/wrk:rw -t owasp/zap2docker-stable zap-api-scan.py -t http://api-url -f openapi.json" -ForegroundColor Yellow
            exit 1
        }
        default {
            Write-Host "[ERROR] Invalid scan type: $ScanType" -ForegroundColor Red
            Write-Host "Valid options: baseline, full, api" -ForegroundColor Yellow
            exit 1
        }
    }

    Write-Host ""
    Write-Host "===============" -ForegroundColor Gray
    Write-Host ""

    # Check if report was created
    if (Test-Path $ReportPath) {
        Write-Host "[SUCCESS] ZAP scan completed!" -ForegroundColor Green
        Write-Host "[REPORT] Report saved to: $ReportPath" -ForegroundColor Green
        Write-Host ""
        
        # Display summary
        Write-Host "Next Steps:" -ForegroundColor Cyan
        Write-Host "   1. Open the HTML report: $ReportPath" -ForegroundColor White
        Write-Host "   2. Review all High and Medium severity alerts" -ForegroundColor White
        Write-Host "   3. Fix vulnerabilities in the codebase" -ForegroundColor White
        Write-Host "   4. Re-run the scan to verify fixes" -ForegroundColor White
        Write-Host ""
        
        # Try to open the report
        Write-Host "Opening report in browser..." -ForegroundColor Cyan
        Start-Process $ReportPath
        
    } else {
        Write-Host "[WARNING] Scan completed but report file not found" -ForegroundColor Yellow
        Write-Host "Check the Docker output above for any errors" -ForegroundColor Yellow
    }

} catch {
    Write-Host ""
    Write-Host "[ERROR] Error during ZAP scan: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Security Scan Summary:" -ForegroundColor Cyan
Write-Host "======================" -ForegroundColor Cyan
Write-Host "The ZAP scan checks for:" -ForegroundColor White
Write-Host "   * SQL Injection vulnerabilities" -ForegroundColor Gray
Write-Host "   * Cross-Site Scripting (XSS)" -ForegroundColor Gray
Write-Host "   * CSRF token validation" -ForegroundColor Gray
Write-Host "   * Authentication bypass" -ForegroundColor Gray
Write-Host "   * Session management issues" -ForegroundColor Gray
Write-Host "   * Insecure HTTP headers" -ForegroundColor Gray
Write-Host "   * Path traversal attacks" -ForegroundColor Gray
Write-Host ""
Write-Host "Report Location: $ReportPath" -ForegroundColor Cyan
Write-Host ""
