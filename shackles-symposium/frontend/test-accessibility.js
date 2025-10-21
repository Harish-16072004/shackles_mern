/**
 * Accessibility Testing Script
 * 
 * This script uses axe-core to perform automated accessibility testing
 * on the Shackles Symposium frontend application.
 * 
 * Tests WCAG 2.1 Level AA compliance
 * 
 * Usage: node test-accessibility.js
 */

/* eslint-env node */

import { AxePuppeteer } from '@axe-core/puppeteer';
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Configuration
const config = {
  baseUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  outputDir: path.join(__dirname, 'accessibility-reports'),
  wcagLevel: 'wcag2aa', // WCAG 2.1 Level AA
  timeout: 30000
};

// Pages to test
const pagesToTest = [
  { name: 'Home', path: '/' },
  { name: 'Events', path: '/events' },
  { name: 'Technical Events', path: '/events/technical' },
  { name: 'Non-Technical Events', path: '/events/non-technical' },
  { name: 'Special Events', path: '/events/special' },
  { name: 'Workshops', path: '/workshops' },
  { name: 'Accommodation', path: '/accommodation' },
  { name: 'Team', path: '/team' },
  { name: 'Contact', path: '/contact' },
  { name: 'Login', path: '/login' },
  { name: 'Register', path: '/register' },
  { name: 'Terms and Conditions', path: '/terms-and-conditions' }
];

// Create output directory if it doesn't exist
if (!fs.existsSync(config.outputDir)) {
  fs.mkdirSync(config.outputDir, { recursive: true });
}

/**
 * Print colored text to console
 */
function printColor(text, color = 'reset') {
  console.log(`${colors[color]}${text}${colors.reset}`);
}

/**
 * Print section header
 */
function printHeader(text) {
  console.log('\n' + '='.repeat(80));
  printColor(text, 'bright');
  console.log('='.repeat(80) + '\n');
}

/**
 * Print test results summary
 */
function printSummary(results) {
  const total = results.length;
  const passed = results.filter(r => r.violations === 0).length;
  const failed = total - passed;
  const totalViolations = results.reduce((sum, r) => sum + r.violations, 0);
  
  printHeader('ACCESSIBILITY AUDIT SUMMARY');
  
  console.log(`${colors.bright}Pages Tested:${colors.reset} ${total}`);
  console.log(`${colors.green}✓ Passed:${colors.reset} ${passed}`);
  console.log(`${colors.red}✗ Failed:${colors.reset} ${failed}`);
  console.log(`${colors.yellow}⚠ Total Violations:${colors.reset} ${totalViolations}`);
  
  if (failed > 0) {
    console.log(`\n${colors.yellow}Pages with violations:${colors.reset}`);
    results.filter(r => r.violations > 0).forEach(r => {
      console.log(`  ${colors.red}✗${colors.reset} ${r.page}: ${r.violations} violation(s)`);
    });
  }
  
  console.log('\n' + '='.repeat(80) + '\n');
}

/**
 * Test a single page for accessibility violations
 */
async function testPage(browser, page) {
  printColor(`\n📄 Testing: ${page.name} (${page.path})`, 'cyan');
  
  const browserPage = await browser.newPage();
  
  try {
    // Navigate to page
    const url = `${config.baseUrl}${page.path}`;
    await browserPage.goto(url, { waitUntil: 'networkidle0', timeout: config.timeout });
    
    // Wait a bit for any dynamic content to load
    await browserPage.waitForTimeout(2000);
    
    // Run axe accessibility tests
    const results = await new AxePuppeteer(browserPage)
      .withTags([config.wcagLevel])
      .analyze();
    
    // Process results
    const violations = results.violations || [];
    const passes = results.passes || [];
    const incomplete = results.incomplete || [];
    
    console.log(`  ${colors.green}✓ Passes:${colors.reset} ${passes.length}`);
    console.log(`  ${colors.red}✗ Violations:${colors.reset} ${violations.length}`);
    console.log(`  ${colors.yellow}⚠ Incomplete:${colors.reset} ${incomplete.length}`);
    
    // Print violations
    if (violations.length > 0) {
      console.log(`\n  ${colors.red}Violations:${colors.reset}`);
      violations.forEach((violation, index) => {
        console.log(`\n    ${index + 1}. ${colors.yellow}${violation.id}${colors.reset} - ${violation.impact.toUpperCase()}`);
        console.log(`       ${violation.description}`);
        console.log(`       ${colors.blue}Help:${colors.reset} ${violation.helpUrl}`);
        console.log(`       ${colors.magenta}Affected elements:${colors.reset} ${violation.nodes.length}`);
        
        // Show first 3 affected elements
        violation.nodes.slice(0, 3).forEach((node, nodeIndex) => {
          console.log(`         ${nodeIndex + 1}. ${node.html.substring(0, 100)}${node.html.length > 100 ? '...' : ''}`);
          if (node.failureSummary) {
            console.log(`            ${colors.yellow}Issue:${colors.reset} ${node.failureSummary.split('\n')[0]}`);
          }
        });
        
        if (violation.nodes.length > 3) {
          console.log(`         ... and ${violation.nodes.length - 3} more`);
        }
      });
    }
    
    // Save detailed report to file
    const reportPath = path.join(config.outputDir, `${page.name.toLowerCase().replace(/\s+/g, '-')}.json`);
    fs.writeFileSync(reportPath, JSON.stringify({
      page: page.name,
      url: url,
      timestamp: new Date().toISOString(),
      summary: {
        passes: passes.length,
        violations: violations.length,
        incomplete: incomplete.length
      },
      violations: violations,
      passes: passes,
      incomplete: incomplete
    }, null, 2));
    
    console.log(`  ${colors.blue}📁 Report saved:${colors.reset} ${reportPath}`);
    
    return {
      page: page.name,
      path: page.path,
      violations: violations.length,
      passes: passes.length,
      incomplete: incomplete.length,
      details: violations
    };
    
  } catch (error) {
    console.error(`  ${colors.red}Error testing ${page.name}:${colors.reset} ${error.message}`);
    return {
      page: page.name,
      path: page.path,
      violations: -1,
      error: error.message
    };
  } finally {
    await browserPage.close();
  }
}

