// Test helper: sends requests to the applications API as a newly registered user.
import request from 'supertest';
import app from '../src/app.js';

/**
 * Registers a user and returns functions that send requests as that user.
 * @param {string} email
 */
export async function createClient(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'Password123' });
  const token = `Bearer ${res.body.data.token}`;
  const send = (method, path) =>
    request(app)[method](`/api/applications${path}`).set('Authorization', token);

  return {
    get: (path = '') => send('get', path),
    post: (body) => send('post', '').send(body),
    patch: (id, body) => send('patch', `/${id}`).send(body),
    delete: (id) => send('delete', `/${id}`),
    /** Creates an application with sensible defaults and returns it. */
    add: async (fields = {}) => {
      const created = await send('post', '').send({
        company: 'Frigga',
        role: 'Intern',
        ...fields,
      });
      return created.body.data.application;
    },
  };
}

/** Lists the company names in a list response, in order. */
export const companies = (res) => res.body.data.items.map((item) => item.company);
