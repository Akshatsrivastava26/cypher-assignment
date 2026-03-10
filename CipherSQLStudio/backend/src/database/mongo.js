const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the MONGO_URI env variable.
 * Retries once on initial failure to handle race conditions in Docker / CI.
 */
const connectMongo = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('❌  MONGO_URI is not defined in environment variables.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅  MongoDB connected:', mongoose.connection.host);
  } catch (err) {
    console.error('❌  MongoDB connection error:', err.message);
    console.log('🔄  Retrying MongoDB connection in 5 seconds...');
    setTimeout(connectMongo, 5000);
  }
};

// Log disconnection events
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️   MongoDB disconnected. Attempting reconnect...');
});

module.exports = connectMongo;
