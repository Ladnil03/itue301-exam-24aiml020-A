const dns = require('dns');
const mongoose = require('mongoose');

/**
 * Connects to MongoDB using MONGO_URI from environment variables.
 * Exits the process on failure so the server never runs without a database.
 */
const connectDB = async () => {
  try {
    // Use public DNS for mongodb+srv:// SRV lookups when local DNS refuses SRV queries.
    if (process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
