import { ApiError, getErrorMessage } from './errors';

describe('ApiError', () => {
  test('keeps the status and a readable message', () => {
    const error = new ApiError(404);
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(404);
    expect(error.message).toBe('Request failed with status 404');
  });
});

describe('getErrorMessage', () => {
  test('404 names the missing resource', () => {
    expect(getErrorMessage(new ApiError(404), 'user')).toBe('We couldn’t find that user.');
  });
  test('defaults the resource name', () => {
    expect(getErrorMessage(new ApiError(404))).toBe('We couldn’t find that item.');
  });
  test.each([500, 502, 503])('%i is described as a server problem', (status) => {
    expect(getErrorMessage(new ApiError(status))).toMatch(/server had a problem/i);
  });
  test('network failures (TypeError from fetch) mention connectivity', () => {
    expect(getErrorMessage(new TypeError('Failed to fetch'))).toMatch(/couldn’t reach the server/i);
  });
  test.each([[new ApiError(400)], [new Error('weird')], ['text'], [undefined]])(
    'anything else falls back to a generic message (%p)',
    (error) => {
      expect(getErrorMessage(error)).toBe('Something went wrong. Please try again.');
    }
  );
  test('never leaks technical wording to users', () => {
    expect(getErrorMessage(new ApiError(500))).not.toMatch(/status|failed with/i);
  });
});
