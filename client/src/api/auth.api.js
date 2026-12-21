// Calls to the /auth endpoints.
import client from './client.js';

/**
 * Creates an account.
 * @param {{ name: string, email: string, password: string }} details
 * @returns {Promise<{ user: object, token: string }>}
 */
export const register = (details) => client.post('/auth/register', details);

/**
 * Logs in.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ user: object, token: string }>}
 */
export const login = (credentials) => client.post('/auth/login', credentials);

/**
 * Fetches the logged-in user.
 * @returns {Promise<{ user: object }>}
 */
export const getMe = () => client.get('/auth/me');
