// Loads environment variables from .env and validates them once, at startup.
// Every other file imports `env` from here instead of reading process.env.
import dotenv from 'dotenv';
import { z } from 'zod';
import { logger } from '../utils/logger.js';

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  MONGODB_URI: z
    .string()
    .regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
  CLIENT_URL: z.url(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  // Stopping now gives a clear message instead of a confusing failure later.
  // Only names and reasons are logged, never values, because they can hold secrets.
  logger.error('Invalid environment variables. Check server/.env:');
  for (const issue of result.error.issues) {
    logger.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

/** Validated environment variables. */
export const env = result.data;
