// The one configured Axios instance. It adds the login token to requests, unwraps
// successful responses and turns every failure into an Error with a readable message.
import axios from 'axios';

/** Where the login token is kept in localStorage. */
export const TOKEN_KEY = 'applytrack_token';

let handleSessionExpired = () => {};

/**
 * Registers what to do when the API rejects the token. AuthContext uses this to log out,
 * because this file is not a component and cannot reach React state itself.
 * @param {() => void} handler
 */
export function onSessionExpired(handler) {
  handleSessionExpired = handler;
}

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Converts an Axios failure into an Error the UI can show.
 * `details` holds the API's per-field messages, if there are any.
 */
function toReadableError(axiosError) {
  const apiError = axiosError.response?.data?.error;
  const message =
    apiError?.message ?? 'Cannot reach the server. Check your connection and try again.';
  return Object.assign(new Error(message), { details: apiError?.details ?? [] });
}

client.interceptors.response.use(
  // The API wraps results as { success, data }. Callers only need the data.
  (response) => response.data.data,
  (axiosError) => {
    // A 401 without a token is a failed login, not an expired session.
    const sentToken = Boolean(axiosError.config?.headers?.Authorization);
    if (axiosError.response?.status === 401 && sentToken) handleSessionExpired();

    return Promise.reject(toReadableError(axiosError));
  },
);

export default client;
