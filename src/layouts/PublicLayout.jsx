import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Sparkles, Star, X } from 'lucide-react';
import { apiRequest } from '../services/api';

const ROLE_DASHBOARD_ROUTES = {
  student: '/student/dashboard',
  coordinator: '/coordinator/dashboard',
  collegeAdmin: '/college-admin/dashboard',
  platformAdmin: '/platform-admin/dashboard',
};

function readAuthFromStorage() {
  return {
    token: localStorage.getItem('accesstoken'),
    role: localStorage.getItem('role'),
  };
}

export default function PublicLayout() {
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const [auth, setAuth] = useState(readAuthFromStorage);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const mobileMenuOpen = openMenuPath === location.pathname;

  // Keep navbar auth state in sync across storage/tab changes and route transitions
  useEffect(() => {
    const syncAuth = () => {
      setAuth(readAuthFromStorage());
    };
    window.addEventListener('storage', syncAuth);
    window.addEventListener('focus', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('focus', syncAuth);
    };
  }, []);

  // Close mobile menu when Escape is pressed
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuPath(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const token = localStorage.getItem('accesstoken') ?? auth.token;
  const role = localStorage.getItem('role') ?? auth.role;
  const dashboardRoute = ROLE_DASHBOARD_ROUTES[role];

  const isHomeActive = location.pathname === '/';
  const isEventsActive =
    location.pathname === '/events' ||
    location.pathname.startsWith('/events/') ||
    location.pathname === '/explore';
  const isCollegesActive =
    location.pathname === '/colleges' || location.pathname.startsWith('/colleges/');

  const navLinkClass = (active) => {
    if (isHomeActive) {
      return `px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
        active
          ? 'bg-[#FFDF38] text-[#101010] border border-[#101010]'
          : 'text-[#101010]/75 hover:text-[#101010] hover:bg-[#101010]/5'
      }`;
    }
    return `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-primary-bg text-primary font-semibold'
        : 'text-text-muted hover:text-primary hover:bg-primary-bg/60'
    }`;
  };

  const footerLinkClass = (active) => {
    if (isHomeActive) {
      return `transition-colors ${
        active
          ? 'text-[#101010] font-bold underline decoration-[#27C77B] decoration-2 underline-offset-4'
          : 'text-[#101010]/70 hover:text-[#101010]'
      }`;
    }
    return `transition-colors ${
      active ? 'text-primary font-semibold' : 'text-text-muted hover:text-primary'
    }`;
  };

  const closeMobileMenu = () => setOpenMenuPath(null);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    closeMobileMenu();
    navigate(q ? `/events?search=${encodeURIComponent(q)}` : '/events');
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      localStorage.removeItem('accesstoken');
      localStorage.removeItem('refreshtoken');
      localStorage.removeItem('role');
      setAuth({ token: null, role: null });
      setOpenMenuPath(null);
      navigate('/login');
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans ${
        isHomeActive ? 'bg-[#F7F7F5] text-[#101010]' : 'bg-bg text-text'
      }`}
    >
      {/* Sticky Navbar */}
      <header
        className={`sticky top-0 z-40 backdrop-blur border-b ${
          isHomeActive
            ? 'bg-[#FFFFFF]/95 border-[#101010]/15'
            : 'bg-surface/95 border-border'
        }`}
      >
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='h-16 flex items-center justify-between gap-4'>
            {/* Left: Brand */}
            <Link
              to='/'
              className={`inline-flex items-center gap-2.5 font-bold text-lg tracking-tight hover:opacity-90 transition-opacity ${
                isHomeActive ? 'text-[#101010]' : 'text-text'
              }`}
              onClick={closeMobileMenu}
            >
              {isHomeActive ? (
                <span className='inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#101010] text-[#FFDF38] border border-[#101010]'>
                  <Star size={18} className='fill-[#FFDF38] text-[#FFDF38]' />
                </span>
              ) : (
                <span className='inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-white shadow-xs'>
                  <Sparkles size={18} />
                </span>
              )}
              <span>Evento</span>
            </Link>

            {/* Center: Desktop Nav Links */}
            <nav className='hidden md:flex items-center gap-1' aria-label='Main navigation'>
              <NavLink to='/' end className={({ isActive }) => navLinkClass(isActive)}>
                Home
              </NavLink>
              <Link
                to='/events'
                aria-current={isEventsActive ? 'page' : undefined}
                className={navLinkClass(isEventsActive)}
              >
                {isHomeActive ? 'Events' : 'Explore Events'}
              </Link>
              {isHomeActive && (
                <a href='#upcoming-fests' className={navLinkClass(false)}>
                  Fests
                </a>
              )}
              <Link
                to='/colleges'
                aria-current={isCollegesActive ? 'page' : undefined}
                className={navLinkClass(isCollegesActive)}
              >
                Colleges
              </Link>
            </nav>

            {/* Right: Desktop Search + Auth Actions */}
            <div className='hidden md:flex items-center gap-2.5'>
              {isHomeActive && (
                <form onSubmit={handleSearchSubmit} className='relative hidden lg:block'>
                  <Search
                    size={15}
                    className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#101010]/50'
                  />
                  <input
                    type='search'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder='Search events...'
                    aria-label='Search events'
                    className='w-48 rounded-full border border-[#101010]/15 bg-[#F7F7F5] pl-8 pr-3 py-1.5 text-sm text-[#101010] placeholder:text-[#101010]/50 focus:outline-none focus:border-[#101010]'
                  />
                </form>
              )}
              {token && dashboardRoute ? (
                <>
                  <Link
                    to={dashboardRoute}
                    className={
                      isHomeActive
                        ? 'px-4 py-2 rounded-xl text-sm font-bold bg-[#27C77B] text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#101010] transition-all'
                        : 'px-4 py-2 rounded-lg text-sm font-semibold bg-primary-bg text-primary hover:bg-primary/15 transition-colors'
                    }
                  >
                    Dashboard
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className={
                      isHomeActive
                        ? 'px-4 py-2 rounded-xl text-sm font-semibold bg-[#FFFFFF] border-2 border-[#101010] text-[#101010] hover:bg-[#F7F7F5] transition-colors'
                        : 'px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-primary text-primary hover:bg-primary-bg transition-colors'
                    }
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to='/login'
                    className={
                      isHomeActive
                        ? 'px-4 py-2 rounded-xl text-sm font-semibold bg-[#FFFFFF] border-2 border-[#101010] text-[#101010] hover:bg-[#F7F7F5] transition-colors'
                        : 'px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-primary text-primary hover:bg-primary-bg transition-colors'
                    }
                  >
                    Login
                  </Link>
                  <Link
                    to='/register'
                    className={
                      isHomeActive
                        ? 'px-5 py-2 rounded-xl text-sm font-bold bg-[#27C77B] text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#101010] transition-all'
                        : 'px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-primary-light text-white hover:from-primary-dark hover:to-primary transition-all shadow-xs'
                    }
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type='button'
              className={`md:hidden inline-flex items-center justify-center p-2 rounded-lg border transition-colors ${
                isHomeActive
                  ? 'border-[#101010]/20 text-[#101010] hover:bg-[#FFDF38]/40'
                  : 'border-border text-text hover:bg-primary-bg hover:text-primary'
              }`}
              onClick={() =>
                setOpenMenuPath((prev) =>
                  prev === location.pathname ? null : location.pathname
                )
              }
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls='public-mobile-menu'
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id='public-mobile-menu'
            className='md:hidden border-t border-border bg-surface px-4 py-4 space-y-3'
          >
            {isHomeActive && (
              <form onSubmit={handleSearchSubmit} className='relative'>
                <Search
                  size={15}
                  className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#101010]/50'
                />
                <input
                  type='search'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder='Search events...'
                  aria-label='Search events'
                  className='w-full rounded-full border border-[#101010]/15 bg-[#F7F7F5] pl-8 pr-3 py-2 text-sm text-[#101010] placeholder:text-[#101010]/50 focus:outline-none focus:border-[#101010]'
                />
              </form>
            )}
            <nav className='flex flex-col gap-1' aria-label='Mobile navigation'>
              <NavLink
                to='/'
                end
                className={({ isActive }) => navLinkClass(isActive)}
                onClick={closeMobileMenu}
              >
                Home
              </NavLink>
              <Link
                to='/events'
                aria-current={isEventsActive ? 'page' : undefined}
                className={navLinkClass(isEventsActive)}
                onClick={closeMobileMenu}
              >
                {isHomeActive ? 'Events' : 'Explore Events'}
              </Link>
              {isHomeActive && (
                <a
                  href='#upcoming-fests'
                  className={navLinkClass(false)}
                  onClick={closeMobileMenu}
                >
                  Fests
                </a>
              )}
              <Link
                to='/colleges'
                aria-current={isCollegesActive ? 'page' : undefined}
                className={navLinkClass(isCollegesActive)}
                onClick={closeMobileMenu}
              >
                Colleges
              </Link>
            </nav>

            <div
              className={`pt-3 border-t flex flex-col gap-2 ${
                isHomeActive ? 'border-[#101010]/15' : 'border-border'
              }`}
            >
              {token && dashboardRoute ? (
                <>
                  <Link
                    to={dashboardRoute}
                    className={
                      isHomeActive
                        ? 'w-full text-center px-4 py-2.5 rounded-xl text-sm font-bold bg-[#27C77B] text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] transition-all'
                        : 'w-full text-center px-4 py-2 rounded-lg text-sm font-semibold bg-primary-bg text-primary hover:bg-primary/15 transition-colors'
                    }
                    onClick={closeMobileMenu}
                  >
                    Dashboard
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className={
                      isHomeActive
                        ? 'w-full px-4 py-2 rounded-xl text-sm font-semibold bg-[#FFFFFF] border-2 border-[#101010] text-[#101010] hover:bg-[#F7F7F5] transition-colors'
                        : 'w-full px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-primary text-primary hover:bg-primary-bg transition-colors'
                    }
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to='/login'
                    className={
                      isHomeActive
                        ? 'w-full text-center px-4 py-2 rounded-xl text-sm font-semibold bg-[#FFFFFF] border-2 border-[#101010] text-[#101010] hover:bg-[#F7F7F5] transition-colors'
                        : 'w-full text-center px-4 py-2 rounded-lg text-sm font-semibold bg-surface border border-primary text-primary hover:bg-primary-bg transition-colors'
                    }
                    onClick={closeMobileMenu}
                  >
                    Login
                  </Link>
                  <Link
                    to='/register'
                    className={
                      isHomeActive
                        ? 'w-full text-center px-5 py-2.5 rounded-xl text-sm font-bold bg-[#27C77B] text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] transition-all'
                        : 'w-full text-center px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-primary-light text-white hover:from-primary-dark hover:to-primary transition-all shadow-xs'
                    }
                    onClick={closeMobileMenu}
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
      <footer
        className={`mt-auto border-t ${
          isHomeActive
            ? 'bg-[#FFFFFF] border-[#101010]/15'
            : 'bg-surface border-border'
        }`}
      >
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-6'>
            <div className='max-w-md space-y-2'>
              <Link
                to='/'
                className={`inline-flex items-center gap-2 font-bold text-base tracking-tight ${
                  isHomeActive ? 'text-[#101010]' : 'text-text'
                }`}
              >
                {isHomeActive ? (
                  <span className='inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#101010] text-[#FFDF38]'>
                    <Star size={14} className='fill-[#FFDF38] text-[#FFDF38]' />
                  </span>
                ) : (
                  <span className='inline-flex items-center justify-center w-7 h-7 rounded-md bg-primary text-white'>
                    <Sparkles size={14} />
                  </span>
                )}
                <span>Evento</span>
              </Link>
              <p className={`text-sm ${isHomeActive ? 'text-[#101010]/70' : 'text-text-muted'}`}>
                {isHomeActive ? 'Connect. Celebrate. Belong.' : 'Discover. Connect. Celebrate.'}
              </p>
            </div>

            <nav
              className='flex flex-wrap items-center gap-5 text-sm font-medium'
              aria-label='Footer navigation'
            >
              <Link
                to='/'
                aria-current={isHomeActive ? 'page' : undefined}
                className={footerLinkClass(isHomeActive)}
              >
                Home
              </Link>
              <Link
                to='/events'
                aria-current={isEventsActive ? 'page' : undefined}
                className={footerLinkClass(isEventsActive)}
              >
                Events
              </Link>
              <Link
                to='/colleges'
                aria-current={isCollegesActive ? 'page' : undefined}
                className={footerLinkClass(isCollegesActive)}
              >
                Colleges
              </Link>
            </nav>
          </div>

          <div
            className={`mt-6 pt-5 border-t text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
              isHomeActive
                ? 'border-[#101010]/12 text-[#101010]/60'
                : 'border-border text-text-subtle'
            }`}
          >
            <span>&copy; {new Date().getFullYear()} Evento. All rights reserved.</span>
            <span>College Event Management &amp; Discovery Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
