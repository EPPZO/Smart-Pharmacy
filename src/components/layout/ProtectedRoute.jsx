import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function ProtectedRoute({ children }) {
  const { doctor } = useApp();
  const location = useLocation();

  if (!doctor) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
