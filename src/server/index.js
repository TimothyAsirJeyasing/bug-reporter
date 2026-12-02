const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');
const bugRouter = require('./routes/bugRoutes');
const prTestRouter = require('./routes/prTestRoutes');
const webhookRouter = require('./routes/webhookRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve the web UI
app.use(express.static(path.join(__dirname, '../client')));

app.use('/api/bugs', bugRouter);
app.use('/api/pr-test', prTestRouter);
app.use('/api/webhooks', webhookRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bug Reporter System is running' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Web UI: http://localhost:${PORT}/`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
