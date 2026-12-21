// Creates a demo user with realistic applications. Safe to run again: it replaces only
// the demo user's data. Run it with `npm run seed`.
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Application } from '../src/models/application.model.js';
import { User } from '../src/models/user.model.js';
import { registerUser } from '../src/services/auth.service.js';
import { logger } from '../src/utils/logger.js';

const DEMO_USER = { name: 'Demo Student', email: 'demo@applytrack.dev', password: 'Demo@1234' };

// Dates are relative to today, so the dashboard always has upcoming follow-ups.
// Each row: company, role, status, location, added days ago, follow-up in days, notes.
const ROWS = [
  ['Google', 'Software Engineering Intern', 'wishlist', 'Bengaluru', 1, null, 'Needs a referral'],
  ['Atlassian', 'Backend Intern', 'wishlist', 'Remote', 2, 6, 'Applications open next week'],
  ['Stripe', 'Full Stack Intern', 'wishlist', 'Remote', 4, null, null],
  ['Microsoft', 'SWE Intern', 'applied', 'Hyderabad', 3, 4, 'Applied through the careers page'],
  ['Razorpay', 'Backend Developer Intern', 'applied', 'Bengaluru', 6, 0, 'Email the recruiter'],
  ['Zerodha', 'Python Developer Intern', 'applied', 'Bengaluru', 9, null, null],
  ['Postman', 'API Platform Intern', 'applied', 'Bengaluru', 12, -2, 'No reply yet'],
  ['Freshworks', 'Frontend Intern', 'applied', 'Chennai', 15, null, 'Sent portfolio link'],
  ['Amazon', 'SDE Intern', 'oa', 'Hyderabad', 14, 2, 'Two coding questions in 90 minutes'],
  ['Flipkart', 'SDE Intern', 'oa', 'Bengaluru', 18, null, 'Test finished, waiting for results'],
  ['Swiggy', 'Backend Intern', 'interview', 'Bengaluru', 21, 1, 'Technical round 2'],
  ['Zoho', 'C++ Developer Intern', 'interview', 'Chennai', 25, 12, 'Revise pointers and STL'],
  ['Hasura', 'Developer Tools Intern', 'offer', 'Remote', 40, 20, 'Reply before the deadline'],
  ['Uber', 'Mobile Intern', 'rejected', 'Hyderabad', 45, null, 'Reapply next season'],
  ['Adobe', 'Web Developer Intern', 'rejected', 'Noida', 50, null, null],
];

function daysFromToday(days) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

function toApplication(user, [company, role, status, location, addedDaysAgo, followUpIn, notes]) {
  const addedOn = daysFromToday(-addedDaysAgo);
  return {
    user: user.id,
    company,
    role,
    status,
    location,
    notes,
    jobLink: `https://example.com/jobs/${company.toLowerCase()}`,
    appliedDate: status === 'wishlist' ? null : addedOn,
    followUpDate: followUpIn === null ? null : daysFromToday(followUpIn),
    createdAt: addedOn,
  };
}

async function removeDemoUser() {
  const user = await User.findOne({ email: DEMO_USER.email });
  if (!user) return;
  await Application.deleteMany({ user: user.id });
  await user.deleteOne();
}

try {
  await connectDB(env.MONGODB_URI);
  await removeDemoUser();
  const { user } = await registerUser(DEMO_USER);
  await Application.insertMany(ROWS.map((row) => toApplication(user, row)));
  logger.info(`Created ${ROWS.length} applications for ${DEMO_USER.email}`);
} catch (error) {
  logger.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
