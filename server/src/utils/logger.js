// Thin wrapper around console, so all logging goes through one place.
// It is silent during tests to keep the test output readable.
const isTest = process.env.NODE_ENV === 'test';

/** Application logger with `info` and `error` levels. */
export const logger = {
  info: (...args) => {
    if (!isTest) console.log(...args);
  },
  error: (...args) => {
    if (!isTest) console.error(...args);
  },
};
