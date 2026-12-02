# Integration Examples

## Example 1: GitHub Actions Workflow

Automatically test PRs when they are opened:

```yaml
# .github/workflows/bug-reporter-test.yml
name: Test PR with Bug Reporter

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  test-pr:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Bug Reporter Test
        run: |
          curl -X POST ${{ secrets.BUG_REPORTER_URL }}/api/pr-test/test \
            -H "Content-Type: application/json" \
            -d '{
              "prUrl": "${{ github.event.pull_request.html_url }}",
              "repository": "${{ github.repository }}",
              "prNumber": ${{ github.event.pull_request.number }}
            }'
```

---

## Example 2: Express.js Integration

Integrate bug reporting into your Express application:

```javascript
const express = require('express');
const axios = require('axios');

const app = express();
const BUG_REPORTER_API = process.env.BUG_REPORTER_URL || 'http://localhost:3000/api';

app.post('/report-bug', async (req, res) => {
  try {
    const { title, description, steps } = req.body;
    
    const response = await axios.post(`${BUG_REPORTER_API}/bugs/submit`, {
      title,
      description,
      stepsToReproduce: steps,
      environment: req.headers['user-agent'],
      repository: 'https://github.com/your/repo'
    });

    res.json({
      success: true,
      bugId: response.data.bugId,
      message: 'Bug report submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/bug-status/:bugId', async (req, res) => {
  try {
    const { bugId } = req.params;
    const response = await axios.get(`${BUG_REPORTER_API}/bugs/${bugId}/status`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(4000, () => {
  console.log('App running on port 4000');
});
```

---

## Example 3: React Frontend Integration

Add bug reporting to your React application:

