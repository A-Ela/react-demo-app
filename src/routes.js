/** Single source of truth for application paths. */
export const ROUTES = {
  login: '/login',
  users: '/users',
  user: (id) => `/users/${id}`,
};
