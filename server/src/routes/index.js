// Collects every API route. app.js mounts this router under /api.
import { Router } from 'express';
import { isDBConnected } from '../config/db.js';

const router = Router();

router.get('/health', (req, res) => {
  if (!isDBConnected()) {
    // 503 rather than 200: every feature needs the database, so without it the API
    // cannot do useful work. Hosting platforms and monitors read the status code,
    // not the body, so a 200 here would hide the outage from them.
    return res.status(503).json({
      success: false,
      error: {
        message: 'Database unavailable',
        details: [{ field: 'database', message: 'disconnected' }],
      },
    });
  }

  return res.json({ success: true, data: { status: 'ok', database: 'connected' } });
});

export default router;
