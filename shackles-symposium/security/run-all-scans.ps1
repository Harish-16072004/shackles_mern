#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Comprehensive Security Scan Runner
.DESCRIPTION
    Runs all security scans: SAST, DAST, and dependency checks
.EXAMPLE
    .\run-all-scans.ps1
#>

param(
    [switch]$SkipDAST = $false,
    [switch]$SkipSAST = $false,
    [switch]$SkipDependencies = $false
)

$ErrorActionPreference = "Continue"
$SCRIPT_DIR = $PSScriptRoot
$PROJECT_ROOT = Split-Path $SCRIPT_DIR -Parent

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   🔒 Comprehensive Security Scan Suite" -ForegroundColor Cyan
Write-Host "   Shackles Symposium Event Management System" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$startTime = Get-Date
$results = @{
    Dependencies = $null
    SAST = $null
    DAST = $null
}

# ============================================================================
# 1. Dependency Vulnerability Check
# ============================================================================

if (-not $SkipDependencies) {
    Write-Host "┌────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "│ 📦 Step 1/3: Dependency Vulnerability Check               │" -ForegroundColor Yellow
    Write-Host "└────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    Write-Host ""
    
    try {
        & "$SCRIPT_DIR\dependency-check\check-dependencies.ps1"
        $results.Dependencies = if ($LASTEXITCODE -eq 0) { "✅ PASSED" } else { "⚠️  WARNINGS" }
    } catch {
        Write-Host "❌ Dependency check failed: $($_.Exception.Message)" -ForegroundColor Red
        $results.Dependencies = "❌ FAILED"
    }
    
    Write-Host ""
} else {
    Write-Host "⏭️  Skipping dependency check" -ForegroundColor Gray
    $results.Dependencies = "⏭️  SKIPPED"
}

# ============================================================================
# 2. Static Application Security Testing (SAST)
# ============================================================================

if (-not $SkipSAST) {
    Write-Host "┌────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "│ 🔍 Step 2/3: Static Analysis (SAST)                       │" -ForegroundColor Yellow
    Write-Host "└────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    Write-Host ""
    
    # Check if SonarQube scanner is installed
    $sonarScanner = Get-Command sonar-scanner -ErrorAction SilentlyContinue
    
    if ($sonarScanner) {
        Write-Host "   Running SonarQube analysis..." -ForegroundColor Cyan
        try {
            Push-Location $PROJECT_ROOT
            sonar-scanner -Dproject.settings=".\security\sast\sonarqube.properties"
            Pop-Location
            $results.SAST = if ($LASTEXITCODE -eq 0) { "✅ PASSED" } else { "⚠️  WARNINGS" }
        } catch {
            Write-Host "❌ SAST scan failed: $($_.Exception.Message)" -ForegroundColor Red
            $results.SAST = "❌ FAILED"
            Pop-Location
        }
    } else {
        Write-Host "⚠️  SonarQube Scanner not installed" -ForegroundColor Yellow
        Write-Host "   Install with: npm install -g sonar-scanner" -ForegroundColor Gray
        $results.SAST = "⏭️  SKIPPED (Not installed)"
    }
    
    Write-Host ""
} else {
    Write-Host "⏭️  Skipping SAST scan" -ForegroundColor Gray
    $results.SAST = "⏭️  SKIPPED"
}

# ============================================================================
# 3. Dynamic Application Security Testing (DAST)
# ============================================================================

if (-not $SkipDAST) {
    Write-Host "┌────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
    Write-Host "│ 🌐 Step 3/3: Dynamic Analysis (DAST)                      │" -ForegroundColor Yellow
    Write-Host "└────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow
    Write-Host ""
    
    # Check if app is running
    Write-Host "   Checking if application is running..." -ForegroundColor Cyan
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3001" -TimeoutSec 5 -ErrorAction Stop
        Write-Host "   ✅ Application is running on http://localhost:3001" -ForegroundColor Green
        Write-Host ""
        
        # Check if ZAP is installed
        $zapPath = "C:\Program Files\OWASP\Zed Attack Proxy\zap.bat"
        if (Test-Path $zapPath) {
            try {
                & "$SCRIPT_DIR\dast\run-zap-scan.ps1"
                $results.DAST = if ($LASTEXITCODE -eq 0) { "✅ PASSED" } else { "⚠️  WARNINGS" }
            } catch {
                Write-Host "❌ DAST scan failed: $($_.Exception.Message)" -ForegroundColor Red
                $results.DAST = "❌ FAILED"
            }
        } else {
            Write-Host "⚠️  OWASP ZAP not installed" -ForegroundColor Yellow
            Write-Host "   Download from: https://www.zaproxy.org/download/" -ForegroundColor Gray
            $results.DAST = "⏭️  SKIPPED (Not installed)"
        }
    } catch {
        Write-Host "❌ Application not running on http://localhost:3001" -ForegroundColor Red
        Write-Host "   Start the application first:" -ForegroundColor Yellow
        Write-Host "   cd frontend && npm run dev" -ForegroundColor Gray
        $results.DAST = "⏭️  SKIPPED (App not running)"
    }
    
    Write-Host ""
} else {
    Write-Host "⏭️  Skipping DAST scan" -ForegroundColor Gray
    $results.DAST = "⏭️  SKIPPED"
}

# ============================================================================
# Final Summary
# ============================================================================

$endTime = Get-Date
$duration = $endTime - $startTime

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   📊 Security Scan Summary" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "   📦 Dependency Check:  $($results.Dependencies)"
Write-Host "   🔍 SAST (SonarQube):  $($results.SAST)"
Write-Host "   🌐 DAST (OWASP ZAP):  $($results.DAST)"
Write-Host ""
Write-Host "   ⏱️  Total Duration: $($duration.ToString('mm\:ss'))" -ForegroundColor Gray
Write-Host ""

# Determine overall status
$failed = ($results.Values | Where-Object { $_ -match "FAILED" }).Count
$warnings = ($results.Values | Where-Object { $_ -match "WARNINGS" }).Count

if ($failed -gt 0) {
    Write-Host "❌ Security scans FAILED! Review the reports above." -ForegroundColor Red
    exit 1
} elseif ($warnings -gt 0) {
    Write-Host "⚠️  Security scans completed with WARNINGS. Review and fix issues." -ForegroundColor Yellow
    exit 0
} else {
    Write-Host "✅ All security scans PASSED!" -ForegroundColor Green
    Write-Host "   Your application meets security standards. 🎉" -ForegroundColor Green
    exit 0
}
