# Quick Start Guide - Bug Reporter System

## 🚀 Get Started in 3 Minutes

### 1. Install & Run (30 seconds)

```bash
cd bug-reporter-system
npm install
npm start
```

### 2. Submit Your First Bug (1 minute)

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My first bug",
    "description": "Testing the bug reporter system"
  }'
```

**Save the `bugId` from the response!**

### 3. Check Status (30 seconds)

```bash
curl http://localhost:3000/api/bugs/YOUR_BUG_ID/status
```

**That's it! You're up and running!** 🎉

---

## What Does This System Do?

### For Bug Reporters:
1. **Submit** bug details through web UI or API
2. **Track** progress automatically
3. **Receive** fix suggestions and existing solutions

### For Developers:
1. **Review** automatically reproduced bugs
2. **Get** AI-generated fix suggestions
3. **Test** PRs automatically before merge

### For Teams:
1. **Integrate** with your existing workflow
2. **Receive** webhooks on Slack/Discord
3. **Monitor** all bugs and fixes in one place

---

## Key Features

✨ **Automatic Bug Reproduction** - System tries to reproduce your bug
🔍 **Fix Discovery** - Searches for existing fixes/workarounds
🤖 **AI Fix Suggestions** - Generates potential solutions
✅ **PR Auto-Testing** - Tests pull requests locally
🔗 **Webhook Integration** - Notify your team in real-time
🌐 **Web Interface** - Beautiful UI for bug submission

---

## Common Use Cases

### Use Case 1: QA Team
Submit bugs found during testing, get instant analysis and fix suggestions.

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Login fails on Firefox",
    "description": "Cannot login using Firefox browser",
    "environment": "Firefox 120, Windows 11",
    "stepsToReproduce": ["Open app", "Enter credentials", "Click login"],
    "expectedBehavior": "Should login successfully",
    "actualBehavior": "Page refreshes, stays on login screen"
  }'
```

### Use Case 2: Development Team
Automatically test PRs before merging to main branch.

```bash
curl -X POST http://localhost:3000/api/pr-test/test \
  -H "Content-Type: application/json" \
  -d '{
    "prUrl": "https://github.com/your/repo/pull/123",
    "repository": "https://github.com/your/repo",
    "prNumber": 123,
    "testCommands": ["npm test", "npm run e2e"]
  }'
```

### Use Case 3: DevOps Team
Get webhook notifications in Slack when bugs are fixed.

```bash
curl -X POST http://localhost:3000/api/webhooks/register \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://hooks.slack.com/services/YOUR/WEBHOOK/URL",
    "events": ["fix_generated", "pr_tested"],
    "secret": "your-secret"
  }'
```

---

## Architecture Overview

```
┌─────────────┐
│   Browser   │  Web UI for bug submission
└──────┬──────┘
       │
┌──────▼──────────────────────────────┐
│     Express API Server              │
│  ┌────────────────────────────┐    │
│  │ Bug Routes                 │    │
│  │ PR Test Routes             │    │
│  │ Webhook Routes             │    │
│  └────────────────────────────┘    │
└──────┬──────────────────────────────┘
       │
┌──────▼──────────────────────────────┐
│        Services Layer               │
│  ┌────────────────────────────┐    │
│  │ BugReproducer              │    │
│  │ FixFinder                  │    │
│  │ FixGenerator               │    │
│  │ PRTester                   │    │
│  └────────────────────────────┘    │
└──────┬──────────────────────────────┘
       │
┌──────▼──────────────────────────────┐
│    External Resources               │
│  ┌────────────────────────────┐    │
│  │ GitHub Repositories        │    │
│  │ Git Operations             │    │
│  │ Test Execution             │    │
│  └────────────────────────────┘    │
└─────────────────────────────────────┘
```

---

## Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development

# Optional: For private repos
GITHUB_TOKEN=your_token_here

# Optional: For webhooks
WEBHOOK_SECRET=your_secret_here

# Optional: Performance tuning
MAX_CONCURRENT_TESTS=5
TEST_TIMEOUT=300000
```

---

## API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/bugs/submit` | Submit new bug |
| GET | `/api/bugs/:id/status` | Check bug status |
| GET | `/api/bugs` | List all bugs |
| POST | `/api/pr-test/test` | Test a PR |
| GET | `/api/pr-test/:id/status` | Check test status |
| GET | `/api/pr-test` | List all tests |
| POST | `/api/webhooks/register` | Register webhook |
| GET | `/api/webhooks` | List webhooks |
| DELETE | `/api/webhooks/:id` | Remove webhook |
| GET | `/health` | Server health |

