// Input rules for creating, updating and listing applications.
import { z } from 'zod';
import { STATUSES } from '../utils/constants.js';

const requiredText = (label) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(100, `${label} must be at most 100 characters`);

const status = z.enum(STATUSES, `Status must be one of: ${STATUSES.join(', ')}`);

// Dates are calendar days. MongoDB stores them as midnight UTC.
const calendarDate = z.iso.date('Date must be a valid YYYY-MM-DD date');

/** Body of POST /applications. Optional fields accept null, meaning "empty". */
export const createApplicationSchema = z.object({
  company: requiredText('Company'),
  role: requiredText('Role'),
  status: status.optional(),
  location: z.string().trim().max(100, 'Location must be at most 100 characters').nullish(),
  jobLink: z
    .url({ protocol: /^https?$/, error: 'Job link must start with http:// or https://' })
    .nullish(),
  appliedDate: calendarDate.nullish(),
  followUpDate: calendarDate.nullish(),
  notes: z.string().trim().max(2000, 'Notes must be at most 2000 characters').nullish(),
});

/** Body of PATCH /applications/:id. Every field is optional; null clears an optional one. */
export const updateApplicationSchema = createApplicationSchema.partial();

/** Query of GET /applications. */
export const listApplicationsSchema = z.object({
  status: status.optional(),
  search: z.string().trim().max(100, 'Search must be at most 100 characters').default(''),
  sort: z
    .enum(['newest', 'oldest', 'followUp'], 'Sort must be newest, oldest or followUp')
    .default('newest'),
  page: z.coerce.number('Page must be a number').int().min(1).default(1),
  limit: z.coerce.number('Limit must be a number').int().min(1).max(50).default(10),
});
