// Input rules for registering and logging in.
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address'));

/** Body of POST /auth/register. */
export const registerSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    // bcrypt ignores everything after 72 bytes. That is 72 English letters, but fewer
    // characters in scripts such as Hindi, so bcrypt's own check is used here.
    .refine((password) => !bcrypt.truncates(password), 'Password is too long'),
});

/** Body of POST /auth/login. */
export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});
