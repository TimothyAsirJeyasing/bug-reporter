# Usage Guide - Bug Reporter System

## Quick Start

### 1. Installation

```bash
cd bug-reporter-system
npm install
```

### 2. Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit the `.env` file with your settings.

### 3. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 4. Access the Web Interface

Open your browser and navigate to:
```
http://localhost:3000/api/../client/index.html
```

Or serve the client folder separately.

---

## Usage Scenarios

### Scenario 1: Submit a Bug Report

1. **Via Web Interface:**
   - Open the web interface
   - Fill in the bug details (title, description, etc.)
   - Add steps to reproduce
   - Submit the form
   - You'll receive a Bug ID to track progress

2. **Via API:**

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Login button not working",
    "description": "The login button does not respond to clicks",
    "repository": "https://github.com/user/repo",
    "stepsToReproduce": ["npm install", "npm start", "Click login button"],
    "expectedBehavior": "Should navigate to dashboard",
    "actualBehavior": "Nothing happens"
  }'
```

### Scenario 2: Test a Pull Request

When you have a PR that claims to fix a bug:

1. **Via Web Interface:**
   - Go to "Test PR" tab
   - Enter PR URL and details
   - Submit for testing
   - Track test progress with Test ID

2. **Via API:**

```bash
curl -X POST http://localhost:3000/api/pr-test/test \
  -H "Content-Type: application/json" \
  -d '{
    "prUrl": "https://github.com/user/repo/pull/123",
    "repository": "https://github.com/user/repo",
    "prNumber": 123,
    "bugId": "original-bug-id"
  }'
```

### Scenario 3: Integrate with Your Server

#### Register Webhook

```bash
curl -X POST http://localhost:3000/api/webhooks/register \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-server.com/webhook",
    "events": ["bug_submitted", "fix_generated", "pr_tested"],
    "secret": "your-secret-key"
  }'
```

#### Receive Webhook Notifications

Your server endpoint should handle POST requests:

```javascript
app.post('/webhook', (req, res) => {
  const { event, data } = req.body;
  
  switch(event) {
    case 'bug_submitted':
      console.log('New bug:', data.bugId);
      break;
    case 'fix_generated':
      console.log('Fix generated for:', data.bugId);
      notifyTeam(data);
      break;
    case 'pr_tested':
      console.log('PR test result:', data.success);
      break;
  }
  
  res.sendStatus(200);
});
```

### Scenario 4: Automated Workflow

Create an automated workflow that:
1. Accepts bug reports from users
2. Automatically reproduces the bug
3. Searches for existing fixes
4. Generates fix suggestions
5. Tests PRs when developers submit fixes
6. Notifies your team via webhook

```javascript
const axios = require('axios');

class BugWorkflow {
  constructor(apiUrl) {
    this.api = apiUrl;
  }

  async submitBug(bugData) {
    const response = await axios.post(`${this.api}/bugs/submit`, bugData);
    const bugId = response.data.bugId;
    
    await this.pollBugStatus(bugId);
    return bugId;
  }

  async pollBugStatus(bugId) {
    let status = 'submitted';
    
    while (!['fix-generated', 'fixes-found', 'error'].includes(status)) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      const response = await axios.get(`${this.api}/bugs/${bugId}/status`);
      status = response.data.status;
      
      console.log(`Bug ${bugId} status: ${status}`);
    }
    
    return status;
  }

  async testPR(prData) {
    const response = await axios.post(`${this.api}/pr-test/test`, prData);
    const testId = response.data.testId;
    
    const result = await this.pollTestStatus(testId);
    return result;
  }

  async pollTestStatus(testId) {
    let status = 'queued';
    
    while (!['passed', 'failed', 'error'].includes(status)) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const response = await axios.get(`${this.api}/pr-test/${testId}/status`);
      status = response.data.status;
      
      console.log(`Test ${testId} status: ${status}`);
    }
    
    const response = await axios.get(`${this.api}/pr-test/${testId}/status`);
    return response.data;
  }
}

const workflow = new BugWorkflow('http://localhost:3000/api');

workflow.submitBug({
  title: 'Sample bug',
  description: 'This is a test bug',
  repository: 'https://github.com/user/repo'
}).then(bugId => {
  console.log('Bug processed:', bugId);
});
```

---

## Docker Deployment

### Using Docker Compose

```bash
docker-compose up -d
```

This will start:
- Bug Reporter System (port 3000)
- MongoDB (port 27017)
- Redis (port 6379)

### Stop Services

```bash
docker-compose down
```

### View Logs

```bash
docker-compose logs -f app
```

---

## Advanced Configuration

### Custom Test Commands

When testing a PR, you can specify custom test commands:

```json
{
  "prUrl": "https://github.com/user/repo/pull/123",
  "repository": "https://github.com/user/repo",
  "prNumber": 123,
  "testCommands": [
    "npm install",
    "npm run build",
    "npm test",
    "npm run lint",
    "npm run e2e"
  ]
}
```

### Environment Variables

Key environment variables you can configure:

- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `REDIS_URL` - Redis connection string
- `GITHUB_TOKEN` - GitHub API token for private repositories
- `MAX_CONCURRENT_TESTS` - Maximum concurrent PR tests
- `TEST_TIMEOUT` - Test execution timeout in milliseconds

---

## Monitoring

### Check System Health

```bash
curl http://localhost:3000/health
```

### List All Bugs

```bash
curl http://localhost:3000/api/bugs
```

### List All PR Tests

```bash
curl http://localhost:3000/api/pr-test
```

### List All Webhooks

```bash
curl http://localhost:3000/api/webhooks
```

---

## Troubleshooting

### Server Won't Start

1. Check if port 3000 is already in use
2. Verify Node.js version (requires Node 16+)
3. Ensure all dependencies are installed (`npm install`)

### Bug Reproduction Fails

1. Verify the repository URL is correct
2. Check if the repository is public or if you have access
3. Ensure git is installed on the server
4. Check the reproduction steps are valid commands

### PR Testing Fails

1. Verify the PR number and repository are correct
2. Check if the repository requires authentication
3. Ensure the test commands are valid for the project
4. Check the test timeout setting

### Webhooks Not Receiving Events

1. Verify the webhook URL is accessible from the server
2. Check the webhook secret matches
3. Ensure the events you want are registered
4. Check your server's webhook endpoint is working

---

## Best Practices

1. **Detailed Bug Reports**: Provide as much detail as possible in bug reports
2. **Clear Reproduction Steps**: Include exact commands to reproduce the bug
3. **Repository Access**: Ensure the system has access to your repositories
4. **Test Commands**: Specify appropriate test commands for your project
5. **Webhook Security**: Always use a secret for webhook authentication
6. **Monitor Status**: Regularly check bug and test statuses
7. **Clean Up**: Periodically remove old test data to free up disk space

---

## Security Considerations

1. **Authentication**: Add authentication middleware for production use
2. **Rate Limiting**: Implement rate limiting to prevent abuse
3. **Input Validation**: The system validates inputs, but add extra validation for production
4. **Webhook Secrets**: Always use strong secrets for webhooks
5. **Repository Access**: Be careful with repository access tokens
6. **Network Security**: Use HTTPS in production
7. **Data Sanitization**: Sanitize all user inputs before processing
