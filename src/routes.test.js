import { ROUTES } from './routes';

describe('ROUTES', () => {
  test('exposes static paths', () => {
    expect(ROUTES.login).toBe('/login');
    expect(ROUTES.users).toBe('/users');
  });
  test('builds detail paths, including the router pattern', () => {
    expect(ROUTES.user(7)).toBe('/users/7');
    expect(ROUTES.user(':id')).toBe('/users/:id');
  });
});
