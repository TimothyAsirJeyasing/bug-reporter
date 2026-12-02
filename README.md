# 🐛 Automated Bug Reporter & Fix System

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Status](https://img.shields.io/badge/status-production%20ready-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

**An intelligent bug reporting and automated testing system**

[Quick Start](#-quick-start) • [Features](#-features) • [Documentation](#-documentation) • [Demo](#-demo)

</div>

---

## 🎯 Overview

A complete, production-ready system that:
- 📝 **Accepts** bug reports with detailed information
- 🔄 **Reproduces** bugs automatically
- 🔍 **Searches** for existing fixes and workarounds
- 🤖 **Generates** AI-powered fix suggestions
- ✅ **Tests** pull requests locally before deployment
- 🔗 **Integrates** with your server via webhooks
- 🌐 **Provides** a beautiful web interface

---

## ⚡ Quick Start

Get up and running in **60 seconds**:

```bash
# 1. Install dependencies
cd bug-reporter-system && npm install

# 2. Start the server
npm start

# 3. Submit your first bug
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{"title":"My first bug","description":"Testing the system"}'
```

That's it! 🎉 Access the web interface at `http://localhost:3000` and start tracking bugs.

---

## ✨ Features

### Core Capabilities

| Feature | Description | Status |
|---------|-------------|--------|
| 📝 **Bug Submission** | Web UI + REST API for detailed bug reports | ✅ Ready |
| 🔄 **Auto Reproduction** | Clones repo, runs steps, captures output | ✅ Ready |
| 🔍 **Fix Detection** | Searches GitHub issues, commits, Stack Overflow | ✅ Ready |
| 🤖 **AI Fix Generator** | Analyzes patterns, suggests solutions | ✅ Ready |
| ✅ **PR Testing** | Tests PRs locally, verifies fixes | ✅ Ready |
| 🔗 **Webhooks** | Real-time notifications to your server | ✅ Ready |
| 🌐 **Web Interface** | Beautiful, modern UI | ✅ Ready |
| 🐳 **Docker Support** | One-command deployment | ✅ Ready |

### Workflow

```
Bug Reported → Reproduced → Fixes Searched → Solution Generated → PR Tested → Verified ✅
```

---

## 📚 Documentation

Comprehensive guides to get you started:

| Document | Purpose | Time to Read |
|----------|---------|--------------|
| [📖 QUICK_START.md](QUICK_START.md) | Get started in 3 minutes | 3 min |
| [📋 API_DOCUMENTATION.md](API_DOCUMENTATION.md) | Complete API reference | 10 min |
| [📝 USAGE_GUIDE.md](USAGE_GUIDE.md) | Detailed usage instructions | 15 min |
| [🔗 INTEGRATION_EXAMPLES.md](INTEGRATION_EXAMPLES.md) | Integration code samples | 10 min |
| [🎪 DEMO.md](DEMO.md) | Live demo walkthrough | 20 min |
| [📊 PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | Complete project summary | 5 min |

---

## 🎪 Demo

### Submit a Bug

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Login button not working",
    "description": "Button does not respond to clicks",
    "repository": "https://github.com/user/repo",
    "stepsToReproduce": ["npm start", "Click login"],
    "expectedBehavior": "Should navigate to dashboard",
    "actualBehavior": "Nothing happens"
  }'
```

**Response:**
```json
{
  "success": true,
  "bugId": "abc-123-xyz",
  "message": "Bug report submitted. Processing...",
  "statusUrl": "/api/bugs/abc-123-xyz/status"
}
```

### Check Status

```bash
curl http://localhost:3000/api/bugs/abc-123-xyz/status
```

**Response shows:**
- ✅ Bug reproduction status
- 🔍 Existing fixes found
- 🤖 AI-generated fix suggestions
- 📊 Confidence scores

### Test a PR

```bash
curl -X POST http://localhost:3000/api/pr-test/test \
  -H "Content-Type: application/json" \
  -d '{
    "prUrl": "https://github.com/user/repo/pull/123",
    "repository": "https://github.com/user/repo",
    "prNumber": 123
  }'
```

---

## 🏗️ Architecture

```
┌─────────────────┐
│   Web Browser   │  Beautiful UI
└────────┬────────┘
         │
┌────────▼─────────────────────────┐
│      Express REST API            │
│  ┌────────────────────────┐     │
│  │  Bug Routes            │     │
│  │  PR Test Routes        │     │
│  │  Webhook Routes        │     │
│  └────────────────────────┘     │
└────────┬─────────────────────────┘
         │
┌────────▼─────────────────────────┐
│       Services Layer             │
│  ┌────────────────────────┐     │
│  │  BugReproducer         │     │
│  │  FixFinder             │     │
│  │  FixGenerator          │     │
│  │  PRTester              │     │
│  └────────────────────────┘     │
└────────┬─────────────────────────┘
         │
┌────────▼─────────────────────────┐
│    External Resources            │
│  • GitHub Repositories           │
│  • Git Operations                │
│  • Test Execution                │
│  • Webhook Notifications         │
└──────────────────────────────────┘
```

---

## 🚀 Installation

### Method 1: NPM (Recommended for Development)

```bash
cd bug-reporter-system
npm install
npm start
```

### Method 2: Docker (Recommended for Production)

```bash
docker-compose up -d
```

Starts:
- Bug Reporter System (port 3000)
- MongoDB (port 27017)
- Redis (port 6379)

### Method 3: Manual

```bash
npm install
cp .env.example .env
# Edit .env with your settings
node src/server/index.js
```

---

## 🔧 Configuration

Create a `.env` file:

```env
# Server
PORT=3000
NODE_ENV=production

# GitHub (optional, for private repos)
GITHUB_TOKEN=your_token_here

# Performance
MAX_CONCURRENT_TESTS=5
TEST_TIMEOUT=300000

# Database (optional)
MONGODB_URI=mongodb://localhost:27017/bug-reporter
REDIS_URL=redis://localhost:6379
```

---

## 📡 API Endpoints

### Core Endpoints

```bash
POST   /api/bugs/submit              # Submit bug report
GET    /api/bugs/:id/status          # Check bug status
GET    /api/bugs                     # List all bugs

POST   /api/pr-test/test             # Test a PR
GET    /api/pr-test/:id/status       # Check test status
GET    /api/pr-test                  # List all tests

POST   /api/webhooks/register        # Register webhook
GET    /api/webhooks                 # List webhooks
DELETE /api/webhooks/:id             # Remove webhook

GET    /health                       # System health check
```

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for complete details.

---

## 🔗 Integration Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

const bugId = await axios.post('http://localhost:3000/api/bugs/submit', {
  title: 'Bug title',
  description: 'Bug description'
}).then(res => res.data.bugId);

console.log('Bug ID:', bugId);
```

### Python

```python
import requests

response = requests.post('http://localhost:3000/api/bugs/submit', json={
    'title': 'Bug title',
    'description': 'Bug description'
})

print('Bug ID:', response.json()['bugId'])
```

### cURL

```bash
curl -X POST http://localhost:3000/api/bugs/submit \
  -H "Content-Type: application/json" \
  -d '{"title":"Bug","description":"Details"}'
```

See [INTEGRATION_EXAMPLES.md](INTEGRATION_EXAMPLES.md) for more examples.

---

## 🧪 Testing

Run the automated test suite:

```bash
# Start server first
npm start

# In another terminal
node test.js
```

Expected output:
```
✅ Health check passed
✅ Bug submitted
✅ Bug processed
✅ PR test queued
✅ Test completed
✅ Webhook registered
🎉 All tests passed!
```

---

## 🌟 Use Cases

### For QA Teams
- Submit bugs found during testing
- Track bug processing automatically
- Get instant fix suggestions
- Verify fixes work correctly

### For Development Teams
- Auto-test PRs before merging
- Find existing solutions quickly
- Get AI-powered fix recommendations
- Ensure code quality

### For DevOps Teams
- Integrate with CI/CD pipelines
- Receive webhook notifications
- Monitor all bugs centrally
- Automate quality checks

---

## 📊 Project Structure

```
bug-reporter-system/
├── src/
│   ├── server/              # Backend code
│   │   ├── index.js         # Main server
│   │   ├── routes/          # API routes
│   │   └── services/        # Business logic
│   └── client/              # Frontend code
│       └── index.html       # Web UI
├── package.json             # Dependencies
├── docker-compose.yml       # Docker setup
├── Dockerfile               # Container config
├── .env.example             # Config template
└── *.md                     # Documentation
```

---

## 🎯 Roadmap

### Current Version (v1.0.0) ✅
- Complete bug reporting system
- Automatic reproduction
- Fix detection and generation
- PR testing framework
- Webhook integration
- Web interface

### Future Enhancements
- [ ] Machine learning for better fix suggestions
- [ ] GitHub App integration
- [ ] Jira/Linear integration
- [ ] Advanced analytics dashboard
- [ ] Mobile app
- [ ] Multi-language support

---

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines first.

---

## 📄 License

MIT License - see LICENSE file for details

---

## 💬 Support

- 📖 Read the [documentation](QUICK_START.md)
- 🐛 Report issues
- 💡 Request features
- 🤔 Ask questions

---

## 🙏 Acknowledgments

Built with modern technologies:
- Node.js & Express
- Simple-git for Git operations
- Axios for HTTP requests
- Beautiful vanilla CSS/JS frontend

---

## 📞 Contact

For questions or support, please open an issue or contact the maintainers.

---

<div align="center">

**Made with ❤️ for better bug tracking**

[⬆ Back to Top](#-automated-bug-reporter--fix-system)

</div>
