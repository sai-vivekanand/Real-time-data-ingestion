// Load environment variables
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const controller = require('./controller');
const { authenticateToken } = require('./auth');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Handle invalid JSON
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Bad Request',
      details: 'Invalid JSON'
    });
  }
  next(err);
});

// API Routes with authentication
app.post('/api/v1/plans', authenticateToken, controller.create);
app.get('/api/v1/plans/:planId', authenticateToken, controller.get);
app.patch('/api/v1/plans/:planId', authenticateToken, controller.patch);
app.delete('/api/v1/plans/:planId', authenticateToken, controller.delete);

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal server error',
    details: err.message
  });
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
  console.log(`API endpoints require Google OAuth JWT token`);
  console.log(`Google Client ID: ${process.env.GOOGLE_CLIENT_ID || 'NOT SET'}`);
}); 