const mongoose = require('mongoose');
const dns = require('dns');
const env = require('./env');

// Resolve MongoDB Atlas SRV DNS queries across all networks/ISPs
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (dnsErr) {
  // Ignore if custom DNS cannot be set
}

let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.warn(`[Database] Warning: Could not connect to MongoDB at ${env.MONGODB_URI}. (${error.message})`);
    console.warn('[Database] Note: Ensure MongoDB is running or specify MONGODB_URI in server/.env for persistence.');
    // Keep server alive; Mongoose will buffer commands or reconnect when MongoDB becomes available.
  }
}

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.log('[Database] MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.log('[Database] MongoDB reconnected');
});

module.exports = { connectDB, mongoose };
