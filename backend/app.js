const express = require('express');
const cors = require('cors');

const app = express();

// Enable CORS so the Vite React frontend can communicate with this API.
app.use(cors());
// Parse incoming JSON request bodies.
app.use(express.json());

// Basic health-check endpoint to verify the server is up.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MediSlot API is running',
    data: null,
  });
});

// Feature routes (auth, doctors, appointments) and error middleware will be mounted in later phases.

module.exports = app;
