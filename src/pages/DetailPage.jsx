import { Link, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useFetch from '../hooks/useFetch';
import { ROUTES } from '../routes';
import { getUser } from '../services/api';
import { getErrorMessage } from '../services/errors';

// "1-770-736-8031 x56442" -> "17707368031" (drop the extension, keep digits and a leading +)
const toTelHref = (phone) => `tel:${phone.replace(/\s*x.*$/i, '').replace(/[^\d+]/g, '')}`;
const toWebHref = (site) => (/^https?:\/\//i.test(site) ? site : `https://${site}`);

function Section({ title, children }) {
  return (
    <>
      <h2>{title}</h2>
      <dl>{children}</dl>
    </>
  );
}

function Field({ label, children }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </>
  );
}

export default function DetailPage() {
  const { id } = useParams();
  const { data: user, loading, error, retry } = useFetch((opts) => getUser(id, opts), [id]);
  useDocumentTitle(user?.name ?? 'User');

  return (
    <section>
      <Link to={ROUTES.users} className="back-link">
        Back to users
      </Link>

      {loading && <Loader label="Loading user…" />}
      {error && <ErrorMessage message={getErrorMessage(error, 'user')} onRetry={retry} />}

      {user && (
        <article className="detail">
          <header className="detail-head">
            <Avatar name={user.name} size="lg" />
            <div>
              <h1>{user.name}</h1>
              <p className="muted">@{user.username}</p>
            </div>
          </header>

          <Section title="Contact">
            <Field label="Email">
              <a href={`mailto:${user.email}`}>{user.email}</a>
            </Field>
            <Field label="Phone">
              <a href={toTelHref(user.phone)}>{user.phone}</a>
            </Field>
            <Field label="Website">
              <a href={toWebHref(user.website)} target="_blank" rel="noopener noreferrer">
                {user.website}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </Field>
          </Section>

          <Section title="Address">
            <Field label="Street">
              {user.address.street}, {user.address.suite}
            </Field>
            <Field label="City">{user.address.city}</Field>
            <Field label="Zipcode">{user.address.zipcode}</Field>
          </Section>

          <Section title="Company">
            <Field label="Name">{user.company.name}</Field>
            <Field label="Catch phrase">{user.company.catchPhrase}</Field>
          </Section>
        </article>
      )}
    </section>
  );
}
