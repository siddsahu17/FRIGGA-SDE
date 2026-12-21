// Builds the Express app without starting it, so tests can import it without opening a port.
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import routes from './routes/index.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json({ limit: '10kb' }));

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api', routes);

// Express runs middleware in order, so these two must come after every route.
app.use(notFound);
app.use(errorHandler);

export default app;
