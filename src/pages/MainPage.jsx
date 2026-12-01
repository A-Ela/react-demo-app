import { useMemo, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import SearchBar from '../components/SearchBar';
import UserCard from '../components/UserCard';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFetch from '../hooks/useFetch';
import { getUsers } from '../services/api';
import { getErrorMessage } from '../services/errors';

export default function MainPage() {
  useDocumentTitle('Users');
  const { data: users, loading, error, retry } = useFetch(getUsers);
  const [query, setQuery] = useState('');
  const term = query.trim();

  const filtered = useMemo(() => {
    if (!users || !term) return users ?? [];
    const needle = term.toLowerCase();
    return users.filter(({ name, username, email }) =>
      [name, username, email].some((field) => field.toLowerCase().includes(needle))
    );
  }, [users, term]);

  return (
    <section>
      <h1>Users</h1>

      {loading && <Loader label="Loading users…" />}
      {error && <ErrorMessage message={getErrorMessage(error, 'users')} onRetry={retry} />}

      {users && (
        <>
          <SearchBar value={query} onChange={setQuery} />
          <p className="result-count" aria-live="polite">
            {term ? `${filtered.length} of ${users.length} users` : `${users.length} users`}
          </p>

          {filtered.length === 0 ? (
            <div className="notice">
              <p>{term ? `No users match “${term}”.` : 'No users found.'}</p>
              {term && (
                <button type="button" className="btn" onClick={() => setQuery('')}>
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <ul className="list">
              {filtered.map((user) => (
                <li key={user.id}>
                  <UserCard user={user} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
