import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../services/api';

const ROLE_DASHBOARD_ROUTES = {
  student: '/student/dashboard',
  coordinator: '/coordinator/dashboard',
  collegeAdmin: '/college-admin/dashboard',
  platformAdmin: '/platform-admin/dashboard',
};

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem('accesstoken');
  const role = localStorage.getItem('role');
  const dashboardRoute = ROLE_DASHBOARD_ROUTES[role];

  const isEventsActive =
    location.pathname === '/events' ||
    location.pathname.startsWith('/events/') ||
    location.pathname === '/explore';

  const isCollegesActive =
    location.pathname === '/colleges' || location.pathname.startsWith('/colleges/');

  const navLinkClass = (active) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-primary-bg text-primary font-semibold'
        : 'text-text-muted hover:text-primary hover:bg-primary-bg/60'
    }`;

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      localStorage.removeItem('accesstoken');
      localStorage.removeItem('refreshtoken');
      localStorage.removeItem('role');
      setMobileMenuOpen(false);
      navigate('/login');
    }
  };

  return (
    <div className='min-h-screen flex flex-col bg-bg text-text font-sans'>
      {/* Sticky Navbar */}
      <header className='sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-border'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='h-16 flex items-center justify-between gap-4'>
            {/* Left: Brand */}
            <Link
              to='/'
              className='inline-flex items-center gap-2.5 text-text font-bold text-lg tracking-tight hover:opacity-90 transition-opacity'
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className='inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-white shadow-xs'>
                <Sparkles size={18} />
              </span>
              <span>Evento</span>
            </Link>

            {/* Center: Desktop Nav Links */}
            <nav className='hidden md:flex items-center gap-1' aria-label='Main navigation'>
              <NavLink to='/' end className={({ isActive }) => navLinkClass(isActive)}>
                Home
              </NavLink>
              <Link to='/events' className={navLinkClass(isEventsActive)}>
                Explore Events
              </Link>
              <Link to='/colleges' className={navLinkClass(isCollegesActive)}>
                Colleges
              </Link>
            </nav>

            {/* Right: Desktop Auth Actions */}
            <div className='hidden md:flex items-center gap-2.5'>
              {token && dashboardRoute ? (
                <>
                  <Link
                    to={dashboardRoute}
                    className='px-4 py-2 rounded-lg text-sm font-medium text-text hover:text-primary hover:bg-primary-bg transition-colors'
                  >
                    Dashboard
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='px-4 py-2 rounded-lg text-sm font-semibold border border-border-strong text-text hover:border-primary hover:text-primary transition-colors'
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to='/login'
                    className='px-4 py-2 rounded-lg text-sm font-semibold text-text hover:text-primary hover:bg-primary-bg transition-colors'
                  >
                    Login
                  </Link>
                  <Link
                    to='/register'
                    className='px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white hover:bg-primary-dark transition-colors shadow-xs'
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type='button'
              className='md:hidden inline-flex items-center justify-center p-2 rounded-lg border border-border text-text hover:bg-primary-bg hover:text-primary transition-colors'
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className='md:hidden border-t border-border bg-surface px-4 py-4 space-y-3'>
            <nav className='flex flex-col gap-1' aria-label='Mobile navigation'>
              <NavLink
                to='/'
                end
                className={({ isActive }) => navLinkClass(isActive)}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </NavLink>
              <Link
                to='/events'
                className={navLinkClass(isEventsActive)}
                onClick={() => setMobileMenuOpen(false)}
              >
                Explore Events
              </Link>
              <Link
                to='/colleges'
                className={navLinkClass(isCollegesActive)}
                onClick={() => setMobileMenuOpen(false)}
              >
                Colleges
              </Link>
            </nav>

            <div className='pt-3 border-t border-border flex flex-col gap-2'>
              {token && dashboardRoute ? (
                <>
                  <Link
                    to={dashboardRoute}
                    className='w-full text-center px-4 py-2 rounded-lg text-sm font-semibold bg-primary-bg text-primary'
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='w-full px-4 py-2 rounded-lg text-sm font-semibold border border-border-strong text-text hover:border-primary hover:text-primary transition-colors'
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to='/login'
                    className='w-full text-center px-4 py-2 rounded-lg text-sm font-semibold border border-border-strong text-text hover:border-primary hover:text-primary transition-colors'
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to='/register'
                    className='w-full text-center px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-white hover:bg-primary-dark transition-colors'
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className='flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className='bg-surface border-t border-border mt-auto'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-6'>
            <div className='max-w-md space-y-2'>
              <Link
                to='/'
                className='inline-flex items-center gap-2 text-text font-bold text-base tracking-tight'
              >
                <span className='inline-flex items-center justify-center w-7 h-7 rounded-md bg-primary text-white'>
                  <Sparkles size={14} />
                </span>
                <span>Evento</span>
              </Link>
              <p className='text-sm text-text-muted'>
                Discover verified college fests, hackathons, workshops, and campus competitions
                across institutions.
              </p>
            </div>

            <nav className='flex flex-wrap items-center gap-5 text-sm font-medium text-text-muted'>
              <Link to='/' className='hover:text-primary transition-colors'>
                Home
              </Link>
              <Link to='/events' className='hover:text-primary transition-colors'>
                Events
              </Link>
              <Link to='/colleges' className='hover:text-primary transition-colors'>
                Colleges
              </Link>
            </nav>
          </div>

          <div className='mt-6 pt-5 border-t border-border text-xs text-text-subtle flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2'>
            <span>&copy; {new Date().getFullYear()} Evento. All rights reserved.</span>
            <span>College Event Management &amp; Discovery Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
