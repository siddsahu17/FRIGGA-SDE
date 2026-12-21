// Tests registering, logging in and reading the current user.
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { User } from '../src/models/user.model.js';

const newUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'Password123' };

const register = (body = newUser) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);
const getMe = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token but never the password', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
    });
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('stores the password as a bcrypt hash', async () => {
    await register();

    const user = await User.findOne({ email: newUser.email }).select('+password');
    expect(user.password).toMatch(/^\$2[aby]\$10\$/);
  });

  it('returns 409 for an email already in use, ignoring case', async () => {
    await register();
    const res = await register({ ...newUser, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.details).toEqual([{ field: 'email', message: 'Already in use' }]);
  });

  it('returns 400 with a message for every invalid field', async () => {
    const res = await register({ name: 'A', email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.error.details.map((detail) => detail.field)).toEqual([
      'name',
      'email',
      'password',
    ]);
  });
});

it.each([
  ['73 English letters', 'a'.repeat(73)],
  ['25 Hindi letters (75 bytes)', 'क'.repeat(25)],
])('rejects a password bcrypt would cut short: %s', async (name, password) => {
  const res = await register({ ...newUser, password });

  expect(res.status).toBe(400);
  expect(res.body.error.details).toEqual([{ field: 'password', message: 'Password is too long' }]);
});

describe('POST /api/auth/login', () => {
  it('returns the user and a token', async () => {
    await register();
    const res = await login({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('gives the same 401 for a wrong password and an unknown email', async () => {
    await register();
    const wrongPassword = await login({ email: newUser.email, password: 'WrongPassword' });
    const unknownEmail = await login({ email: 'nobody@example.com', password: 'WrongPassword' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it('rejects an object sent in place of the email', async () => {
    const res = await login({ email: { $gt: '' }, password: 'Password123' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the logged-in user without the password', async () => {
    const { token } = (await register()).body.data;
    const res = await getMe(token);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(newUser.email);
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  it('returns 401 for an expired token and for one signed with another secret', async () => {
    const { user } = (await register()).body.data;
    const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: -1 });
    const forged = jwt.sign({}, 'a-different-secret-of-enough-length', { subject: user.id });

    expect((await getMe(expired)).status).toBe(401);
    expect((await getMe(forged)).status).toBe(401);
  });

  it('returns 401 when the account no longer exists', async () => {
    const { token } = (await register()).body.data;
    await User.deleteMany({});

    expect((await getMe(token)).status).toBe(401);
  });
});
