import { getUser, getUsers } from './api';

const mockFetch = (response) => {
  global.fetch = jest.fn().mockResolvedValue(response);
  return global.fetch;
};

describe('api service', () => {
  test('getUsers calls /users and returns JSON', async () => {
    const fetchMock = mockFetch({ ok: true, json: async () => [{ id: 1 }] });
    await expect(getUsers()).resolves.toEqual([{ id: 1 }]);
    expect(fetchMock).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/users', {
      signal: undefined,
    });
  });

  test('getUser calls /users/:id', async () => {
    const fetchMock = mockFetch({ ok: true, json: async () => ({ id: 7 }) });
    await expect(getUser(7)).resolves.toEqual({ id: 7 });
    expect(fetchMock.mock.calls[0][0]).toBe('https://jsonplaceholder.typicode.com/users/7');
  });

  test('throws when the response is not ok', async () => {
    mockFetch({ ok: false, status: 404 });
    await expect(getUser(999)).rejects.toThrow('Request failed with status 404');
  });
});

describe('api service – extra cases', () => {
  test('forwards the AbortSignal to fetch', async () => {
    const fetchMock = mockFetch({ ok: true, json: async () => [] });
    const { signal } = new AbortController();
    await getUsers({ signal });
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal });
  });

  test('reports server errors with their status code', async () => {
    mockFetch({ ok: false, status: 500 });
    await expect(getUsers()).rejects.toThrow('Request failed with status 500');
  });

  test('propagates network failures', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(getUsers()).rejects.toThrow('Failed to fetch');
  });
});
