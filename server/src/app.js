// Builds the Express app without starting it, so tests can import it without opening a port.
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import routes from './routes/index.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL }));

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api', routes);

export default app;
