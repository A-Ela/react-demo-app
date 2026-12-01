/** Thrown by the API layer when the server answers with a non-2xx status. */
export class ApiError extends Error {
  constructor(status) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Turns any thrown value into a short, user-facing sentence.
 * Technical details stay in the Error object; people only see what they can act on.
 * @param {unknown} error
 * @param {string} resource  singular noun used in "not found" messages, e.g. "user"
 */
export function getErrorMessage(error, resource = 'item') {
  if (error instanceof ApiError) {
    if (error.status === 404) return `We couldn’t find that ${resource}.`;
    if (error.status >= 500) return 'The server had a problem. Please try again in a moment.';
  }
  if (error instanceof TypeError) {
    return 'We couldn’t reach the server. Check your connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}