---

## Docker Deployment

### Quick Deploy with Docker Compose

```bash
docker-compose up -d
```

This starts:
- Bug Reporter API (port 3000)
- MongoDB (port 27017)
- Redis (port 6379)

### Stop Services

```bash
docker-compose down
```

---

## Integration Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

async function reportBug(title, description) {
  const response = await axios.post('http://localhost:3000/api/bugs/submit', {
    title,
    description
  });
  return response.data.bugId;
}

const bugId = await reportBug('Button broken', 'Submit button not working');
console.log(`Bug reported: ${bugId}`);
```

### Python

```python
import requests

def report_bug(title, description):
    response = requests.post('http://localhost:3000/api/bugs/submit', json={
        'title': title,
        'description': description
    })
    return response.json()['bugId']

bug_id = report_bug('Button broken', 'Submit button not working')
print(f'Bug reported: {bug_id}')
```

### cURL

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{"title":"Button broken","description":"Submit button not working"}'
```

---

## Project Structure

```
bug-reporter-system/
├── src/
│   ├── server/
│   │   ├── index.js              # Main server
│   │   ├── routes/
│   │   │   ├── bugRoutes.js      # Bug endpoints
│   │   │   ├── prTestRoutes.js   # PR test endpoints
│   │   │   └── webhookRoutes.js  # Webhook endpoints
│   │   └── services/
│   │       ├── BugReproducer.js  # Bug reproduction
│   │       ├── FixFinder.js      # Find existing fixes
│   │       ├── FixGenerator.js   # Generate fix suggestions
│   │       └── PRTester.js       # Test pull requests
│   └── client/
│       └── index.html            # Web UI
├── package.json
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── README.md
├── API_DOCUMENTATION.md
├── USAGE_GUIDE.md
├── INTEGRATION_EXAMPLES.md
├── DEMO.md
└── QUICK_START.md (this file)
```

---

## Workflow Diagram

```
User Submits Bug
       ↓
System Receives → Creates Bug ID
       ↓
Attempts Reproduction
       ↓
    Success? ──No──→ Report Failed
       ↓ Yes
Search for Fixes
       ↓
 Found Existing? ──Yes──→ Return Fixes
       ↓ No
Generate Fix Suggestion
       ↓
Return Results to User
       ↓
Developer Creates PR
       ↓
System Tests PR
       ↓
   Pass? ──Yes──→ Ready to Merge
       ↓ No
Return Test Failures
```

---

## Status Codes Reference

### Bug Status
- `submitted` - Just received
- `reproducing` - Trying to reproduce
- `searching-fixes` - Looking for solutions
- `generating-fix` - Creating fix
- `fix-generated` - Done ✅
- `fixes-found` - Found existing fixes ✅
- `reproduction-failed` - Couldn't reproduce ⚠️
- `error` - Processing error ❌

### Test Status
- `queued` - Waiting to run
- `running` - In progress
- `passed` - All tests passed ✅
- `failed` - Tests failed ❌
- `error` - Testing error ❌

---

## Tips & Best Practices

### For Better Bug Reports
1. ✅ Provide detailed reproduction steps
2. ✅ Include repository and branch info
3. ✅ Specify exact file locations
4. ✅ Describe expected vs actual behavior
5. ✅ Include environment details

### For Better PR Testing
1. ✅ Specify appropriate test commands
2. ✅ Link to the original bug
3. ✅ Ensure repository is accessible
4. ✅ Include integration tests
5. ✅ Set reasonable timeouts

### For Production Use
1. ✅ Add authentication middleware
2. ✅ Implement rate limiting
3. ✅ Use HTTPS
4. ✅ Monitor disk space (temp files)
5. ✅ Set up logging
6. ✅ Configure webhooks for notifications
7. ✅ Use environment variables for secrets

---

## Support & Documentation

📖 **Full Documentation**: See `API_DOCUMENTATION.md`
🎯 **Usage Examples**: See `USAGE_GUIDE.md`
🔗 **Integration**: See `INTEGRATION_EXAMPLES.md`
🎪 **Live Demos**: See `DEMO.md`

---

## What's Next?

1. ✅ System is running
2. 📝 Submit your first real bug
3. 🔗 Set up webhooks for your team
4. 🚀 Integrate with your CI/CD
5. 📊 Monitor and improve

**Happy Bug Hunting!** 🐛🔍✨
