import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const ROLE_DASHBOARD_ROUTES = {
  student: '/student/dashboard',
  coordinator: '/coordinator/dashboard',
  collegeAdmin: '/college-admin/dashboard',
  platformAdmin: '/platform-admin/dashboard',
};

export default function GuestRoute({ children }) {
  const { authReady, isAuthenticated, role } = useAuth();

  if (!authReady) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-[#F7F7F5] text-sm font-medium text-[#101010]/70'>
        Restoring session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={ROLE_DASHBOARD_ROUTES[role] || '/'} replace />;
  }

  return children;
}
