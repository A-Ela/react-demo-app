import { ApiError } from './errors';

const BASE_URL = 'https://jsonplaceholder.typicode.com';

async function request(path, { signal } = {}) {
  const response = await fetch(`${BASE_URL}${path}`, { signal });
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}

export const getUsers = (options) => request('/users', options);
export const getUser = (id, options) => request(`/users/${id}`, options);
