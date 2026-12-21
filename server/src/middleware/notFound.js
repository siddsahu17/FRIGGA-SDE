// Runs when no route matched the request.
import { ApiError } from '../utils/ApiError.js';

/**
 * Turns an unmatched request into a 404 error.
 * @throws {ApiError} 404 always
 */
export function notFound(req) {
  throw new ApiError(404, `Route not found: ${req.method} ${req.path}`);
}
