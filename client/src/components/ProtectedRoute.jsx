// Guards the pages that need a login.
import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

/** Shows the nested page when logged in, otherwise redirects to the login page. */
export default function ProtectedRoute() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
