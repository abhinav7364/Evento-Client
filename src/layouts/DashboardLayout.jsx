import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { apiRequest } from '../services/api';
import './DashboardLayout.css';

export default function DashboardLayout({ title, roleLabel, navItems = [], children }) {
  const location = useLocation();
  const navigate = useNavigate();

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

  const isNavItemActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <div className='dash-shell'>
      <aside className='dash-sidebar'>
        <div>
          <div className='dash-brand'>EVENTO</div>
          <div className='dash-role-label'>{roleLabel || title}</div>

          <nav className='dash-nav'>
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`dash-nav-link ${isNavItemActive(item.to) ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <button type='button' className='dash-logout-btn' onClick={handleLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </aside>

      <main className='dash-main'>{children}</main>
    </div>
  );
}
