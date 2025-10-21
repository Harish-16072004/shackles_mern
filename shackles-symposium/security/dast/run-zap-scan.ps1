#!/usr/bin/env pwsh

<#
.SYNOPSIS
    OWASP ZAP DAST Scan Runner for Windows
.DESCRIPTION
    Automates dynamic application security testing using OWASP ZAP
.EXAMPLE
    .\run-zap-scan.ps1 -TargetUrl "http://localhost:3001"
#>

param(
    [string]$TargetUrl = "http://localhost:3001",
    [string]$ApiUrl = "http://localhost:5000",
    [string]$ZapPath = "C:\Program Files\OWASP\Zed Attack Proxy\zap.bat",
    [string]$ReportFormat = "html"
)

Write-Host "OWASP ZAP DAST Scan" -ForegroundColor Cyan
Write-Host "======================" -ForegroundColor Cyan
Write-Host ""

# Check if ZAP is installed
if (-not (Test-Path $ZapPath)) {
    Write-Host "[ERROR] OWASP ZAP not found at: $ZapPath" -ForegroundColor Red
    Write-Host ""
    Write-Host "Installation Options:" -ForegroundColor Yellow
    Write-Host "  1. Download from: https://www.zaproxy.org/download/" -ForegroundColor White
    Write-Host "  2. Install via Chocolatey: choco install zap" -ForegroundColor White
    Write-Host "  3. Use Docker (no installation): docker pull owasp/zap2docker-stable" -ForegroundColor White
    Write-Host ""
    Write-Host "Docker Quick Scan Command:" -ForegroundColor Cyan
    Write-Host "  docker run -v `${PWD}/security/dast/reports:/zap/wrk:rw -t owasp/zap2docker-stable zap-baseline.py -t http://host.docker.internal:3001 -r zap-report.html" -ForegroundColor Gray
    Write-Host ""
    exit 1
}

# Create reports directory
$ReportsDir = ".\security\dast\reports"
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$ReportPath = "$ReportsDir\zap-report-$Timestamp.$ReportFormat"

Write-Host "[INFO] Target URL: $TargetUrl" -ForegroundColor Green
Write-Host "[INFO] Report will be saved to: $ReportPath" -ForegroundColor Green
Write-Host ""

# Start ZAP in daemon mode and run baseline scan
Write-Host "[SCAN] Starting ZAP baseline scan..." -ForegroundColor Cyan
Write-Host "[WAIT] This may take 5-10 minutes..." -ForegroundColor Yellow
Write-Host ""

try {
    # ZAP Baseline Scan (quick scan for common vulnerabilities)
    & $ZapPath `
        -cmd `
        -quickurl $TargetUrl `
        -quickout $ReportPath `
        -quickprogress

    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "[SUCCESS] ZAP scan completed successfully!" -ForegroundColor Green
        Write-Host "[REPORT] Report saved to: $ReportPath" -ForegroundColor Green
        
        # Display summary
        Write-Host ""
        Write-Host "Next Steps:" -ForegroundColor Cyan
        Write-Host "   1. Open the HTML report: $ReportPath" -ForegroundColor White
        Write-Host "   2. Review all High and Medium severity alerts" -ForegroundColor White
        Write-Host "   3. Fix vulnerabilities in the codebase" -ForegroundColor White
        Write-Host "   4. Re-run the scan to verify fixes" -ForegroundColor White
        
        # Try to open the report automatically
        try {
            Start-Process $ReportPath
        } catch {
            Write-Host ""
            Write-Host "[INFO] Could not open report automatically. Please open it manually." -ForegroundColor Gray
        }
        
    } else {
        Write-Host ""
        Write-Host "[WARNING] ZAP scan completed with warnings (Exit code: $LASTEXITCODE)" -ForegroundColor Yellow
        Write-Host "[REPORT] Report saved to: $ReportPath" -ForegroundColor Green
    }

} catch {
    Write-Host ""
    Write-Host "[ERROR] Error during ZAP scan: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Security Recommendations:" -ForegroundColor Cyan
Write-Host "   * Review all CSRF protection mechanisms" -ForegroundColor White
Write-Host "   * Verify all authentication endpoints use HTTPS" -ForegroundColor White
Write-Host "   * Check for SQL injection vulnerabilities" -ForegroundColor White
Write-Host "   * Validate input sanitization on all forms" -ForegroundColor White
Write-Host "   * Ensure proper session management" -ForegroundColor White
Write-Host ""
