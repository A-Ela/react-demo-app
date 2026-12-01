import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import PhoneInput from '../components/PhoneInput';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { ROUTES } from '../routes';
import { mockLogin } from '../services/auth';
import { formatPhone } from '../utils/phone';
import { DEMO_PHONE_DISPLAY, validatePhone } from '../utils/validators';

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to={ROUTES.users} replace />;

  // Put the message and the keyboard focus where the problem is.
  const fail = (message) => {
    setError(message);
    inputRef.current?.focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationError = validatePhone(phone);
    if (validationError) return fail(validationError);

    if (!mockLogin(phone)) {
      return fail(`This number isn’t registered. Use the demo number ${DEMO_PHONE_DISPLAY}.`);
    }

    login(formatPhone(phone));
    navigate(ROUTES.users, { replace: true });
  };

  // PhoneInput hands over the already-formatted number, so what the user sees is what gets saved.
  const handleChange = (formatted) => {
    setPhone(formatted);
    if (error) setError('');
  };

  return (
    <main className="login">
      <form className="login-panel" onSubmit={handleSubmit} noValidate>
        <p className="login-brand">React Demo App</p>
        <h1>Log in</h1>
        <p className="muted">Enter your phone number to continue.</p>

        <label htmlFor="phone">Phone number</label>
        <PhoneInput
          ref={inputRef}
          id="phone"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'phone-error phone-hint' : 'phone-hint'}
          autoComplete="tel"
        />
        <p id="phone-hint" className="hint">
          Start with your country code. Demo number: {DEMO_PHONE_DISPLAY}
        </p>
        {error && (
          <p id="phone-error" className="field-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block">
          Log in
        </button>
      </form>
    </main>
  );
}
