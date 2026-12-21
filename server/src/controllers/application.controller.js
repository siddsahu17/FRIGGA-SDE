// Translates between HTTP and the application service.
import * as applicationService from '../services/application.service.js';

/** GET /applications: one page of the user's applications. */
export async function list(req, res) {
  const data = await applicationService.listApplications(req.user.id, req.validated.query);
  res.json({ success: true, data });
}

/** POST /applications: creates an application. */
export async function create(req, res) {
  const application = await applicationService.createApplication(req.user.id, req.validated.body);
  res.status(201).json({ success: true, data: { application } });
}

/** GET /applications/stats: the numbers and follow-ups shown on the dashboard. */
export async function getStats(req, res) {
  const data = await applicationService.getStats(req.user.id);
  res.json({ success: true, data });
}

/** GET /applications/:id: one application. */
export async function getOne(req, res) {
  const application = await applicationService.getApplication(req.user.id, req.params.id);
  res.json({ success: true, data: { application } });
}

/** PATCH /applications/:id: changes only the fields that were sent. */
export async function update(req, res) {
  const application = await applicationService.updateApplication(
    req.user.id,
    req.params.id,
    req.validated.body,
  );
  res.json({ success: true, data: { application } });
}

/** DELETE /applications/:id: deletes an application and returns no content. */
export async function remove(req, res) {
  await applicationService.deleteApplication(req.user.id, req.params.id);
  res.status(204).end();
}
