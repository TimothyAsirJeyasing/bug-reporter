# Bug Reporter System - Live Demo Guide

## Overview

This guide demonstrates the complete workflow of the Bug Reporter System:
1. Submit a bug report
2. Watch it being processed
3. Submit a PR to fix it
4. Test the PR automatically
5. Verify the fix works

---

## Setup Demo Environment

### Step 1: Start the Server

```bash
cd bug-reporter-system
npm install
npm start
```

You should see:
```
Server running on port 3000
Health check: http://localhost:3000/health
```

### Step 2: Verify Server is Running

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Bug Reporter System is running"
}
```

---

## Demo 1: Simple Bug Report

### Submit a Bug

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Button click event not firing",
    "description": "The submit button does not respond when clicked in the form component",
    "repository": "https://github.com/facebook/react",
    "branch": "main",
    "fileLocation": "src/components/Form.js",
    "stepsToReproduce": ["npm install", "npm start", "Navigate to /form", "Click submit button"],
    "expectedBehavior": "Form should submit and show success message",
    "actualBehavior": "Nothing happens when button is clicked"
  }'
```

### Track the Bug

Save the `bugId` from the response, then:

```bash
# Replace YOUR_BUG_ID with actual ID
curl http://localhost:3000/api/bugs/YOUR_BUG_ID/status
```

Watch the status change:
1. `submitted` → Bug received
2. `reproducing` → Attempting to reproduce
3. `searching-fixes` → Looking for existing solutions
4. `generating-fix` → Creating fix suggestion
5. `fix-generated` → Done!

---

## Demo 2: PR Testing Workflow

### Scenario: Developer Submits a Fix

A developer creates a PR to fix the bug. Let's test it:

```bash
curl -X POST http://localhost:3000/api/pr-test/test \
  -H "Content-Type: application/json" \
  -d '{
    "prUrl": "https://github.com/user/repo/pull/123",
    "repository": "https://github.com/user/repo",
    "prNumber": 123,
    "branch": "fix/button-click",
    "bugId": "YOUR_BUG_ID",
    "testCommands": ["npm test", "npm run lint"]
  }'
```

### Monitor Test Progress

```bash
# Replace YOUR_TEST_ID with actual ID
curl http://localhost:3000/api/pr-test/YOUR_TEST_ID/status
```

Status progression:
1. `queued` → Waiting to start
2. `running` → Tests executing
3. `passed` or `failed` → Results ready

---

## Demo 3: Webhook Integration

### Register Your Webhook

```bash
curl -X POST http://localhost:3000/api/webhooks/register \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://webhook.site/your-unique-url",
    "events": ["bug_submitted", "fix_generated", "pr_tested"],
    "secret": "my-secret-key"
  }'
```

