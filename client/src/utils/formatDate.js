// Date helpers. The API sends a calendar day as midnight UTC, such as
// 2026-03-01T00:00:00.000Z. Reading it in the local time zone could show the day before,
// so these helpers only ever use its date part.

/**
 * Formats an API date for reading, such as "1 Mar 2026".
 * @param {string | null | undefined} isoDate
 * @returns {string} a dash when there is no date
 */
export function formatDate(isoDate) {
  if (!isoDate) return '–';
  return new Date(isoDate).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Converts an API date to the YYYY-MM-DD form that date inputs use.
 * @param {string | null | undefined} isoDate
 * @returns {string} an empty string when there is no date
 */
export function toDateInputValue(isoDate) {
  return isoDate ? isoDate.slice(0, 10) : '';
}

/**
 * Tells whether an API date is before today, by the user's own calendar.
 * @param {string} isoDate
 * @returns {boolean}
 */
export function isPastDay(isoDate) {
  // The en-CA locale writes dates as YYYY-MM-DD, which sort correctly as text.
  const today = new Date().toLocaleDateString('en-CA');
  return toDateInputValue(isoDate) < today;
}