/**
 * Generate HTML report
 */
function generateHTMLReport(results) {
  const totalViolations = results.reduce((sum, r) => sum + (r.violations > 0 ? r.violations : 0), 0);
  const passed = results.filter(r => r.violations === 0).length;
  const failed = results.filter(r => r.violations > 0).length;
  
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Accessibility Audit Report - Shackles Symposium</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      line-height: 1.6;
      color: #333;
      background: #f5f5f5;
      padding: 20px;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      padding: 40px;
    }
    
    .header {
      text-align: center;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 3px solid #6a1b9a;
    }
    
    h1 {
      color: #6a1b9a;
      font-size: 2.5em;
      margin-bottom: 10px;
    }
    
    .subtitle {
      color: #666;
      font-size: 1.1em;
    }
    
    .timestamp {
      color: #999;
      font-size: 0.9em;
      margin-top: 10px;
    }
    
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    
    .summary-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
    }
    
    .summary-card.success {
      background: linear-gradient(135deg, #48bb78 0%, #2d9558 100%);
    }
    
    .summary-card.warning {
      background: linear-gradient(135deg, #f6ad55 0%, #dd9933 100%);
    }
    
    .summary-card.error {
      background: linear-gradient(135deg, #fc8181 0%, #dd4444 100%);
    }
    
    .summary-value {
      font-size: 3em;
      font-weight: bold;
      margin: 10px 0;
    }
    
    .summary-label {
      font-size: 1em;
      opacity: 0.9;
    }
    
    .results {
      margin-top: 40px;
    }
    
    .page-result {
      background: #f9f9f9;
      border-left: 4px solid #ddd;
      padding: 20px;
      margin-bottom: 20px;
      border-radius: 4px;
    }
    
    .page-result.pass {
      border-left-color: #48bb78;
    }
    
    .page-result.fail {
      border-left-color: #fc8181;
    }
    
    .page-name {
      font-size: 1.5em;
      font-weight: bold;
      margin-bottom: 10px;
    }
    
    .page-path {
      color: #666;
      font-family: monospace;
      font-size: 0.9em;
      margin-bottom: 15px;
    }
    
    .metrics {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }
    
    .metric {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    
    .metric-icon {
      font-size: 1.2em;
    }
    
    .violation-list {
      margin-top: 20px;
      padding-left: 20px;
    }
    
    .violation-item {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      padding: 15px;
      margin-bottom: 15px;
    }
    
    .violation-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 10px;
    }
    
    .violation-id {
      font-weight: bold;
      color: #6a1b9a;
    }
    
    .violation-impact {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.85em;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .impact-critical {
      background: #fc8181;
      color: white;
    }
    
    .impact-serious {
      background: #f6ad55;
      color: white;
    }
    
    .impact-moderate {
      background: #fbd38d;
      color: #333;
    }
    
    .impact-minor {
      background: #bee3f8;
      color: #333;
    }
    
    .violation-description {
      color: #555;
      margin: 10px 0;
    }
    
    .violation-help {
      color: #666;
      font-size: 0.9em;
    }
    
    .violation-help a {
      color: #6a1b9a;
      text-decoration: none;
    }
    
    .violation-help a:hover {
      text-decoration: underline;
    }
    
    .affected-count {
      color: #999;
      font-size: 0.9em;
      margin-top: 10px;
    }
    
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 2px solid #eee;
      text-align: center;
      color: #999;
    }
    
    @media print {
      body {
        background: white;
        padding: 0;
      }
      
      .container {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>♿ Accessibility Audit Report</h1>
      <div class="subtitle">Shackles Symposium - WCAG 2.1 Level AA</div>
      <div class="timestamp">Generated: ${new Date().toLocaleString()}</div>
    </div>
    
    <div class="summary">
      <div class="summary-card">
        <div class="summary-label">Pages Tested</div>
        <div class="summary-value">${results.length}</div>
      </div>
      
      <div class="summary-card success">
        <div class="summary-label">✓ Passed</div>
        <div class="summary-value">${passed}</div>
      </div>
      
      <div class="summary-card error">
        <div class="summary-label">✗ Failed</div>
        <div class="summary-value">${failed}</div>
      </div>
      
      <div class="summary-card warning">
        <div class="summary-label">⚠ Total Violations</div>
        <div class="summary-value">${totalViolations}</div>
      </div>
    </div>
    
    <div class="results">
      <h2 style="margin-bottom: 20px; color: #6a1b9a;">Page Results</h2>
      
      ${results.map(result => `
        <div class="page-result ${result.violations === 0 ? 'pass' : 'fail'}">
          <div class="page-name">${result.violations === 0 ? '✓' : '✗'} ${result.page}</div>
          <div class="page-path">${result.path}</div>
          
          <div class="metrics">
            <div class="metric">
              <span class="metric-icon">✓</span>
              <span>Passes: ${result.passes || 0}</span>
            </div>
            <div class="metric">
              <span class="metric-icon">✗</span>
              <span>Violations: ${result.violations || 0}</span>
            </div>
            <div class="metric">
              <span class="metric-icon">⚠</span>
              <span>Incomplete: ${result.incomplete || 0}</span>
            </div>
          </div>
          
          ${result.details && result.details.length > 0 ? `
            <div class="violation-list">
              <h3 style="margin-bottom: 15px; color: #fc8181;">Violations Found:</h3>
              ${result.details.map(violation => `
                <div class="violation-item">
                  <div class="violation-header">
                    <span class="violation-id">${violation.id}</span>
                    <span class="violation-impact impact-${violation.impact}">${violation.impact}</span>
                  </div>
                  <div class="violation-description">${violation.description}</div>
                  <div class="violation-help">
                    <strong>Help:</strong> <a href="${violation.helpUrl}" target="_blank">${violation.helpUrl}</a>
                  </div>
                  <div class="affected-count">Affected elements: ${violation.nodes.length}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>
    
    <div class="footer">
      <p>Report generated by axe-core accessibility testing engine</p>
      <p>WCAG 2.1 Level AA compliance check</p>
    </div>
  </div>
</body>
</html>
  `;
  
  const reportPath = path.join(config.outputDir, 'accessibility-report.html');
  fs.writeFileSync(reportPath, html);
  
  printColor(`\n📊 HTML Report generated: ${reportPath}`, 'green');
  return reportPath;
}

/**
 * Main test runner
 */
async function runAccessibilityTests() {
  printHeader('ACCESSIBILITY AUDIT - SHACKLES SYMPOSIUM');
  
  console.log(`${colors.bright}Configuration:${colors.reset}`);
  console.log(`  Base URL: ${colors.cyan}${config.baseUrl}${colors.reset}`);
  console.log(`  WCAG Level: ${colors.cyan}${config.wcagLevel}${colors.reset}`);
  console.log(`  Pages to test: ${colors.cyan}${pagesToTest.length}${colors.reset}`);
  console.log(`  Output directory: ${colors.cyan}${config.outputDir}${colors.reset}`);
  
  printColor('\n🚀 Starting tests...', 'yellow');
  
  let browser;
  const results = [];
  
  try {
    // Launch browser
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    // Test each page
    for (const page of pagesToTest) {
      const result = await testPage(browser, page);
      results.push(result);
    }
    
    // Print summary
    printSummary(results);
    
    // Generate HTML report
    const htmlReportPath = generateHTMLReport(results);
    
    // Print final status
    const totalViolations = results.reduce((sum, r) => sum + (r.violations > 0 ? r.violations : 0), 0);
    
    if (totalViolations === 0) {
      printColor('\n✅ SUCCESS: No accessibility violations found!', 'green');
    } else {
      printColor(`\n⚠️  WARNING: ${totalViolations} accessibility violation(s) found.`, 'yellow');
      printColor('Please review the reports and fix the issues.', 'yellow');
    }
    
    printColor(`\n📂 All reports saved to: ${config.outputDir}`, 'blue');
    printColor(`📊 Open ${htmlReportPath} in your browser to view the full report.`, 'blue');
    
  } catch (error) {
    printColor(`\n❌ ERROR: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Run tests
printColor('Starting Accessibility Audit...', 'bright');
printColor('Make sure the frontend dev server is running at ' + config.baseUrl, 'yellow');
printColor('Waiting 5 seconds before starting tests...\n', 'yellow');

setTimeout(() => {
  runAccessibilityTests()
    .then(() => {
      printColor('\n✅ Accessibility audit complete!', 'green');
      process.exit(0);
    })
    .catch(error => {
      printColor(`\n❌ Audit failed: ${error.message}`, 'red');
      console.error(error);
      process.exit(1);
    });
}, 5000);
