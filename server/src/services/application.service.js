// Application logic and database access. Every query includes the user's id, so nobody
// can read or change someone else's applications.
import mongoose from 'mongoose';
import { Application } from '../models/application.model.js';
import { ApiError } from '../utils/ApiError.js';
import { STATUSES } from '../utils/constants.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const FOLLOW_UP_WINDOW_DAYS = 7;
const MAX_UPCOMING_FOLLOW_UPS = 5;

// `_id` breaks ties, so items never repeat or go missing between pages.
const SORT_ORDERS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  followUp: { hasNoFollowUp: 1, followUpDate: 1, _id: 1 },
};

// Without this, a search for "C++" would be read as an invalid regular expression.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilter(userId, { status, search }) {
  // aggregate() sends values to MongoDB as they are, while find() converts them to the
  // schema's types. The id must be an ObjectId here, or it would match nothing.
  const filter = { user: new mongoose.Types.ObjectId(userId) };

  if (status) filter.status = status;

  if (search) {
    const pattern = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  return filter;
}

// Throws the same 404 for a missing application and for one owned by another user,
// so the response does not reveal that the other user's application exists.
function assertFound(application) {
  if (!application) throw new ApiError(404, 'Application not found');
  return application;
}

/**
 * Lists one page of a user's applications.
 * @param {string} userId
 * @param {{ status?: string, search: string, sort: string, page: number, limit: number }} options
 * @returns {Promise<{ items: Application[], pagination: object }>}
 */
export async function listApplications(userId, options) {
  const { sort, page, limit } = options;
  const filter = buildFilter(userId, options);

  // MongoDB sorts missing dates first, so this flag pushes them to the end instead.
  const flagMissingFollowUp = {
    $addFields: { hasNoFollowUp: { $eq: [{ $ifNull: ['$followUpDate', null] }, null] } },
  };

  const [documents, total] = await Promise.all([
    Application.aggregate([
      { $match: filter },
      ...(sort === 'followUp' ? [flagMissingFollowUp] : []),
      { $sort: SORT_ORDERS[sort] },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $unset: 'hasNoFollowUp' },
    ]),
    Application.countDocuments(filter),
  ]);

  return {
    // aggregate() returns plain objects; hydrate() makes them models, so toJSON applies.
    items: documents.map((document) => Application.hydrate(document)),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

async function countByStatus(userId) {
  const groups = await Application.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  // MongoDB only returns statuses that occur, so start every status at zero.
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const { _id: status, count } of groups) counts[status] = count;
  return counts;
}

function findUpcomingFollowUps(userId) {
  // Dates are stored as midnight UTC, so the range starts at midnight too. Starting
  // from the current time would leave out follow-ups due today.
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const lastDay = new Date(startOfToday.getTime() + FOLLOW_UP_WINDOW_DAYS * DAY_IN_MS);

  return Application.find({ user: userId, followUpDate: { $gte: startOfToday, $lte: lastDay } })
    .sort({ followUpDate: 1, _id: 1 })
    .limit(MAX_UPCOMING_FOLLOW_UPS);
}

/**
 * Summarises a user's applications for the dashboard.
 * @param {string} userId
 * @returns {Promise<{ total: number, byStatus: Record<string, number>, upcomingFollowUps: Application[] }>}
 */
export async function getStats(userId) {
  const [byStatus, upcomingFollowUps] = await Promise.all([
    countByStatus(userId),
    findUpcomingFollowUps(userId),
  ]);
  const total = Object.values(byStatus).reduce((sum, count) => sum + count, 0);

  return { total, byStatus, upcomingFollowUps };
}

/**
 * Creates an application owned by the user.
 * @param {string} userId
 * @param {object} input validated application fields
 * @returns {Promise<Application>}
 */
export async function createApplication(userId, input) {
  return Application.create({ ...input, user: userId });
}

/**
 * Finds one of the user's applications.
 * @param {string} userId
 * @param {string} id
 * @returns {Promise<Application>}
 * @throws {ApiError} 404 if it does not exist or belongs to someone else
 */
export async function getApplication(userId, id) {
  return assertFound(await Application.findOne({ _id: id, user: userId }));
}

/**
 * Changes only the given fields of one of the user's applications.
 * @param {string} userId
 * @param {string} id
 * @param {object} changes validated fields to change
 * @returns {Promise<Application>} the updated application
 * @throws {ApiError} 404 if it does not exist or belongs to someone else
 */
export async function updateApplication(userId, id, changes) {
  const application = await Application.findOneAndUpdate(
    { _id: id, user: userId },
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  );
  return assertFound(application);
}

/**
 * Deletes one of the user's applications.
 * @param {string} userId
 * @param {string} id
 * @returns {Promise<void>}
 * @throws {ApiError} 404 if it does not exist or belongs to someone else
 */
export async function deleteApplication(userId, id) {
  assertFound(await Application.findOneAndDelete({ _id: id, user: userId }));
}
