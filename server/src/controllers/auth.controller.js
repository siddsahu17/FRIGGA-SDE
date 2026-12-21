// Translates between HTTP and the auth service.
import * as authService from '../services/auth.service.js';

/** POST /auth/register: creates an account and returns the user with a token. */
export async function register(req, res) {
  const data = await authService.registerUser(req.validated.body);
  res.status(201).json({ success: true, data });
}

/** POST /auth/login: returns the user with a token. */
export async function login(req, res) {
  const data = await authService.loginUser(req.validated.body);
  res.json({ success: true, data });
}

/** GET /auth/me: returns the logged-in user. */
export async function getMe(req, res) {
  const user = await authService.getCurrentUser(req.user.id);
  res.json({ success: true, data: { user } });
}
