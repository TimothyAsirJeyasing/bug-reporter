# Bug Reporter System - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Endpoints

### 1. Submit Bug Report

**POST** `/bugs/submit`

Submit a new bug report for processing.

**Request Body:**
```json
{
  "title": "Button not responding on click",
  "description": "The submit button does not trigger any action when clicked",
  "stepsToReproduce": [
    "npm install",
    "npm start",
    "Click the submit button"
  ],
  "expectedBehavior": "Form should submit",
  "actualBehavior": "Nothing happens",
  "environment": "Chrome 120, MacOS",
  "repository": "https://github.com/user/repo",
  "branch": "main",
  "fileLocation": "src/components/Form.js"
}
```

**Response:**
```json
{
  "success": true,
  "bugId": "uuid-here",
  "message": "Bug report submitted. Processing...",
  "statusUrl": "/api/bugs/uuid-here/status"
}
```

---

### 2. Get Bug Status

**GET** `/bugs/:bugId/status`

Get the current status and processing results of a bug report.

**Response:**
```json
{
  "id": "uuid",
  "title": "Button not responding on click",
  "status": "fix-generated",
  "reproductionResult": {
    "reproduced": true,
    "steps": [...],
    "output": "..."
  },
  "existingFixes": [
    {
      "source": "github",
      "type": "commit",
      "title": "Related commits found",
      "url": "https://github.com/..."
    }
  ],
  "suggestedFix": {
    "strategy": "event-handler",
    "description": "Add proper event handler binding",
    "confidence": 0.85
  }
}
```

---

### 3. Test Pull Request

**POST** `/pr-test/test`

Queue a PR for automated testing.

**Request Body:**
```json
{
  "prUrl": "https://github.com/user/repo/pull/123",
  "repository": "https://github.com/user/repo",
  "prNumber": 123,
  "branch": "fix/button-click",
  "bugId": "optional-related-bug-id",
  "testCommands": ["npm test", "npm run lint"]
}
```

**Response:**
```json
{
  "success": true,
  "testId": "uuid-here",
  "message": "PR test queued",
  "statusUrl": "/api/pr-test/uuid-here/status"
}
```

---

### 4. Get PR Test Status

**GET** `/pr-test/:testId/status`

Get the status and results of a PR test.

**Response:**
```json
{
  "id": "uuid",
  "status": "passed",
  "prNumber": 123,
  "repository": "https://github.com/user/repo",
  "result": {
    "success": true,
    "steps": [...],
    "testResults": [
      {
        "command": "npm test",
        "success": true,
        "output": "All tests passed"
      }
    ]
  }
}
```

---

### 5. Register Webhook

**POST** `/webhooks/register`

Register a webhook to receive notifications about bug processing events.

**Request Body:**
```json
{
  "url": "https://your-server.com/webhook",
  "events": ["bug_submitted", "fix_generated", "pr_tested"],
  "secret": "your-webhook-secret"
}
```

**Response:**
```json
{
  "success": true,
  "subscriptionId": "webhook_1234567890",
  "message": "Webhook registered successfully"
}
```

---

### 6. List Webhooks

**GET** `/webhooks`

Get all registered webhooks.

**Response:**
```json
{
  "subscriptions": [
    {
      "id": "webhook_1234567890",
      "url": "https://your-server.com/webhook",
      "events": ["bug_submitted", "fix_generated"],
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 1
}
```

---

### 7. Delete Webhook

**DELETE** `/webhooks/:subscriptionId`

Unregister a webhook subscription.

**Response:**
```json
{
  "success": true,
  "message": "Webhook unregistered"
}
```

---

### 8. Health Check

**GET** `/health`

Check if the server is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Bug Reporter System is running"
}
```

---

## Status Values

### Bug Report Status
- `submitted` - Bug report received
- `reproducing` - Attempting to reproduce the bug
- `searching-fixes` - Searching for existing fixes
- `generating-fix` - Generating a suggested fix
- `fix-generated` - Fix has been generated
- `fixes-found` - Existing fixes found
- `reproduction-failed` - Could not reproduce the bug
- `error` - Processing error occurred

### PR Test Status
- `queued` - Test is queued
- `running` - Test is in progress
- `passed` - All tests passed
- `failed` - Tests failed
- `error` - Testing error occurred

---

## Webhook Events

The system can send webhook notifications for the following events:

- `bug_submitted` - New bug report submitted
- `bug_reproduced` - Bug successfully reproduced
- `fix_generated` - Fix suggestion generated
- `fixes_found` - Existing fixes found
- `pr_queued` - PR test queued
- `pr_tested` - PR test completed

**Webhook Payload Format:**
```json
{
  "event": "bug_reproduced",
  "data": {
    "bugId": "uuid",
    "title": "Bug title",
    "reproduced": true
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Integration Example

### Integrate with Your Server

```javascript
const axios = require('axios');

const BUG_REPORTER_API = 'http://localhost:3000/api';

async function submitBugToSystem(bugData) {
  try {
    const response = await axios.post(`${BUG_REPORTER_API}/bugs/submit`, {
      title: bugData.title,
      description: bugData.description,
      repository: 'https://github.com/your/repo',
      stepsToReproduce: bugData.steps,
      expectedBehavior: bugData.expected,
      actualBehavior: bugData.actual
    });

    console.log('Bug submitted:', response.data.bugId);
    
    return response.data.bugId;
  } catch (error) {
    console.error('Failed to submit bug:', error.message);
    throw error;
  }
}

async function checkBugStatus(bugId) {
  const response = await axios.get(`${BUG_REPORTER_API}/bugs/${bugId}/status`);
  return response.data;
}

async function testPR(prNumber, repository) {
  const response = await axios.post(`${BUG_REPORTER_API}/pr-test/test`, {
    prUrl: `${repository}/pull/${prNumber}`,
    repository: repository,
    prNumber: prNumber
  });

  return response.data.testId;
}
```

### Register Webhook Listener

```javascript
app.post('/webhook/bug-reporter', (req, res) => {
  const { event, data, timestamp } = req.body;
  
  console.log(`Received event: ${event}`, data);
  
  switch (event) {
    case 'fix_generated':
      notifyDevelopers(data);
      break;
    case 'pr_tested':
      updatePRStatus(data);
      break;
  }
  
  res.sendStatus(200);
});
```
