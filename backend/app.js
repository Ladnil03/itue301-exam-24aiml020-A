const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();

// Log every request first so even early-rejected requests are recorded.
app.use(requestLogger);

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

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// Catch unmatched routes and handle all forwarded errors last.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
