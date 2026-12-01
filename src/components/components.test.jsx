import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { getInitials } from './Avatar';
import ErrorMessage from './ErrorMessage';
import Loader from './Loader';
import SearchBar from './SearchBar';
import UserCard from './UserCard';

describe('Loader', () => {
  test('has a default label and status role', () => {
    render(<Loader />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });
  test('accepts a custom label', () => {
    render(<Loader label="Loading users…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading users…');
  });
});

describe('ErrorMessage', () => {
  test('announces the message with the alert role', () => {
    render(<ErrorMessage message="Oops" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Oops');
  });
  test('renders no retry button without onRetry', () => {
    render(<ErrorMessage message="Oops" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
  test('calls onRetry when the button is clicked', async () => {
    const onRetry = jest.fn();
    render(<ErrorMessage message="Oops" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('SearchBar', () => {
  test('is labelled and shows the controlled value', () => {
    render(<SearchBar value="abc" onChange={() => {}} />);
    expect(screen.getByRole('searchbox', { name: /search users/i })).toHaveValue('abc');
  });
  test('reports each keystroke', async () => {
    const onChange = jest.fn();
    render(<SearchBar value="" onChange={onChange} />);
    await userEvent.type(screen.getByRole('searchbox'), 'ab');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith('b'); // controlled input: value prop stays ''
  });
});

describe('UserCard', () => {
  const renderCard = (user) =>
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <UserCard user={user} />
      </MemoryRouter>
    );

  test('links to the detail page and shows name, email and username', () => {
    renderCard({ id: 4, name: 'Patricia Lebsack', username: 'Karianne', email: 'Julianne.OConner@kory.org' });
    expect(screen.getByRole('link')).toHaveAttribute('href', '/users/4');
    expect(screen.getByText('Patricia Lebsack')).toBeInTheDocument();
    expect(screen.getByText('@Karianne')).toBeInTheDocument();
    expect(screen.getByText('Julianne.OConner@kory.org')).toBeInTheDocument();
  });

  test('avatar uses at most two initials', () => {
    const { container } = renderCard({ id: 1, name: 'Mrs. Dennis Schulist', username: 'u', email: 'e' });
    expect(container.querySelector('.avatar')).toHaveTextContent('DS'); // "Mrs." is skipped
  });

  test('handles single-word names', () => {
    const { container } = renderCard({ id: 1, name: 'Cher', username: 'u', email: 'e' });
    expect(container.querySelector('.avatar')).toHaveTextContent('C');
  });
});

describe('getInitials', () => {
  test.each([
    ['Leanne Graham', 'LG'],
    ['Mrs. Dennis Schulist', 'DS'],
    ['Dr. Jane Q. Public', 'JQ'],
    ['Cher', 'C'],
    ['  spaced   out  ', 'SO'],
    ['', ''],
    [undefined, ''],
  ])('%p -> %p', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});
