const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testSystem() {
  console.log('🧪 Testing Bug Reporter System\n');

  try {
    console.log('1️⃣  Testing Health Check...');
    const healthCheck = await axios.get('http://localhost:3000/health');
    console.log('✅ Health:', healthCheck.data.message);
    console.log('');

    console.log('2️⃣  Submitting Test Bug...');
    const bugResponse = await axios.post(`${API_URL}/bugs/submit`, {
      title: 'Test Bug - Automated Test',
      description: 'This is an automated test bug to verify the system works',
      repository: 'https://github.com/facebook/react',
      stepsToReproduce: ['Step 1: Install', 'Step 2: Run', 'Step 3: Test'],
      expectedBehavior: 'Should work correctly',
      actualBehavior: 'Does not work as expected'
    });

    const bugId = bugResponse.data.bugId;
    console.log('✅ Bug submitted with ID:', bugId);
    console.log('');

    console.log('3️⃣  Waiting for bug processing (10 seconds)...');
    await sleep(10000);

    console.log('4️⃣  Checking Bug Status...');
    const statusResponse = await axios.get(`${API_URL}/bugs/${bugId}/status`);
    console.log('✅ Bug Status:', statusResponse.data.status);
    console.log('   Title:', statusResponse.data.title);
    if (statusResponse.data.reproductionResult) {
      console.log('   Reproduced:', statusResponse.data.reproductionResult.reproduced);
    }
    if (statusResponse.data.suggestedFix) {
      console.log('   Fix Strategy:', statusResponse.data.suggestedFix.strategy);
    }
    console.log('');

    console.log('5️⃣  Listing All Bugs...');
    const allBugsResponse = await axios.get(`${API_URL}/bugs`);
    console.log('✅ Total bugs in system:', allBugsResponse.data.total);
    console.log('');

    console.log('6️⃣  Testing PR Test Submission...');
    const prTestResponse = await axios.post(`${API_URL}/pr-test/test`, {
      prUrl: 'https://github.com/facebook/react/pull/1',
      repository: 'https://github.com/facebook/react',
      prNumber: 1,
      bugId: bugId,
      testCommands: ['echo "Test command"']
    });

    const testId = prTestResponse.data.testId;
    console.log('✅ PR test queued with ID:', testId);
    console.log('');

    console.log('7️⃣  Waiting for test execution (5 seconds)...');
    await sleep(5000);

    console.log('8️⃣  Checking Test Status...');
    const testStatusResponse = await axios.get(`${API_URL}/pr-test/${testId}/status`);
    console.log('✅ Test Status:', testStatusResponse.data.status);
    console.log('');

    console.log('9️⃣  Testing Webhook Registration...');
    const webhookResponse = await axios.post(`${API_URL}/webhooks/register`, {
      url: 'https://webhook.site/test',
      events: ['bug_submitted', 'fix_generated'],
      secret: 'test-secret'
    });
    console.log('✅ Webhook registered:', webhookResponse.data.subscriptionId);
    console.log('');

    console.log('🔟 Listing All Webhooks...');
    const webhooksResponse = await axios.get(`${API_URL}/webhooks`);
    console.log('✅ Total webhooks:', webhooksResponse.data.total);
    console.log('');

    console.log('═══════════════════════════════════════');
    console.log('✅ ALL TESTS PASSED!');
    console.log('═══════════════════════════════════════');
    console.log('');
    console.log('📊 Summary:');
    console.log(`   - Bugs submitted: 1`);
    console.log(`   - Bug ID: ${bugId}`);
    console.log(`   - PR tests queued: 1`);
    console.log(`   - Test ID: ${testId}`);
    console.log(`   - Webhooks registered: 1`);
    console.log('');
    console.log('🎉 Bug Reporter System is working correctly!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
    process.exit(1);
  }
}

if (require.main === module) {
  console.log('Starting tests...');
  console.log('Make sure the server is running on http://localhost:3000\n');
  testSystem();
}

module.exports = testSystem;
