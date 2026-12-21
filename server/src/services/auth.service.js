// Registration and login logic. Knows nothing about requests or responses.
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/user.model.js';
import { ApiError } from '../utils/ApiError.js';

const BCRYPT_COST = 10;

function createToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  });
}

/**
 * Creates a user and logs them in.
 * A duplicate email is not checked first: two requests at once could both pass such a
 * check. The unique index rejects it instead, and errorHandler turns that into a 409.
 * @param {{ name: string, email: string, password: string }} input
 * @returns {Promise<{ user: User, token: string }>}
 */
export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const user = await User.create({ name, email, password: passwordHash });
  return { user, token: createToken(user.id) };
}

/**
 * Checks a user's credentials.
 * @param {{ email: string, password: string }} input
 * @returns {Promise<{ user: User, token: string }>}
 * @throws {ApiError} 401 with the same message whether the email or password is wrong,
 *   so the response does not reveal which emails have an account
 */
export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  const isValid = user !== null && (await bcrypt.compare(password, user.password));

  if (!isValid) throw new ApiError(401, 'Incorrect email or password');

  return { user, token: createToken(user.id) };
}

/**
 * Finds the logged-in user.
 * @param {string} userId
 * @returns {Promise<User>}
 * @throws {ApiError} 401 if the account no longer exists
 */
export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(401, 'Please log in again');
  return user;
}
