const express = require('express');
const router = express.Router();
const BugReproducer = require('../services/BugReproducer');
const FixFinder = require('../services/FixFinder');
const FixGenerator = require('../services/FixGenerator');
const { v4: uuidv4 } = require('uuid');

const bugReports = new Map();

router.post('/submit', async (req, res) => {
  try {
    const {
      title,
      description,
      stepsToReproduce,
      expectedBehavior,
      actualBehavior,
      environment,
      repository,
      branch,
      fileLocation
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ 
        error: 'Title and description are required' 
      });
    }

    const bugId = uuidv4();
    const bugReport = {
      id: bugId,
      title,
      description,
      stepsToReproduce,
      expectedBehavior,
      actualBehavior,
      environment,
      repository,
      branch,
      fileLocation,
      status: 'submitted',
      createdAt: new Date(),
      reproductionResult: null,
      existingFixes: [],
      suggestedFix: null
    };

    bugReports.set(bugId, bugReport);

    res.json({
      success: true,
      bugId,
      message: 'Bug report submitted. Processing...',
      statusUrl: `/api/bugs/${bugId}/status`
    });

    processBugReport(bugId);

  } catch (error) {
    console.error('Error submitting bug:', error);
    res.status(500).json({ error: 'Failed to submit bug report' });
  }
});

router.get('/:bugId/status', (req, res) => {
  const { bugId } = req.params;
  const bugReport = bugReports.get(bugId);

  if (!bugReport) {
    return res.status(404).json({ error: 'Bug report not found' });
  }

  res.json(bugReport);
});

router.get('/', (req, res) => {
  const allBugs = Array.from(bugReports.values());
  res.json({ bugs: allBugs, total: allBugs.length });
});

async function processBugReport(bugId) {
  const bugReport = bugReports.get(bugId);
  
  try {
    bugReport.status = 'reproducing';
    
    const reproducer = new BugReproducer();
    const reproductionResult = await reproducer.reproduce(bugReport);
    bugReport.reproductionResult = reproductionResult;

    if (reproductionResult.reproduced) {
      bugReport.status = 'searching-fixes';
      
      const fixFinder = new FixFinder();
      const existingFixes = await fixFinder.findFixes(bugReport);
      bugReport.existingFixes = existingFixes;

      if (existingFixes.length === 0) {
        bugReport.status = 'generating-fix';
        
        const fixGenerator = new FixGenerator();
        const suggestedFix = await fixGenerator.generateFix(bugReport);
        bugReport.suggestedFix = suggestedFix;
        bugReport.status = 'fix-generated';
      } else {
        bugReport.status = 'fixes-found';
      }
    } else {
      bugReport.status = 'reproduction-failed';
    }

  } catch (error) {
    console.error('Error processing bug report:', error);
    bugReport.status = 'error';
    bugReport.error = error.message;
  }

  bugReports.set(bugId, bugReport);
}

module.exports = router;
