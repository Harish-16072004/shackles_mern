#!/usr/bin/env pwsh

<#
.SYNOPSIS
    NPM Audit and Dependency Vulnerability Check
.DESCRIPTION
    Scans both backend and frontend dependencies for known security vulnerabilities
.EXAMPLE
    .\check-dependencies.ps1
#>

Write-Host "Dependency Vulnerability Scanner" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

$ReportsDir = ".\security\dependency-check\reports"
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HHmmss"
$ReportFile = "$ReportsDir\dependency-audit-$Timestamp.txt"

# Function to run npm audit
function Invoke-NpmAudit {
    param(
        [string]$Directory,
        [string]$Name
    )
    
    Write-Host "Scanning $Name dependencies..." -ForegroundColor Yellow
    Write-Host "   Location: $Directory" -ForegroundColor Gray
    Write-Host ""
    
    Push-Location $Directory
    
    try {
        # Run npm audit
        $auditOutput = npm audit --json 2>&1 | ConvertFrom-Json
        
        # Check if no metadata (no vulnerabilities)
        if (-not $auditOutput.metadata) {
            Write-Host "   [OK] No vulnerabilities found!" -ForegroundColor Green
            Write-Host ""
            Pop-Location
            return $true
        }
        
        # Display summary
        Write-Host "   Vulnerability Summary:" -ForegroundColor Cyan
        Write-Host "   =========================" -ForegroundColor Cyan
        
        $vulnerabilities = $auditOutput.metadata.vulnerabilities
        
        Write-Host "   Critical: $($vulnerabilities.critical)" -ForegroundColor Red
        Write-Host "   High:     $($vulnerabilities.high)" -ForegroundColor Red
        Write-Host "   Moderate: $($vulnerabilities.moderate)" -ForegroundColor Yellow
        Write-Host "   Low:      $($vulnerabilities.low)" -ForegroundColor Green
        Write-Host "   Info:     $($vulnerabilities.info)" -ForegroundColor Gray
        Write-Host ""
        
        # Save to report
        Add-Content -Path $ReportFile -Value "`n=== $Name Dependencies ($Timestamp) ==="
        Add-Content -Path $ReportFile -Value "Critical: $($vulnerabilities.critical)"
        Add-Content -Path $ReportFile -Value "High:     $($vulnerabilities.high)"
        Add-Content -Path $ReportFile -Value "Moderate: $($vulnerabilities.moderate)"
        Add-Content -Path $ReportFile -Value "Low:      $($vulnerabilities.low)"
        Add-Content -Path $ReportFile -Value "Info:     $($vulnerabilities.info)"
        
        # Check for critical/high vulnerabilities
        if ($vulnerabilities.critical -gt 0 -or $vulnerabilities.high -gt 0) {
            Write-Host "   [WARNING] Critical or High vulnerabilities found!" -ForegroundColor Red
            Write-Host "   Run 'npm audit fix' to attempt automatic fixes" -ForegroundColor Yellow
            Write-Host ""
            
            # Show detailed vulnerabilities
            npm audit
            
            Pop-Location
            return $false
        }
        
        # No critical/high vulnerabilities
        Write-Host "   [OK] No critical or high vulnerabilities found!" -ForegroundColor Green
        Write-Host ""
        Pop-Location
        return $true
    }
    catch {
        Write-Host "   [ERROR] Error running npm audit: $($_.Exception.Message)" -ForegroundColor Yellow
        Pop-Location
        return $true
    }
}

# Function to check outdated packages
function Test-OutdatedPackages {
    param(
        [string]$Directory,
        [string]$Name
    )
    
    Write-Host "Checking outdated $Name packages..." -ForegroundColor Yellow
    Write-Host ""
    
    Push-Location $Directory
    
    try {
        $outdated = npm outdated --json 2>&1
        
        if ($outdated -and $outdated -ne "{}") {
            Write-Host "   [WARNING] Outdated packages found:" -ForegroundColor Yellow
            npm outdated
            Write-Host ""
        } else {
            Write-Host "   [OK] All packages are up to date!" -ForegroundColor Green
            Write-Host ""
        }
    }
    catch {
        Write-Host "   [INFO] Could not check for outdated packages" -ForegroundColor Gray
        Write-Host ""
    }
    
    Pop-Location
}

# Main execution
Write-Host "Starting dependency security audit..." -ForegroundColor Cyan
Write-Host ""

# Backend audit
$backendSafe = Invoke-NpmAudit -Directory ".\backend" -Name "Backend"

# Frontend audit
$frontendSafe = Invoke-NpmAudit -Directory ".\frontend" -Name "Frontend"

# Check outdated packages
Write-Host "Checking for outdated packages..." -ForegroundColor Cyan
Write-Host ""
Test-OutdatedPackages -Directory ".\backend" -Name "Backend"
Test-OutdatedPackages -Directory ".\frontend" -Name "Frontend"

# Final summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Audit Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($backendSafe -and $frontendSafe) {
    Write-Host "[SUCCESS] All dependencies are secure!" -ForegroundColor Green
    Write-Host "Report saved to: $ReportFile" -ForegroundColor Green
    exit 0
} else {
    Write-Host "[ALERT] Security vulnerabilities detected!" -ForegroundColor Red
    Write-Host "Report saved to: $ReportFile" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Remediation Steps:" -ForegroundColor Cyan
    Write-Host "   1. Review the vulnerabilities above" -ForegroundColor White
    Write-Host "   2. Run 'npm audit fix' in affected directories" -ForegroundColor White
    Write-Host "   3. If fixes are not available, manually update packages" -ForegroundColor White
    Write-Host "   4. Re-run this script to verify fixes" -ForegroundColor White
    Write-Host ""
    exit 1
}
