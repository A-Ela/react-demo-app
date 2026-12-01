import { Link } from 'react-router-dom';
import { ROUTES } from '../routes';
import Avatar from './Avatar';

/** A list row that links to the user's detail page. @param {{ user: { id: number, name: string, username: string, email: string } }} props */
export default function UserCard({ user }) {
  return (
    <Link to={ROUTES.user(user.id)} className="card">
      <Avatar name={user.name} />
      <span className="card-body">
        <span className="card-head">
          <span className="card-title">{user.name}</span>
          <span className="card-username">@{user.username}</span>
        </span>
        <span className="card-meta">{user.email}</span>
      </span>
    </Link>
  );
}
