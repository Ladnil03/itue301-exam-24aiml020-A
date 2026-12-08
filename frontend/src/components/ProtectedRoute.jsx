import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Guards private routes: redirects unauthenticated users to LoginPage ('/'),
 * and redirects users lacking the requiredRole to '/my-appointments'.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
};

export default ProtectedRoute;
