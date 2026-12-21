// Collects every API route. app.js mounts this router under /api.
import { Router } from 'express';
import { isDBConnected } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import applicationRoutes from './application.routes.js';
import authRoutes from './auth.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);

router.get('/health', (req, res) => {
  if (!isDBConnected()) {
    // 503 rather than 200: every feature needs the database, so without it the API
    // cannot do useful work. Hosting platforms and monitors read the status code,
    // not the body, so a 200 here would hide the outage from them.
    throw new ApiError(503, 'Database unavailable', [
      { field: 'database', message: 'disconnected' },
    ]);
  }

  res.json({ success: true, data: { status: 'ok', database: 'connected' } });
});

export default router;