```javascript
import React, { useState } from 'react';
import axios from 'axios';

const BugReporter = () => {
  const [bug, setBug] = useState({
    title: '',
    description: '',
    steps: []
  });
  const [bugId, setBugId] = useState(null);
  const [status, setStatus] = useState(null);

  const API_URL = 'http://localhost:3000/api';

  const submitBug = async (e) => {
    e.preventDefault();
    
    try {
      const response = await axios.post(`${API_URL}/bugs/submit`, {
        title: bug.title,
        description: bug.description,
        stepsToReproduce: bug.steps,
        environment: navigator.userAgent,
        repository: 'https://github.com/your/repo'
      });

      setBugId(response.data.bugId);
      pollStatus(response.data.bugId);
    } catch (error) {
      console.error('Failed to submit bug:', error);
    }
  };

  const pollStatus = async (id) => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_URL}/bugs/${id}/status`);
        setStatus(response.data);

        if (['fix-generated', 'fixes-found', 'error'].includes(response.data.status)) {
          clearInterval(interval);
        }
      } catch (error) {
        clearInterval(interval);
      }
    }, 5000);
  };

  return (
    <div className="bug-reporter">
      <h2>Report a Bug</h2>
      
      <form onSubmit={submitBug}>
        <input
          type="text"
          placeholder="Bug Title"
          value={bug.title}
          onChange={(e) => setBug({...bug, title: e.target.value})}
        />
        
        <textarea
          placeholder="Description"
          value={bug.description}
          onChange={(e) => setBug({...bug, description: e.target.value})}
        />
        
        <button type="submit">Submit Bug</button>
      </form>

      {bugId && (
        <div className="bug-status">
          <h3>Bug ID: {bugId}</h3>
          {status && (
            <div>
              <p>Status: {status.status}</p>
              {status.suggestedFix && (
                <div>
                  <h4>Suggested Fix:</h4>
                  <p>{status.suggestedFix.fix.description}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BugReporter;
```

---

## Example 4: Slack Bot Integration

Notify your team on Slack when bugs are processed:

```javascript
const { WebClient } = require('@slack/web-api');
const express = require('express');

const app = express();
const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

app.use(express.json());

app.post('/webhook/bug-reporter', async (req, res) => {
  const { event, data } = req.body;

  let message = '';

  switch(event) {
    case 'bug_submitted':
      message = `🐛 New bug reported: *${data.title}*\nBug ID: ${data.bugId}`;
      break;
    
    case 'fix_generated':
      message = `✅ Fix generated for bug: *${data.title}*\nStrategy: ${data.suggestedFix.strategy}\nConfidence: ${(data.suggestedFix.confidence * 100).toFixed(0)}%`;
      break;
    
    case 'pr_tested':
      const emoji = data.result.success ? '✅' : '❌';
      message = `${emoji} PR #${data.prNumber} tested\nResult: ${data.result.success ? 'Passed' : 'Failed'}`;
      break;
  }

  if (message) {
    await slack.chat.postMessage({
      channel: '#bugs',
      text: message
    });
  }

  res.sendStatus(200);
});

app.listen(5000, () => {
  console.log('Slack webhook server running on port 5000');
});
```

---

## Example 5: CLI Tool

Create a command-line tool to interact with the Bug Reporter:

```javascript
#!/usr/bin/env node

const axios = require('axios');
const readline = require('readline');

const API_URL = process.env.BUG_REPORTER_URL || 'http://localhost:3000/api';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise(resolve => rl.question(query, resolve));

async function submitBug() {
  console.log('=== Submit Bug Report ===\n');

  const title = await question('Title: ');
  const description = await question('Description: ');
  const repository = await question('Repository URL: ');

  try {
    const response = await axios.post(`${API_URL}/bugs/submit`, {
      title,
      description,
      repository
    });

    console.log('\n✅ Bug submitted successfully!');
    console.log(`Bug ID: ${response.data.bugId}`);
    console.log(`Track status: bug-reporter status ${response.data.bugId}`);
  } catch (error) {
    console.error('\n❌ Failed to submit bug:', error.message);
  }

  rl.close();
}

async function checkStatus(bugId) {
  try {
    const response = await axios.get(`${API_URL}/bugs/${bugId}/status`);
    const bug = response.data;

    console.log('\n=== Bug Status ===');
    console.log(`Title: ${bug.title}`);
    console.log(`Status: ${bug.status}`);
    
    if (bug.suggestedFix) {
      console.log('\n=== Suggested Fix ===');
      console.log(`Strategy: ${bug.suggestedFix.strategy}`);
      console.log(`Description: ${bug.suggestedFix.fix.description}`);
      console.log(`Confidence: ${(bug.suggestedFix.confidence * 100).toFixed(0)}%`);
    }

    if (bug.existingFixes && bug.existingFixes.length > 0) {
      console.log('\n=== Existing Fixes ===');
      bug.existingFixes.forEach((fix, i) => {
        console.log(`${i + 1}. ${fix.title}`);
        console.log(`   ${fix.url}`);
      });
    }
  } catch (error) {
    console.error('❌ Failed to fetch status:', error.message);
  }
}

const command = process.argv[2];
const arg = process.argv[3];

switch(command) {
  case 'submit':
    submitBug();
    break;
  case 'status':
    if (!arg) {
      console.error('Please provide a bug ID');
      process.exit(1);
    }
    checkStatus(arg);
    break;
  default:
    console.log('Usage:');
    console.log('  bug-reporter submit          - Submit a new bug');
    console.log('  bug-reporter status <bug-id> - Check bug status');
    process.exit(1);
}
```

Save as `bug-reporter` and make executable:
```bash
chmod +x bug-reporter
./bug-reporter submit
./bug-reporter status <bug-id>
```

---

## Example 6: Python Integration

Use the Bug Reporter from Python applications:

```python
import requests
import time

class BugReporter:
    def __init__(self, api_url='http://localhost:3000/api'):
        self.api_url = api_url
    
    def submit_bug(self, title, description, repository=None, steps=None):
        """Submit a bug report"""
        data = {
            'title': title,
            'description': description,
            'repository': repository,
            'stepsToReproduce': steps or []
        }
        
        response = requests.post(f'{self.api_url}/bugs/submit', json=data)
        response.raise_for_status()
        
        result = response.json()
        return result['bugId']
    
    def get_bug_status(self, bug_id):
        """Get bug status"""
        response = requests.get(f'{self.api_url}/bugs/{bug_id}/status')
        response.raise_for_status()
        return response.json()
    
    def wait_for_processing(self, bug_id, max_wait=300):
        """Wait for bug processing to complete"""
        start_time = time.time()
        final_statuses = ['fix-generated', 'fixes-found', 'error', 'reproduction-failed']
        
        while time.time() - start_time < max_wait:
            status = self.get_bug_status(bug_id)
            
            print(f"Status: {status['status']}")
            
            if status['status'] in final_statuses:
                return status
            
            time.sleep(5)
        
        raise TimeoutError('Processing timeout')
    
    def test_pr(self, pr_url, repository, pr_number):
        """Test a pull request"""
        data = {
            'prUrl': pr_url,
            'repository': repository,
            'prNumber': pr_number
        }
        
        response = requests.post(f'{self.api_url}/pr-test/test', json=data)
        response.raise_for_status()
        
        result = response.json()
        return result['testId']
    
    def get_test_status(self, test_id):
        """Get PR test status"""
        response = requests.get(f'{self.api_url}/pr-test/{test_id}/status')
        response.raise_for_status()
        return response.json()

# Usage example
if __name__ == '__main__':
    reporter = BugReporter()
    
    # Submit a bug
    bug_id = reporter.submit_bug(
        title='Login fails with valid credentials',
        description='Users cannot log in even with correct username and password',
        repository='https://github.com/user/repo',
        steps=['npm install', 'npm start', 'Enter valid credentials', 'Click login']
    )
    
    print(f'Bug submitted: {bug_id}')
    
    # Wait for processing
    result = reporter.wait_for_processing(bug_id)
    
    print(f'Final status: {result["status"]}')
    
    if result.get('suggestedFix'):
        print(f'Fix suggested: {result["suggestedFix"]["fix"]["description"]}')
```

---

## Example 7: Automated Daily Report

Generate daily reports of all bugs and tests:

```javascript
const axios = require('axios');
const nodemailer = require('nodemailer');

const API_URL = 'http://localhost:3000/api';

async function generateDailyReport() {
  const bugs = await axios.get(`${API_URL}/bugs`);
  const tests = await axios.get(`${API_URL}/pr-test`);

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const recentBugs = bugs.data.bugs.filter(b => 
    new Date(b.createdAt) > yesterday
  );

  const recentTests = tests.data.tests.filter(t => 
    new Date(t.createdAt) > yesterday
  );

  const passedTests = recentTests.filter(t => t.status === 'passed').length;
  const failedTests = recentTests.filter(t => t.status === 'failed').length;

  const report = `
    Daily Bug Reporter Report
    ========================
    
    Bugs Submitted: ${recentBugs.length}
    - Fix Generated: ${recentBugs.filter(b => b.status === 'fix-generated').length}
    - Fixes Found: ${recentBugs.filter(b => b.status === 'fixes-found').length}
    - In Progress: ${recentBugs.filter(b => !['fix-generated', 'fixes-found', 'error'].includes(b.status)).length}
    
    PR Tests: ${recentTests.length}
    - Passed: ${passedTests}
    - Failed: ${failedTests}
    - In Progress: ${recentTests.length - passedTests - failedTests}
  `;

  const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: 'bug-reporter@yourcompany.com',
    to: 'team@yourcompany.com',
    subject: 'Daily Bug Reporter Summary',
    text: report
  });

  console.log('Daily report sent');
}

generateDailyReport().catch(console.error);
```

Run daily with cron:
```
0 9 * * * /usr/bin/node /path/to/daily-report.js
```
