import { AsYouType, getExampleNumber, parsePhoneNumberWithError } from 'libphonenumber-js';
import examples from 'libphonenumber-js/examples.mobile.json';

/**
 * Phone numbers are validated against the real numbering plan of each country
 * (via libphonenumber): the country code decides how many digits are valid,
 * so a UAE number (9 digits after +971) and a US number (10 digits after +1)
 * are each checked with their own rules.
 */

/** E.164 allows at most 15 digits, country code included. */
const MAX_DIGITS = 15;

// An optional leading "+", then digits and the separators people naturally type.
const ALLOWED_CHARS = /^\+?[\d\s\-().]*$/;

const isSignificant = (char) => /[\d+]/.test(char);

/**
 * Formats what the user is typing in international format, e.g. "+971 50 123 4567".
 * Spaces, dashes, dots and brackets are dropped and the number is regrouped
 * the way that country writes it. Input that can't be formatted yet (no leading +,
 * or stray characters) is returned untouched so the user can see and fix it.
 */
export function formatPhoneInput(raw) {
  const text = raw.trimStart();
  if (!text.startsWith('+') || !ALLOWED_CHARS.test(text)) return raw;

  const digits = text.replace(/\D/g, '').slice(0, MAX_DIGITS);
  return new AsYouType().input(`+${digits}`);
}

/** How many digits (and the +) appear in `text`; used to keep the caret in place while reformatting. */
export function countSignificant(text) {
  return [...text].filter(isSignificant).length;
}

/** Caret index in `text` that sits right after its `count`-th digit (or +). */
export function caretAfter(text, count) {
  if (count <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (isSignificant(text[i])) {
      seen += 1;
      if (seen === count) return i + 1;
    }
  }
  return text.length;
}

/** Returns the parsed number when it is valid for its country, otherwise null. */
export function parsePhone(value) {
  try {
    const number = parsePhoneNumberWithError((value ?? '').trim());
    return number.isValid() ? number : null;
  } catch {
    return null;
  }
}

/** International display format of a valid number ("+254 712 345678"); other input is returned as is. */
export function formatPhone(value) {
  return parsePhone(value)?.formatInternational() ?? value;
}

/** Canonical "+254712345678" form of a valid number, or null. Handy for comparisons and back ends. */
export function toE164(value) {
  return parsePhone(value)?.number ?? null;
}

function invalidNumberMessage(text) {
  const typed = new AsYouType();
  typed.input(text);
  const code = typed.getCallingCode();
  if (!code) return 'Check the country code and the number of digits.';

  const country = typed.getCountry();
  const example = country ? getExampleNumber(country, examples) : undefined;
  return example
    ? `That isn’t a valid number for +${code}. Numbers there look like ${example.formatInternational()}.`
    : `That isn’t a valid number for +${code}. Check the number of digits.`;
}

/** Returns a user-facing error for an invalid phone number, or '' when it is valid. */
export function getPhoneError(value) {
  const text = (value ?? '').trim();

  if (!text) return 'Phone number is required.';
  if (!ALLOWED_CHARS.test(text)) {
    return 'Use only digits, spaces, dashes and brackets, with a + only at the start.';
  }
  if (!text.startsWith('+')) return 'Start with your country code, for example +254 or +971.';
  if (!/\d/.test(text)) return 'Enter your country code and number after the +.';

  let number;
  try {
    number = parsePhoneNumberWithError(text);
  } catch (error) {
    if (error.message === 'INVALID_COUNTRY') {
      return 'That country code isn’t recognised. Check the digits after the +.';
    }
  }
  return number?.isValid() ? '' : invalidNumberMessage(text);
}
