// Tests the dashboard statistics.
import { expect, it } from 'vitest';
import { createClient } from './client.js';

/** Returns the date a number of days from today as YYYY-MM-DD, in UTC like the API. */
function daysFromToday(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

it('counts every status, including zeros, for the current user only', async () => {
  const userA = await createClient('a@example.com');
  const userB = await createClient('b@example.com');
  await userA.add({ status: 'applied' });
  await userA.add({ status: 'applied' });
  await userA.add({ status: 'offer' });
  await userB.add({ status: 'rejected' });

  const res = await userA.get('/stats');

  expect(res.status).toBe(200);
  expect(res.body.data).toEqual({
    total: 3,
    byStatus: { wishlist: 0, applied: 2, oa: 0, interview: 0, offer: 1, rejected: 0 },
    upcomingFollowUps: [],
  });
});

it('lists follow-ups from today to 7 days ahead, soonest first', async () => {
  const user = await createClient('a@example.com');
  for (const days of [8, 7, 0, -1, 3]) {
    await user.add({ company: `Day ${days}`, followUpDate: daysFromToday(days) });
  }

  const res = await user.get('/stats');

  const names = res.body.data.upcomingFollowUps.map((item) => item.company);
  expect(names).toEqual(['Day 0', 'Day 3', 'Day 7']);
});

it('lists at most 5 follow-ups', async () => {
  const user = await createClient('a@example.com');
  for (let i = 0; i < 6; i += 1) await user.add({ followUpDate: daysFromToday(1) });

  const res = await user.get('/stats');

  expect(res.body.data.upcomingFollowUps).toHaveLength(5);
});
