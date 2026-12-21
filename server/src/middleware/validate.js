// Checks request input against Zod schemas before it reaches a controller.
import { ApiError } from '../utils/ApiError.js';

/**
 * Builds middleware that validates parts of the request.
 * The cleaned values are stored in `req.validated`, because Express 5 makes `req.query`
 * read-only. Zod drops unknown fields, so a client cannot set `user` or `_id`.
 * @param {{ body?: import('zod').ZodType, query?: import('zod').ZodType }} schemas
 * @returns {import('express').RequestHandler}
 * @throws {ApiError} 400 listing every invalid field
 */
export function validate(schemas) {
  return (req, res, next) => {
    const validated = {};
    const details = [];

    for (const [part, schema] of Object.entries(schemas)) {
      // Express leaves req.body undefined when no body is sent.
      const result = schema.safeParse(req[part] ?? {});

      if (result.success) {
        validated[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          details.push({ field: issue.path.join('.'), message: issue.message });
        }
      }
    }

    if (details.length > 0) throw new ApiError(400, 'Validation failed', details);

    req.validated = validated;
    next();
  };
}
