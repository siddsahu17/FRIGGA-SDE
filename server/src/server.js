// Entry point: connects to MongoDB, starts the HTTP server and shuts both down cleanly.
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

try {
  await connectDB(env.MONGODB_URI);
  logger.info('Connected to MongoDB');
} catch (error) {
  logger.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}

// 0.0.0.0 accepts connections from outside the machine, which Render needs to detect the port.
const server = app.listen(env.PORT, '0.0.0.0', (error) => {
  // Express 5 passes startup errors, such as a port already in use, to this callback.
  if (error) {
    logger.error('Could not start the server:', error.message);
    process.exit(1);
  }
  logger.info(`API running at http://localhost:${env.PORT}/api`);
});

function shutDown() {
  // Finish requests already in progress before closing the database they may be using.
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
}

process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
