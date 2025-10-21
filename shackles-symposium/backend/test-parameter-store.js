/**
 * Test AWS Parameter Store Access
 * 
 * This script tests if your application can successfully
 * connect to AWS Parameter Store and retrieve secrets.
 * 
 * Run this BEFORE deploying to EC2 to verify setup.
 */

require('dotenv').config();
const { loadProductionSecrets, getParameter } = require('./src/services/parameterStore');

async function testParameterStore() {
  console.log('\n' + '='.repeat(70));
  console.log('🧪 Testing AWS Parameter Store Access');
  console.log('='.repeat(70) + '\n');

  try {
    // Test 1: Load all parameters
    console.log('Test 1: Loading all parameters from /shackles/prod...');
    const params = await loadProductionSecrets();
    console.log(`✅ Success! Loaded ${Object.keys(params).length} parameters\n`);

    // Test 2: Verify specific parameters (without showing values)
    console.log('Test 2: Verifying key parameters exist...');
    const requiredParams = [
      'MONGODB_URI',
      'JWT_SECRET',
      'EMAIL_PASSWORD',
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'REDIS_PASSWORD',
      'GOOGLE_PRIVATE_KEY'
    ];

    let allFound = true;
    for (const param of requiredParams) {
      if (process.env[param]) {
        console.log(`  ✅ ${param}: Found (${process.env[param].length} characters)`);
      } else {
        console.log(`  ❌ ${param}: Missing!`);
        allFound = false;
      }
    }

    if (allFound) {
      console.log('\n✅ All required parameters loaded successfully!\n');
      console.log('='.repeat(70));
      console.log('🎉 Parameter Store is configured correctly!');
      console.log('='.repeat(70) + '\n');
      console.log('Next steps:');
      console.log('  1. Commit and push your code changes');
      console.log('  2. Deploy to EC2 with IAM role attached');
      console.log('  3. Run this test on EC2 to verify access\n');
    } else {
      console.log('\n❌ Some parameters are missing!');
      console.log('\nPlease check:');
      console.log('  1. All parameters are created in AWS Parameter Store');
      console.log('  2. Parameter names match: /shackles/prod/parameter-name');
      console.log('  3. AWS credentials are configured (for local testing)\n');
    }

  } catch (error) {
    console.log('\n❌ Test Failed!\n');
    console.error('Error:', error.message);
    console.log('\nPossible issues:');
    console.log('  1. AWS credentials not configured');
    console.log('  2. IAM permissions missing (need ssm:GetParametersByPath)');
    console.log('  3. Parameters not created in Parameter Store');
    console.log('  4. Wrong AWS region (should be ap-south-1)\n');
    
    if (error.name === 'CredentialsProviderError') {
      console.log('💡 For local testing:');
      console.log('   aws configure');
      console.log('   # Enter your AWS Access Key and Secret Key\n');
    }
  }
}

// Run the test
testParameterStore();
