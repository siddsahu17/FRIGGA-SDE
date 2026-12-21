// Checks that every kind of failure is returned in the standard error format.
import express from 'express';
import mongoose from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { validate } from '../src/middleware/validate.js';

describe('health check', () => {
  it('returns 200 when the database is connected', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { status: 'ok', database: 'connected' } });
  });

  it('returns 503 when the database is disconnected', async () => {
    const { host, port } = mongoose.connection;
    await disconnectDB();

    const res = await request(app).get('/api/health');
    await connectDB(`mongodb://${host}:${port}`);

    expect(res.status).toBe(503);
    expect(res.body).toEqual({
      success: false,
      error: {
        message: 'Database unavailable',
        details: [{ field: 'database', message: 'disconnected' }],
      },
    });
  });
});

describe('requests rejected before reaching a route', () => {
  it('returns 404 for an unknown route', async () => {
    const res = await request(app).get('/api/nope');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: { message: 'Route not found: GET /api/nope', details: [] },
    });
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{bad');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Request body is not valid JSON');
  });

  it('returns 413 for a body over 10kb', async () => {
    const res = await request(app)
      .post('/api/health')
      .send({ text: 'x'.repeat(11000) });

    expect(res.status).toBe(413);
    expect(res.body.success).toBe(false);
  });
});

describe('error handler and validation', () => {
  // A small app with routes that fail on purpose, using the real middleware.
  const testApp = express();
  testApp.use(express.json());
  testApp.post(
    '/check',
    validate({
      body: z.object({ company: z.string().min(1, 'Company is required') }),
      query: z.object({ page: z.coerce.number('Page must be a number').default(1) }),
    }),
    (req, res) => res.json(req.validated),
  );
  testApp.get('/cast', () => {
    throw new mongoose.Error.CastError('ObjectId', 'abc', '_id');
  });
  testApp.get('/duplicate', () => {
    throw Object.assign(new Error('E11000'), { code: 11000, keyValue: { email: 'a@b.co' } });
  });
  testApp.get('/crash', async () => {
    throw new Error('secret detail');
  });
  testApp.use(errorHandler);

  it('lists every invalid field from both the body and the query', async () => {
    const res = await request(testApp).post('/check?page=abc').send({ company: '' });

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual({
      message: 'Validation failed',
      details: [
        { field: 'company', message: 'Company is required' },
        { field: 'page', message: 'Page must be a number' },
      ],
    });
  });

  it('passes on cleaned values and drops unknown fields', async () => {
    const res = await request(testApp)
      .post('/check?page=2')
      .send({ company: 'Frigga', user: 'someone-else' });

    expect(res.body).toEqual({ body: { company: 'Frigga' }, query: { page: 2 } });
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(testApp).get('/cast');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Invalid id');
  });

  it('returns 409 for a duplicate value', async () => {
    const res = await request(testApp).get('/duplicate');

    expect(res.status).toBe(409);
    expect(res.body.error.details).toEqual([{ field: 'email', message: 'Already in use' }]);
  });

  it('hides the cause of an unexpected error', async () => {
    const res = await request(testApp).get('/crash');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      success: false,
      error: { message: 'Something went wrong', details: [] },
    });
  });
});
