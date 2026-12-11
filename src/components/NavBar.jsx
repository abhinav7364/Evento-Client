import React from 'react';
import styles from './NavBar.module.css';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';

const ROLE_DASHBOARD_ROUTES = {
  student: '/student/dashboard',
  coordinator: '/coordinator/dashboard',
  collegeAdmin: '/college-admin/dashboard',
  platformAdmin: '/platform-admin/dashboard',
};

const ROLE_PROFILE_ROUTES = {
  student: '/student/profile',
  coordinator: '/coordinator/profile',
  collegeAdmin: '/college-admin/my-profile',
  platformAdmin: '/platform-admin/profile',
};

export default function NavBar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('accesstoken');
  const role = localStorage.getItem('role');

  const dashboardRoute = ROLE_DASHBOARD_ROUTES[role];
  const profileRoute = ROLE_PROFILE_ROUTES[role];

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      localStorage.removeItem('accesstoken');
      localStorage.removeItem('refreshtoken');
      localStorage.removeItem('role');
      navigate('/login');
    }
  };

  return (
    <div>
      <div className={styles.navbar}>
        <Link to='/' className={styles.nav_logo}>
          LOGO
        </Link>

        <Link to='/' className={styles.home}>
          Home
        </Link>

        <Link to='/explore' className={styles.home}>
          Explore
        </Link>

        {token && profileRoute ? (
          <>
            {dashboardRoute && (
              <Link to={dashboardRoute} className={styles.home}>
                Dashboard
              </Link>
            )}
            <Link to={profileRoute} className={styles.home}>
              Profile
            </Link>
            <button
              type='button'
              onClick={handleLogout}
              className={styles.home}
              style={{ border: 'none', cursor: 'pointer', font: 'inherit' }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to='/register-college' className={styles.home}>
              Register College
            </Link>

            <Link to='/register' className={styles.home}>
              Register
            </Link>

            <Link to='/login' className={styles.home}>
              Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
