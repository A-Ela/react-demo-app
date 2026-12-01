import {
  caretAfter,
  countSignificant,
  formatPhone,
  formatPhoneInput,
  getPhoneError,
  parsePhone,
  toE164,
} from './phone';

// [country, canonical E.164, display format]. National length differs by country.
const VALID = [
  ['Kenya', '+254712345678', '+254 712 345678'],
  ['UAE', '+971501234567', '+971 50 123 4567'],
  ['USA', '+14155552671', '+1 415 555 2671'],
  ['UK', '+447911123456', '+44 7911 123456'],
  ['India', '+919876543210', '+91 98765 43210'],
  ['Germany', '+4915123456789', '+49 1512 3456789'],
  ['France', '+33612345678', '+33 6 12 34 56 78'],
  ['Australia', '+61412345678', '+61 412 345 678'],
  ['Japan', '+819012345678', '+81 90 1234 5678'],
];

describe('valid numbers from different countries', () => {
  test.each(VALID)('%s %s is accepted and displayed as %s', (_country, e164, display) => {
    expect(getPhoneError(e164)).toBe('');
    expect(formatPhone(e164)).toBe(display);
    expect(toE164(display)).toBe(e164);
  });

  test.each(VALID)('%s: the live formatter and the final formatter agree', (_c, e164, display) => {
    expect(formatPhoneInput(e164)).toBe(display);
    expect(formatPhoneInput(display)).toBe(display); // idempotent: re-formatting changes nothing
  });
});

describe('spaces, dashes, dots and brackets are handled gracefully', () => {
  test.each([
    '+971501234567',
    '+971 50 123 4567',
    '+971-50-123-4567',
    '+971 (50) 123-4567',
    '+971.50.123.4567',
    '  +971   50   123   4567  ',
  ])('%p is valid and normalised', (input) => {
    expect(getPhoneError(input)).toBe('');
    expect(formatPhone(input)).toBe('+971 50 123 4567');
    expect(toE164(input)).toBe('+971501234567');
  });
});

describe('the country code decides how many digits are valid', () => {
  test('UAE numbers have 9 digits after the code, US numbers have 10', () => {
    expect(getPhoneError('+971 50 123 4567')).toBe(''); // 9 national digits: valid in the UAE
    expect(getPhoneError('+1 415 555 267')).not.toBe(''); // 9 national digits: too short in the US
    expect(getPhoneError('+1 415 555 2671')).toBe(''); // 10 national digits: valid in the US
    expect(getPhoneError('+971 501 234 5678')).not.toBe(''); // 10 national digits: too long in the UAE
  });

  test.each([
    ['too short', '+971 50 123 456'],
    ['too long', '+971 50 123 45678'],
    ['Kenya too short', '+254 71234567'],
    ['Kenya too long', '+254 7123456789'],
    ['only the country code', '+254'],
    ['UK too short', '+44 7911 12345'],
  ])('rejects %s (%s)', (_label, value) => {
    expect(getPhoneError(value)).toMatch(/isn’t a valid number for \+\d+/);
  });

  test('the error quotes the country code and a correctly formatted example', () => {
    expect(getPhoneError('+971 50 123 456')).toBe(
      'That isn’t a valid number for +971. Numbers there look like +971 50 123 4567.'
    );
  });

  test('falls back to a plain message when the country cannot be told yet', () => {
    expect(getPhoneError('+1')).toBe('That isn’t a valid number for +1. Check the number of digits.');
    expect(getPhoneError('+1 4')).toBe('That isn’t a valid number for +1. Check the number of digits.');
  });

  test('asks for a complete country code when only part of one was entered', () => {
    expect(getPhoneError('+25')).toBe('Check the country code and the number of digits.');
    expect(getPhoneError('+2')).toBe('Check the country code and the number of digits.');
  });
});

describe('the country code itself', () => {
  test.each(['0712345678', '254712345678', '971501234567', '(971) 50 123 4567'])(
    'must start with a + (%p)',
    (value) => {
      expect(getPhoneError(value)).toMatch(/start with your country code/i);
    }
  );

  test.each(['+999 123 456 789', '+0 712 345 678', '+0712345678'])('rejects unknown code %p', (value) => {
    expect(getPhoneError(value)).toMatch(/country code isn’t recognised/);
  });

  test('a bare + asks for a country code', () => {
    expect(getPhoneError('+')).toMatch(/enter your country code/i);
    expect(getPhoneError('+ - ()')).toMatch(/enter your country code/i);
  });
});

describe('required and malformed input', () => {
  test.each(['', '   ', undefined, null])('%p is required', (value) => {
    expect(getPhoneError(value)).toBe('Phone number is required.');
  });

  test.each(['+971abc501234567', '+971 50 123 4567 ext 2', '+971+501234567', '+971_50_123_4567', '+٩٧١٥٠١٢٣٤٥٦٧'])(
    'rejects stray characters in %p',
    (value) => {
      expect(getPhoneError(value)).toMatch(/only digits/i);
    }
  );
});

describe('parsePhone / formatPhone / toE164 with bad input', () => {
  test('return safe fallbacks instead of throwing', () => {
    expect(parsePhone('not a number')).toBeNull();
    expect(parsePhone(undefined)).toBeNull();
    expect(parsePhone('+254')).toBeNull();
    expect(formatPhone('abc')).toBe('abc');
    expect(toE164('+971 50')).toBeNull();
  });
});

describe('formatPhoneInput (live typing)', () => {
  test('regroups progressively as digits are added', () => {
    expect(formatPhoneInput('+')).toBe('+');
    expect(formatPhoneInput('+2547')).toBe('+254 7');
    expect(formatPhoneInput('+254712')).toBe('+254 712');
    expect(formatPhoneInput('+254712345678')).toBe('+254 712 345678');
  });

  test('removes a trailing separator the user just typed', () => {
    expect(formatPhoneInput('+254 712 ')).toBe('+254 712');
  });

  test('drops leading whitespace', () => {
    expect(formatPhoneInput('   +971501234567')).toBe('+971 50 123 4567');
  });

  test('caps the number at 15 digits (the E.164 maximum)', () => {
    const result = formatPhoneInput('+4479111234567890123456789');
    expect(result.replace(/\D/g, '')).toHaveLength(15);
  });

  test.each(['', '0712345678', '254712345678', '+254abc', '+25+4', 'hello'])(
    'leaves %p untouched so the mistake stays visible',
    (value) => {
      expect(formatPhoneInput(value)).toBe(value);
    }
  );
});

describe('caret helpers', () => {
  test('countSignificant counts digits and the +', () => {
    expect(countSignificant('+254 7')).toBe(5);
    expect(countSignificant(' -() ')).toBe(0);
  });

  test('caretAfter finds the position after the n-th digit', () => {
    expect(caretAfter('+254 712', 0)).toBe(0);
    expect(caretAfter('+254 712', 4)).toBe(4); // right after "+254", before the space
    expect(caretAfter('+254 712', 5)).toBe(6); // after the "7"
    expect(caretAfter('+254 712', 99)).toBe(8); // past the end -> end
  });
});
