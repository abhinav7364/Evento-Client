import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { authReady, token, role } = useAuth();

  if (!authReady) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-[#F7F7F5] text-sm font-medium text-[#101010]/70'>
        Restoring session...
      </div>
    );
  }

  if (!token || !role) {
    return <Navigate to='/login' replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to='/' replace />;
  }

  return children;
}
