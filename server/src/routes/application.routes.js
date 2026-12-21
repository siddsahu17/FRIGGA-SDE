// Routes under /api/applications. All of them require a login.
import { Router } from 'express';
import * as applicationController from '../controllers/application.controller.js';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  listApplicationsSchema,
  updateApplicationSchema,
} from '../validators/application.validator.js';

const router = Router();

router.use(auth);

router.get('/', validate({ query: listApplicationsSchema }), applicationController.list);
router.post('/', validate({ body: createApplicationSchema }), applicationController.create);
// Must come before /:id. Express uses the first match, so "stats" would be read as an id.
router.get('/stats', applicationController.getStats);
router.get('/:id', applicationController.getOne);
router.patch('/:id', validate({ body: updateApplicationSchema }), applicationController.update);
router.delete('/:id', applicationController.remove);

export default router;
