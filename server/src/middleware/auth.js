// Protects routes: only requests with a valid login token get through.
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Checks the `Authorization: Bearer <token>` header and sets `req.user.id`.
 * @throws {ApiError} 401 if the token is missing, invalid or expired
 */
export function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please log in');

  let payload;
  try {
    // Naming the algorithm stops a forged token from choosing a weaker one.
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Your session is invalid or has expired');
  }

  req.user = { id: payload.sub };
  next();
}
