import { DEMO_PHONE, DEMO_PHONE_DISPLAY, validatePhone } from './validators';

describe('validatePhone', () => {
  test('accepts the demo number in any common format', () => {
    ['+254712345678', '+254 712 345678', '+254-712-345-678', '+254 (712) 345 678', ' +254712345678 '].forEach(
      (value) => expect(validatePhone(value)).toBe('')
    );
  });

  test('accepts valid numbers from other countries', () => {
    expect(validatePhone('+971 50 123 4567')).toBe('');
    expect(validatePhone('+1 415 555 2671')).toBe('');
    expect(validatePhone('+44 7911 123456')).toBe('');
  });

  test.each(['', '   ', undefined, null])('rejects empty input %p as required', (value) => {
    expect(validatePhone(value)).toMatch(/required/i);
  });

  test.each(['0712345678', '254712345678', '971501234567'])('%s: no + means no country code', (value) => {
    expect(validatePhone(value)).toMatch(/start with your country code/i);
  });

  test.each(['+254', '+25471234567', '+2547123456789', '+971 50 123 456'])(
    '%s has the wrong number of digits for its country',
    (value) => {
      expect(validatePhone(value)).toMatch(/valid number for \+\d+/);
    }
  );

  test.each(['+999 123456789', '+0712345678'])('%s has an unknown country code', (value) => {
    expect(validatePhone(value)).toMatch(/isn’t recognised/);
  });

  test.each(['++254712345678', '+254-712-345-678abc', '+254７１２３４５６７８'])('rejects malformed %s', (value) => {
    expect(validatePhone(value)).not.toBe('');
  });
});

describe('demo constants', () => {
  test('DEMO_PHONE_DISPLAY is the demo number as the app shows it', () => {
    expect(DEMO_PHONE).toBe('+254712345678');
    expect(DEMO_PHONE_DISPLAY).toBe('+254 712 345678');
  });
});
