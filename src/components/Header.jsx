import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../routes';

export default function Header() {
  const { phone, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to={ROUTES.users} className="brand">
          React Demo App
        </Link>
        <div className="header-actions">
          <span className="header-phone">{phone}</span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
