// Opens, closes and reports on the single MongoDB connection the API shares.
import mongoose from 'mongoose';

/**
 * Connects Mongoose to MongoDB.
 * @param {string} uri MongoDB connection string
 * @returns {Promise<void>}
 * @throws if MongoDB cannot be reached within 5 seconds
 */
export async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

/**
 * Closes the MongoDB connection.
 * @returns {Promise<void>}
 */
export async function disconnectDB() {
  await mongoose.disconnect();
}

/**
 * Reports whether MongoDB is reachable right now.
 * @returns {boolean}
 */
export function isDBConnected() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}
