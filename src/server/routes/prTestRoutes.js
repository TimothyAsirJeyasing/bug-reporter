const express = require('express');
const router = express.Router();
const PRTester = require('../services/PRTester');
const { v4: uuidv4 } = require('uuid');

const testResults = new Map();

router.post('/test', async (req, res) => {
  try {
    const {
      prUrl,
      repository,
      prNumber,
      branch,
      bugId,
      testCommands
    } = req.body;

    if (!prUrl && (!repository || !prNumber)) {
      return res.status(400).json({ 
        error: 'Either prUrl or (repository and prNumber) are required' 
      });
    }

    const testId = uuidv4();
    const testConfig = {
      id: testId,
      prUrl,
      repository,
      prNumber,
      branch,
      bugId,
      testCommands: testCommands || [],
      status: 'queued',
      createdAt: new Date(),
      result: null
    };

    testResults.set(testId, testConfig);

    res.json({
      success: true,
      testId,
      message: 'PR test queued',
      statusUrl: `/api/pr-test/${testId}/status`
    });

    runPRTest(testId);

  } catch (error) {
    console.error('Error queueing PR test:', error);
    res.status(500).json({ error: 'Failed to queue PR test' });
  }
});

router.get('/:testId/status', (req, res) => {
  const { testId } = req.params;
  const testConfig = testResults.get(testId);

  if (!testConfig) {
    return res.status(404).json({ error: 'Test not found' });
  }

  res.json(testConfig);
});

router.get('/', (req, res) => {
  const allTests = Array.from(testResults.values());
  res.json({ tests: allTests, total: allTests.length });
});

async function runPRTest(testId) {
  const testConfig = testResults.get(testId);
  
  try {
    testConfig.status = 'running';
    
    const prTester = new PRTester();
    const result = await prTester.testPR(testConfig);
    
    testConfig.result = result;
    testConfig.status = result.success ? 'passed' : 'failed';
    testConfig.completedAt = new Date();

  } catch (error) {
    console.error('Error running PR test:', error);
    testConfig.status = 'error';
    testConfig.error = error.message;
  }

  testResults.set(testId, testConfig);
}

module.exports = router;
