#!/usr/bin/env node

/**
 * OWASP ZAP API Integration Script
 * 
 * This script automates DAST scanning using OWASP ZAP (Zed Attack Proxy)
 * for the Shackles Symposium application.
 */

const ZapClient = require('zaproxy');

const ZAP_CONFIG = {
  apiKey: process.env.ZAP_API_KEY || 'changeme',
  proxy: {
    host: 'localhost',
    port: 8080
  },
  targetUrl: process.env.TARGET_URL || 'http://localhost:3001',
  apiUrl: process.env.API_TARGET_URL || 'http://localhost:5000'
};

const zaproxy = new ZapClient({
  apiKey: ZAP_CONFIG.apiKey,
  proxy: ZAP_CONFIG.proxy
});

async function runZapScan() {
  console.log('🔍 Starting OWASP ZAP DAST Scan...\n');
  
  try {
    // 1. Spider the application
    console.log('🕷️  Phase 1: Spidering application...');
    const spiderScanId = await zaproxy.spider.scan(ZAP_CONFIG.targetUrl);
    await waitForSpider(spiderScanId);
    console.log('✅ Spider completed\n');

    // 2. AJAX Spider for SPA
    console.log('🌐 Phase 2: AJAX Spider (React SPA)...');
    const ajaxSpiderId = await zaproxy.ajaxSpider.scan(ZAP_CONFIG.targetUrl);
    await waitForAjaxSpider();
    console.log('✅ AJAX Spider completed\n');

    // 3. Active Scan
    console.log('🔎 Phase 3: Active security scanning...');
    const activeScanId = await zaproxy.ascan.scan(ZAP_CONFIG.targetUrl);
    await waitForActiveScan(activeScanId);
    console.log('✅ Active scan completed\n');

    // 4. Generate Report
    console.log('📄 Phase 4: Generating reports...\n');
    await generateReports();

    // 5. Get Alerts Summary
    const alerts = await zaproxy.core.alerts(ZAP_CONFIG.targetUrl);
    displayAlertsSummary(alerts);

    console.log('\n✅ DAST scan completed successfully!');
    console.log(`📊 Reports saved to: ./security/dast/reports/\n`);

  } catch (error) {
    console.error('❌ Error during ZAP scan:', error.message);
    process.exit(1);
  }
}

async function waitForSpider(scanId) {
  let progress = 0;
  while (progress < 100) {
    await sleep(2000);
    const status = await zaproxy.spider.status(scanId);
    progress = parseInt(status);
    process.stdout.write(`\r   Progress: ${progress}%`);
  }
  console.log();
}

async function waitForAjaxSpider() {
  let status = 'running';
  while (status === 'running') {
    await sleep(2000);
    status = await zaproxy.ajaxSpider.status();
    process.stdout.write(`\r   Status: ${status}`);
  }
  console.log();
}

async function waitForActiveScan(scanId) {
  let progress = 0;
  while (progress < 100) {
    await sleep(5000);
    const status = await zaproxy.ascan.status(scanId);
    progress = parseInt(status);
    process.stdout.write(`\r   Progress: ${progress}%`);
  }
  console.log();
}

async function generateReports() {
  const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
  const reportsDir = './security/dast/reports';

  // HTML Report
  const htmlReport = await zaproxy.core.htmlreport();
  require('fs').writeFileSync(
    `${reportsDir}/zap-report-${timestamp}.html`,
    htmlReport
  );
  console.log(`   ✅ HTML report: zap-report-${timestamp}.html`);

  // XML Report
  const xmlReport = await zaproxy.core.xmlreport();
  require('fs').writeFileSync(
    `${reportsDir}/zap-report-${timestamp}.xml`,
    xmlReport
  );
  console.log(`   ✅ XML report: zap-report-${timestamp}.xml`);

  // JSON Report
  const jsonReport = await zaproxy.core.jsonreport();
  require('fs').writeFileSync(
    `${reportsDir}/zap-report-${timestamp}.json`,
    jsonReport
  );
  console.log(`   ✅ JSON report: zap-report-${timestamp}.json`);
}

function displayAlertsSummary(alerts) {
  const severityCounts = {
    High: 0,
    Medium: 0,
    Low: 0,
    Informational: 0
  };

  alerts.forEach(alert => {
    severityCounts[alert.risk] = (severityCounts[alert.risk] || 0) + 1;
  });

  console.log('\n📊 Alerts Summary:');
  console.log('==================');
  console.log(`🔴 High:          ${severityCounts.High || 0}`);
  console.log(`🟠 Medium:        ${severityCounts.Medium || 0}`);
  console.log(`🟡 Low:           ${severityCounts.Low || 0}`);
  console.log(`🔵 Informational: ${severityCounts.Informational || 0}`);
  console.log(`📝 Total:         ${alerts.length}`);

  if (severityCounts.High > 0) {
    console.log('\n⚠️  WARNING: High severity issues found! Review immediately.');
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the scan
runZapScan().catch(console.error);