**Tip:** Use [webhook.site](https://webhook.site) to get a test URL and see incoming webhooks.

### Submit a Bug and Watch Webhooks

Now when you submit a bug, you'll receive webhook notifications at each stage!

---

## Demo 4: Web Interface Demo

### Open the Web Interface

1. Start a simple HTTP server in the client directory:

```bash
cd src/client
python3 -m http.server 8080
```

2. Open browser: `http://localhost:8080`

### Interactive Demo

#### Tab 1: Submit Bug
1. Fill in bug details
2. Add reproduction steps using "Add Step" button
3. Submit the form
4. Copy the Bug ID shown

#### Tab 2: Test PR
1. Enter a PR URL
2. Enter repository and PR number
3. Submit for testing
4. Copy the Test ID shown

#### Tab 3: Check Status
1. Paste Bug ID or Test ID
2. Click "Check Status"
3. See real-time status and results

---

## Demo 5: Complete End-to-End Workflow

This demonstrates the full cycle from bug report to verified fix:

### Step 1: User Reports a Bug

```bash
BUG_RESPONSE=$(curl -s -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API returns 500 on invalid input",
    "description": "Server crashes when receiving malformed JSON",
    "repository": "https://github.com/your/api-server",
    "stepsToReproduce": [
      "curl -X POST http://api/endpoint",
      "Send invalid JSON: {invalid}"
    ],
    "expectedBehavior": "Should return 400 Bad Request",
    "actualBehavior": "Returns 500 Internal Server Error"
  }')

BUG_ID=$(echo $BUG_RESPONSE | jq -r '.bugId')
echo "Bug ID: $BUG_ID"
```

### Step 2: System Processes Bug

Wait a few seconds, then check status:

```bash
curl http://localhost:3000/api/bugs/$BUG_ID/status | jq
```

You'll see:
- Reproduction results
- Existing fixes found
- Suggested fix strategy

### Step 3: Developer Creates Fix

Developer creates a PR with the fix. Now test it:

```bash
TEST_RESPONSE=$(curl -s -X POST http://localhost:3000/api/pr-test/test \
  -H "Content-Type: application/json" \
  -d "{
    \"prUrl\": \"https://github.com/your/api-server/pull/42\",
    \"repository\": \"https://github.com/your/api-server\",
    \"prNumber\": 42,
    \"bugId\": \"$BUG_ID\"
  }")

TEST_ID=$(echo $TEST_RESPONSE | jq -r '.testId')
echo "Test ID: $TEST_ID"
```

### Step 4: Monitor Test

```bash
# Poll every 5 seconds
while true; do
  STATUS=$(curl -s http://localhost:3000/api/pr-test/$TEST_ID/status | jq -r '.status')
  echo "Status: $STATUS"
  
  if [[ "$STATUS" == "passed" ]] || [[ "$STATUS" == "failed" ]]; then
    curl -s http://localhost:3000/api/pr-test/$TEST_ID/status | jq
    break
  fi
  
  sleep 5
done
```

---

## Demo 6: Integration Testing

Create a test script to verify everything works:

```bash
#!/bin/bash

echo "=== Bug Reporter System Demo ==="
echo ""

# 1. Health Check
echo "1. Health Check..."
curl -s http://localhost:3000/health | jq
echo ""

# 2. Submit Bug
echo "2. Submitting bug..."
BUG_RESPONSE=$(curl -s -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Demo Bug",
    "description": "This is a demo bug for testing"
  }')

BUG_ID=$(echo $BUG_RESPONSE | jq -r '.bugId')
echo "Bug ID: $BUG_ID"
echo ""

# 3. Wait for processing
echo "3. Waiting for processing..."
sleep 10

# 4. Check status
echo "4. Checking bug status..."
curl -s http://localhost:3000/api/bugs/$BUG_ID/status | jq '.status'
echo ""

# 5. List all bugs
echo "5. Listing all bugs..."
curl -s http://localhost:3000/api/bugs | jq '.total'
echo ""

echo "=== Demo Complete ==="
```

Save as `demo.sh`, make executable, and run:

```bash
chmod +x demo.sh
./demo.sh
```

---

## Demo 7: Performance Testing

Test with multiple concurrent requests:

```bash
#!/bin/bash

echo "Submitting 10 bugs concurrently..."

for i in {1..10}; do
  curl -X POST http://localhost:3000/api/bugs/submit \
    -H "Content-Type: application/json" \
    -d "{
      \"title\": \"Test Bug $i\",
      \"description\": \"Performance test bug number $i\"
    }" &
done

wait

echo ""
echo "All bugs submitted!"
echo ""
echo "Total bugs in system:"
curl -s http://localhost:3000/api/bugs | jq '.total'
```

---

## Demo 8: Error Handling

Test how the system handles errors:

### Invalid Request

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected: 400 Bad Request with error message

### Non-existent Bug

```bash
curl http://localhost:3000/api/bugs/invalid-id/status
```

Expected: 404 Not Found

### Malformed JSON

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{invalid json'
```

Expected: 400 Bad Request

---

## Expected Results Summary

After running all demos, you should have:

✅ **Server Health**: Confirmed running
✅ **Bug Submission**: Successfully created bug reports
✅ **Bug Processing**: Saw status transitions
✅ **PR Testing**: Tested pull requests
✅ **Webhooks**: Received webhook notifications
✅ **Web Interface**: Interactive UI working
✅ **End-to-End**: Complete workflow verified
✅ **Performance**: Handled concurrent requests
✅ **Error Handling**: Proper error responses

---

## Troubleshooting Demo Issues

### Port Already in Use

```bash
# Check what's using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Dependencies Missing

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Cannot Connect to Server

```bash
# Check if server is running
ps aux | grep node

# Check server logs
tail -f logs/server.log
```

### Git Clone Fails

The system needs git installed:

```bash
# Check git
git --version

# Install if missing (Ubuntu/Debian)
sudo apt-get install git
```

---

## Next Steps

After completing the demos:

1. **Customize** the fix generation strategies
2. **Add Authentication** for production use
3. **Configure** webhook notifications for your team
4. **Integrate** with your CI/CD pipeline
5. **Monitor** system performance and logs
6. **Scale** with Docker and load balancers

Enjoy using the Bug Reporter System! 🐛✨
