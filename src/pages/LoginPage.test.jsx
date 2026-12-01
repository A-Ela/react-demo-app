import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AUTH_STORAGE_KEY } from '../context/AuthContext';
import { renderApp } from '../test/renderApp';
import { DEMO_PHONE, DEMO_PHONE_DISPLAY } from '../utils/validators';

jest.mock('../services/api', () => ({ getUsers: jest.fn(), getUser: jest.fn() }));
import { getUsers } from '../services/api';
import { users } from '../test/fixtures';

const submit = async (value) => {
  const user = userEvent.setup();
  const input = screen.getByLabelText(/phone number/i);
  if (value) await user.type(input, value);
  await user.click(screen.getByRole('button', { name: /log in/i }));
  return user;
};

describe('LoginPage', () => {
  beforeEach(() => getUsers.mockResolvedValue(users));

  test('unauthenticated visitors are sent to the login page', () => {
    renderApp({ route: '/users' });
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
  });

  test('shows a required error when the field is empty', async () => {
    renderApp({ route: '/login' });
    await submit('');
    expect(screen.getByRole('alert')).toHaveTextContent(/required/i);
  });

  test('shows an error when the country code is missing', async () => {
    renderApp({ route: '/login' });
    await submit('0712345678');
    expect(screen.getByRole('alert')).toHaveTextContent(/start with your country code/i);
    expect(screen.getByLabelText(/phone number/i)).toHaveAttribute('aria-invalid', 'true');
  });

  test('shows an error for a valid-format number that the mock does not accept', async () => {
    renderApp({ route: '/login' });
    await submit('+254700000000');
    expect(screen.getByRole('alert')).toHaveTextContent(/isn’t registered/i);
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });

  test('clears the error as soon as the user edits the field', async () => {
    renderApp({ route: '/login' });
    const user = await submit('');
    await user.type(screen.getByLabelText(/phone number/i), '+');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('valid login stores the session and redirects to the main page', async () => {
    renderApp({ route: '/login' });
    await submit(DEMO_PHONE);
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe(DEMO_PHONE_DISPLAY);
  });

  test('an already logged-in user is redirected away from /login', async () => {
    renderApp({ route: '/login', loggedIn: true });
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
  });
});

describe('LoginPage – extra cases', () => {
  beforeEach(() => getUsers.mockResolvedValue(users));

  test('initial state: no error, field not flagged invalid, demo number shown as a hint', () => {
    renderApp({ route: '/login' });
    const input = screen.getByLabelText(/phone number/i);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(input).toHaveAccessibleDescription(`Start with your country code. Demo number: ${DEMO_PHONE_DISPLAY}`);
  });

  test('moves keyboard focus to the field when validation fails', async () => {
    renderApp({ route: '/login' });
    await submit('');
    expect(screen.getByLabelText(/phone number/i)).toHaveFocus();
  });

  test('sets the page title', () => {
    renderApp({ route: '/login' });
    expect(document.title).toBe('Log in · React Demo App');
  });

  test('error message is linked to the input for screen readers', async () => {
    renderApp({ route: '/login' });
    await submit('123');
    const input = screen.getByLabelText(/phone number/i);
    expect(input).toHaveAccessibleDescription(expect.stringMatching(/country code.*demo number/i));
    expect(document.getElementById('phone-error')).toHaveTextContent(/country code/i);
  });

  test('pressing Enter submits the form', async () => {
    renderApp({ route: '/login' });
    await userEvent.type(screen.getByLabelText(/phone number/i), `${DEMO_PHONE}{enter}`);
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
  });

  test('whitespace around a valid number is accepted', async () => {
    renderApp({ route: '/login' });
    await submit(`  ${DEMO_PHONE}  `);
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe(DEMO_PHONE_DISPLAY);
  });

  test.each([
    ['+254712', /valid number for \+254/],
    ['+2547123456789', /valid number for \+254/],
    ['+254abc123456', /only digits/],
    ['+999123456789', /country code isn’t recognised/],
  ])('invalid input %s shows the matching error and does not log in', async (value, message) => {
    renderApp({ route: '/login' });
    await submit(value);
    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('heading', { name: /log in/i })).toBeInTheDocument();
  });

  test('a corrected number logs in after a failed attempt', async () => {
    renderApp({ route: '/login' });
    const user = await submit('+254700000000');
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.clear(screen.getByLabelText(/phone number/i));
    await user.type(screen.getByLabelText(/phone number/i), DEMO_PHONE);
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('heading', { name: /users/i })).toBeInTheDocument();
  });
});

describe('LoginPage – country-aware phone input', () => {
  beforeEach(() => getUsers.mockResolvedValue(users));
  const phoneField = () => screen.getByLabelText(/phone number/i);

  test('formats the number as the user types, so they can check it before submitting', async () => {
    renderApp({ route: '/login' });
    await userEvent.type(phoneField(), '+254712345678');
    expect(phoneField()).toHaveValue('+254 712 345678');
  });

  test('dashes, dots and brackets are cleaned up automatically', async () => {
    renderApp({ route: '/login' });
    await userEvent.type(phoneField(), '+254-(712).345-678');
    expect(phoneField()).toHaveValue('+254 712 345678');
  });

  test('a pasted number is formatted straight away', async () => {
    renderApp({ route: '/login' });
    await userEvent.click(phoneField());
    await userEvent.paste('+971 (50) 123-4567');
    expect(phoneField()).toHaveValue('+971 50 123 4567');
  });

  test('editing a formatted number reformats it again', async () => {
    renderApp({ route: '/login' });
    const user = userEvent.setup();
    await user.type(phoneField(), '+971501234567');
    expect(phoneField()).toHaveValue('+971 50 123 4567');
    await user.type(phoneField(), '{Backspace}{Backspace}');
    expect(phoneField()).toHaveValue('+971 50 123 45');
  });

  test('the saved and displayed number is exactly what the field showed', async () => {
    renderApp({ route: '/login' });
    const user = userEvent.setup();
    await user.type(phoneField(), '+254 712-345-678');
    const shown = phoneField().value;
    await user.click(screen.getByRole('button', { name: /log in/i }));
    await screen.findByRole('heading', { name: /users/i });
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe(shown);
    expect(screen.getByText(shown)).toBeInTheDocument(); // header
  });

  test('a valid number from another country passes validation, then hits the mock login', async () => {
    renderApp({ route: '/login' });
    await submit('+971501234567');
    expect(screen.getByRole('alert')).toHaveTextContent(/isn’t registered/i);
    expect(phoneField()).toHaveValue('+971 50 123 4567');
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
  });

  test('applies each country’s own length rules', async () => {
    renderApp({ route: '/login' });
    const user = await submit('+971 50 123 456'); // UAE: one digit short
    expect(screen.getByRole('alert')).toHaveTextContent(
      'That isn’t a valid number for +971. Numbers there look like +971 50 123 4567.'
    );
    await user.clear(phoneField());
    await user.type(phoneField(), '+14155552671'); // US: 10 digits is right
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/isn’t registered/i); // valid, just not the demo user
  });

  test('a number without a + is left as typed and explained', async () => {
    renderApp({ route: '/login' });
    await submit('971501234567');
    expect(phoneField()).toHaveValue('971501234567');
    expect(screen.getByRole('alert')).toHaveTextContent(/start with your country code/i);
  });
});
