import { formatPhone, getPhoneError } from './phone';

/** The one number the mock login accepts, in canonical form. */
export const DEMO_PHONE = '+254712345678';
/** The same number as the app displays and stores it. */
export const DEMO_PHONE_DISPLAY = formatPhone(DEMO_PHONE);

/** Returns an error message for an invalid phone number, or '' when valid. */
export function validatePhone(value) {
  return getPhoneError(value);
}
