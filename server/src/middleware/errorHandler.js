// The single place that turns any error into the API's standard error response.
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

const DUPLICATE_KEY_CODE = 11000;

/**
 * Converts known library errors into an ApiError.
 * @param {Error} error
 * @returns {ApiError | null} null when the error is unexpected
 */
function toApiError(error) {
  if (error instanceof ApiError) return error;

  if (error instanceof mongoose.Error.CastError) return new ApiError(400, 'Invalid id');

  if (error.code === DUPLICATE_KEY_CODE) {
    const [field] = Object.keys(error.keyValue);
    return new ApiError(409, `This ${field} is already in use`, [
      { field, message: 'Already in use' },
    ]);
  }

  if (error.type === 'entity.parse.failed') {
    return new ApiError(400, 'Request body is not valid JSON');
  }

  // Express marks other bad requests, such as a body that is too large, with a 4xx status.
  if (error.status >= 400 && error.status < 500) {
    return new ApiError(error.status, error.message);
  }

  return null;
}

/**
 * Express error middleware: sends every error in the standard format.
 * Express recognises error middleware by its four parameters, so `next` must stay
 * in the signature even though it is not used.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  let apiError = toApiError(error);

  if (!apiError) {
    // Log the real cause for us, but never send it: it could reveal internal details.
    logger.error(error);
    apiError = new ApiError(500, 'Something went wrong');
  }

  res.status(apiError.statusCode).json({
    success: false,
    error: { message: apiError.message, details: apiError.details },
  });
}
