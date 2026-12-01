import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTES } from '../routes';
import Header from './Header';

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace />;

  return (
    <>
      <Header />
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
