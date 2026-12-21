// Calls to the /applications endpoints.
import client from './client.js';

/**
 * Fetches one page of applications.
 * @param {{ status: string, search: string, sort: string, page: number }} query
 * @returns {Promise<{ items: object[], pagination: object }>}
 */
export function listApplications({ status, ...query }) {
  // Axios leaves out undefined values, which the API reads as "every status".
  return client.get('/applications', { params: { ...query, status: status || undefined } });
}

/**
 * Fetches the dashboard numbers.
 * @returns {Promise<{ total: number, byStatus: Record<string, number>, upcomingFollowUps: object[] }>}
 */
export const getStats = () => client.get('/applications/stats');

/**
 * Creates an application.
 * @param {object} application
 */
export const createApplication = (application) => client.post('/applications', application);

/**
 * Changes an application.
 * @param {string} id
 * @param {object} changes
 */
export const updateApplication = (id, changes) => client.patch(`/applications/${id}`, changes);

/**
 * Deletes an application.
 * @param {string} id
 */
export const deleteApplication = (id) => client.delete(`/applications/${id}`);
