// Tests creating, listing, changing and deleting applications, and who may do so.
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { companies, createClient } from './client.js';

let userA;
let userB;

beforeEach(async () => {
  userA = await createClient('a@example.com');
  userB = await createClient('b@example.com');
});

it('requires a login', async () => {
  const res = await request(app).get('/api/applications');

  expect(res.status).toBe(401);
});

describe('POST /api/applications', () => {
  it('creates an application with the default status', async () => {
    const res = await userA.post({
      company: 'Frigga',
      role: 'Intern',
      jobLink: 'https://example.com/job',
      followUpDate: '2026-03-01',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.application).toMatchObject({
      id: expect.any(String),
      company: 'Frigga',
      status: 'applied',
      followUpDate: '2026-03-01T00:00:00.000Z',
    });
  });

  it('returns 400 when the company is missing', async () => {
    const res = await userA.post({ role: 'Intern' });

    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([{ field: 'company', message: 'Company is required' }]);
  });

  it.each([
    ['status', 'unknown'],
    ['jobLink', 'javascript:alert(1)'],
    ['followUpDate', '2026-02-30'],
  ])('returns 400 for an invalid %s', async (field, value) => {
    const res = await userA.post({ company: 'Frigga', role: 'Intern', [field]: value });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe(field);
  });

  it('ignores an attempt to set the owner', async () => {
    const other = await userB.add();
    const res = await userA.post({ company: 'Mine', role: 'Intern', user: other.user });

    expect(res.body.data.application.user).not.toBe(other.user);
  });
});

describe('GET /api/applications', () => {
  it("returns only the current user's applications", async () => {
    await userA.add({ company: 'Mine' });
    await userB.add({ company: 'Theirs' });

    expect(companies(await userA.get())).toEqual(['Mine']);
  });

  it('filters by status', async () => {
    await userA.add({ company: 'One', status: 'offer' });
    await userA.add({ company: 'Two', status: 'rejected' });

    expect(companies(await userA.get('?status=offer'))).toEqual(['One']);
  });

  it('searches company and role, ignoring case', async () => {
    await userA.add({ company: 'Google', role: 'Designer' });
    await userA.add({ company: 'Other', role: 'Google Ads Intern' });
    await userA.add({ company: 'Frigga', role: 'Intern' });

    expect(companies(await userA.get('?search=GOOGLE'))).toEqual(['Other', 'Google']);
  });

  it('treats special characters in a search as plain text', async () => {
    await userA.add({ company: 'One', role: 'C++ Developer' });
    await userA.add({ company: 'Two', role: 'C Developer' });

    const plusSigns = await userA.get(`?search=${encodeURIComponent('C++')}`);
    const wildcard = await userA.get(`?search=${encodeURIComponent('.*')}`);

    expect(companies(plusSigns)).toEqual(['One']);
    expect(companies(wildcard)).toEqual([]);
  });

  it('sorts by newest, oldest and follow-up date, with undated ones last', async () => {
    await userA.add({ company: 'None' });
    await userA.add({ company: 'Late', followUpDate: '2026-05-01' });
    await userA.add({ company: 'Soon', followUpDate: '2026-04-01' });
    await userA.add({ company: 'Cleared', followUpDate: null });

    expect(companies(await userA.get())).toEqual(['Cleared', 'Soon', 'Late', 'None']);
    expect(companies(await userA.get('?sort=oldest'))).toEqual(['None', 'Late', 'Soon', 'Cleared']);
    expect(companies(await userA.get('?sort=followUp'))).toEqual([
      'Soon',
      'Late',
      'None',
      'Cleared',
    ]);
  });

  it('returns one page with pagination details', async () => {
    for (const company of ['One', 'Two', 'Three']) await userA.add({ company });

    const res = await userA.get('?page=2&limit=2');

    expect(companies(res)).toEqual(['One']);
    expect(res.body.data.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('returns 400 for a limit over 50', async () => {
    expect((await userA.get('?limit=51')).status).toBe(400);
  });
});

describe('one application', () => {
  it('can be read by its owner', async () => {
    const { id } = await userA.add();
    const res = await userA.get(`/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.application.id).toBe(id);
  });

  it('cannot be read, changed or deleted by another user', async () => {
    const { id } = await userA.add({ company: 'Private' });

    expect((await userB.get(`/${id}`)).status).toBe(404);
    expect((await userB.patch(id, { company: 'Hacked' })).status).toBe(404);
    expect((await userB.delete(id)).status).toBe(404);

    const res = await userA.get(`/${id}`);
    expect(res.body.data.application.company).toBe('Private');
  });

  it('returns 400 for an invalid id', async () => {
    const res = await userA.get('/not-an-id');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Invalid id');
  });

  it('changes only the fields that were sent', async () => {
    const { id } = await userA.add({ status: 'interview', notes: 'Call back' });
    const res = await userA.patch(id, { company: 'Renamed' });

    expect(res.status).toBe(200);
    expect(res.body.data.application).toMatchObject({
      company: 'Renamed',
      role: 'Intern',
      status: 'interview',
      notes: 'Call back',
    });
  });

  it('clears an optional field sent as null, but not a required one', async () => {
    const { id } = await userA.add({ followUpDate: '2026-04-01' });

    const cleared = await userA.patch(id, { followUpDate: null });
    const rejected = await userA.patch(id, { company: null });

    expect(cleared.body.data.application.followUpDate).toBeNull();
    expect(rejected.status).toBe(400);
  });

  it('is gone after being deleted', async () => {
    const { id } = await userA.add();

    expect((await userA.delete(id)).status).toBe(204);
    expect((await userA.get(`/${id}`)).status).toBe(404);
  });
});
