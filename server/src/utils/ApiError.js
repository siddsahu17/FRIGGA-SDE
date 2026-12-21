// The error type for failures we expect, such as bad input or a missing record.

/** An error that carries the HTTP status and details the client should receive. */
export class ApiError extends Error {
  /**
   * @param {number} statusCode HTTP status code
   * @param {string} message message that is safe to show to the user
   * @param {{ field: string, message: string }[]} [details] one entry per problem
   */
  constructor(statusCode, message, details = []) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
