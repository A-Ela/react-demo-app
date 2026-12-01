import { toE164 } from '../utils/phone';
import { DEMO_PHONE } from '../utils/validators';

/** Mock login logic: only the demo number is accepted, however it was formatted. */
export function mockLogin(phone) {
  return toE164(phone) === DEMO_PHONE;
}
