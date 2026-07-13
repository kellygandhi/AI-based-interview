import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Loader from '../ui/Loader';

export default function ProtectedRoute() {
  const { user, token, loading } = useAuth();

  if (loading) return <Loader fullScreen label="Checking session" />;
  if (!token || !user) return <Navigate to="/login" replace />;

  return <Outlet />;
}
