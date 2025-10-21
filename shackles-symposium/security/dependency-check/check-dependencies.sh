#!/bin/bash

# Dependency Vulnerability Checker for Linux/Mac
# Scans npm dependencies for security vulnerabilities

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
REPORTS_DIR="$SCRIPT_DIR/reports"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🔍 Dependency Vulnerability Scanner${NC}"
echo -e "${CYAN}====================================${NC}"
echo ""

# Create reports directory
mkdir -p "$REPORTS_DIR"

TIMESTAMP=$(date +"%Y-%m-%d_%H%M%S")
REPORT_FILE="$REPORTS_DIR/dependency-audit-$TIMESTAMP.txt"

# Function to run npm audit
run_npm_audit() {
    local dir=$1
    local name=$2
    
    echo -e "${YELLOW}📦 Scanning $name dependencies...${NC}"
    echo -e "   Location: $dir"
    echo ""
    
    cd "$dir"
    
    # Run npm audit and capture JSON output
    audit_output=$(npm audit --json 2>&1 || true)
    
    # Parse vulnerabilities
    critical=$(echo "$audit_output" | jq -r '.metadata.vulnerabilities.critical // 0')
    high=$(echo "$audit_output" | jq -r '.metadata.vulnerabilities.high // 0')
    moderate=$(echo "$audit_output" | jq -r '.metadata.vulnerabilities.moderate // 0')
    low=$(echo "$audit_output" | jq -r '.metadata.vulnerabilities.low // 0')
    info=$(echo "$audit_output" | jq -r '.metadata.vulnerabilities.info // 0')
    
    # Display summary
    echo -e "   ${CYAN}📊 Vulnerability Summary:${NC}"
    echo -e "   ${CYAN}=========================${NC}"
    echo -e "   ${RED}🔴 Critical: $critical${NC}"
    echo -e "   ${RED}🟠 High:     $high${NC}"
    echo -e "   ${YELLOW}🟡 Moderate: $moderate${NC}"
    echo -e "   ${GREEN}🔵 Low:      $low${NC}"
    echo -e "   ℹ️  Info:     $info"
    echo ""
    
    # Save to report
    {
        echo ""
        echo "=== $name Dependencies ($TIMESTAMP) ==="
        echo "Critical: $critical"
        echo "High:     $high"
        echo "Moderate: $moderate"
        echo "Low:      $low"
        echo "Info:     $info"
    } >> "$REPORT_FILE"
    
    # Check for critical/high vulnerabilities
    if [ "$critical" -gt 0 ] || [ "$high" -gt 0 ]; then
        echo -e "   ${RED}⚠️  WARNING: Critical or High vulnerabilities found!${NC}"
        echo -e "   ${YELLOW}👉 Run 'npm audit fix' to attempt automatic fixes${NC}"
        echo ""
        npm audit
        echo ""
        return 1
    else
        echo -e "   ${GREEN}✅ No critical or high vulnerabilities found!${NC}"
        echo ""
        return 0
    fi
    
    cd "$PROJECT_ROOT"
}

# Function to check outdated packages
check_outdated() {
    local dir=$1
    local name=$2
    
    echo -e "${YELLOW}📦 Checking outdated $name packages...${NC}"
    echo ""
    
    cd "$dir"
    
    if npm outdated; then
        echo -e "   ${GREEN}✅ All packages are up to date!${NC}"
    else
        echo -e "   ${YELLOW}⚠️  Some packages are outdated${NC}"
    fi
    echo ""
    
    cd "$PROJECT_ROOT"
}

# Main execution
echo -e "${CYAN}🚀 Starting dependency security audit...${NC}"
echo ""

backend_safe=true
frontend_safe=true

# Backend audit
if ! run_npm_audit "$PROJECT_ROOT/backend" "Backend"; then
    backend_safe=false
fi

# Frontend audit
if ! run_npm_audit "$PROJECT_ROOT/frontend" "Frontend"; then
    frontend_safe=false
fi

# Check outdated packages
echo -e "${CYAN}📊 Checking for outdated packages...${NC}"
echo ""
check_outdated "$PROJECT_ROOT/backend" "Backend"
check_outdated "$PROJECT_ROOT/frontend" "Frontend"

# Final summary
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}📋 Audit Complete!${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

if [ "$backend_safe" = true ] && [ "$frontend_safe" = true ]; then
    echo -e "${GREEN}✅ All dependencies are secure!${NC}"
    echo -e "${GREEN}📄 Report saved to: $REPORT_FILE${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Security vulnerabilities detected!${NC}"
    echo -e "${YELLOW}📄 Report saved to: $REPORT_FILE${NC}"
    echo ""
    echo -e "${CYAN}🔧 Remediation Steps:${NC}"
    echo "   1. Review the vulnerabilities above"
    echo "   2. Run 'npm audit fix' in affected directories"
    echo "   3. If fixes aren't available, manually update packages"
    echo "   4. Re-run this script to verify fixes"
    echo ""
    exit 1
fi
