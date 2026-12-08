require('dotenv').config();
// Register event listeners once at startup before handling requests.
require('./listeners/reminderListener');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to MongoDB before accepting HTTP traffic.
  await connectDB();
  app.listen(PORT, () => {
    console.log(`MediSlot server running on port ${PORT}`);
  });
};

startServer();
