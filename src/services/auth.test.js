import { mockLogin } from './auth';

describe('mockLogin', () => {
  test.each(['+254712345678', ' +254712345678 ', '+254 712 345678', '+254-712-345-678', '+254 (712) 345 678'])(
    'accepts the demo number written as %p',
    (value) => expect(mockLogin(value)).toBe(true)
  );

  test.each([
    '+254700000000', // valid Kenyan number, not the demo one
    '+254712345679',
    '+971501234567', // valid, other country
    '+254 7123 4567', // wrong digit count
    '0712345678', // no country code
    '',
  ])('rejects %p', (value) => expect(mockLogin(value)).toBe(false));
});
