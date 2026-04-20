import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-(--neutral)">
        <p className="font-['Space_Grotesk'] text-(--tertiary)/60 tracking-wider uppercase text-xs">
          Loading archive...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
