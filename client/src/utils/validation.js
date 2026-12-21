// Client-side copies of the API's input rules, so mistakes show up before a request is sent.
// The API checks everything again: these rules are for convenience, not security.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

/** Removes the fields that have no error message. */
function onlyErrors(messages) {
  return Object.fromEntries(Object.entries(messages).filter(([, message]) => message));
}

function checkEmail(email) {
  if (!email.trim()) return 'Email is required';
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address';
  return null;
}

function checkName(name) {
  const { length } = name.trim();
  if (length === 0) return 'Name is required';
  if (length < 2) return 'Name must be at least 2 characters';
  if (length > 50) return 'Name must be at most 50 characters';
  return null;
}

function checkNewPassword(password) {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) return 'Password is too long';
  return null;
}

function checkRequiredText(label, text) {
  if (!text.trim()) return `${label} is required`;
  return checkLength(label, text, 100);
}

function checkLength(label, text, max) {
  return text.trim().length > max ? `${label} must be at most ${max} characters` : null;
}

function checkJobLink(link) {
  if (!link.trim()) return null;
  const isWebLink = /^https?:\/\//i.test(link.trim()) && URL.canParse(link.trim());
  return isWebLink ? null : 'Job link must start with http:// or https://';
}

/**
 * Checks the add/edit application form.
 * @param {Record<string, string>} values
 * @returns {Record<string, string>} a message per invalid field
 */
export function validateApplication(values) {
  return onlyErrors({
    company: checkRequiredText('Company', values.company),
    role: checkRequiredText('Role', values.role),
    location: checkLength('Location', values.location, 100),
    jobLink: checkJobLink(values.jobLink),
    notes: checkLength('Notes', values.notes, 2000),
  });
}

/**
 * Checks the login form.
 * @param {{ email: string, password: string }} values
 * @returns {Record<string, string>} a message per invalid field
 */
export function validateLogin({ email, password }) {
  return onlyErrors({
    email: checkEmail(email),
    password: password ? null : 'Password is required',
  });
}

/**
 * Checks the registration form.
 * @param {{ name: string, email: string, password: string }} values
 * @returns {Record<string, string>} a message per invalid field
 */
export function validateRegister({ name, email, password }) {
  return onlyErrors({
    name: checkName(name),
    email: checkEmail(email),
    password: checkNewPassword(password),
  });
}
