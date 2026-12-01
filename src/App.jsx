import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DetailPage from './pages/DetailPage';
import LoginPage from './pages/LoginPage';
import MainPage from './pages/MainPage';
import { ROUTES } from './routes';

export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.users} element={<MainPage />} />
        <Route path={ROUTES.user(':id')} element={<DetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to={ROUTES.users} replace />} />
    </Routes>
  );
}
