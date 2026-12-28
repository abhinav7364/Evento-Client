import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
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

function EventoLogoMark({ className = 'w-7 h-7' }) {
  return (
    <svg
      aria-hidden='true'
      viewBox='0 0 32 32'
      fill='none'
      className={className}
    >
      <rect
        x='4'
        y='6'
        width='24'
        height='22'
        rx='5'
        fill='#FFFFFF'
        stroke='#101010'
        strokeWidth='2.2'
      />
      <path d='M4 13H28' stroke='#101010' strokeWidth='2.2' />
      <path
        d='M10.5 3.5V8M21.5 3.5V8'
        stroke='#27C77B'
        strokeWidth='2.5'
        strokeLinecap='round'
      />
      <rect x='8.5' y='16.5' width='3.5' height='3.5' rx='1' fill='#101010' />
      <rect x='14.25' y='16.5' width='3.5' height='3.5' rx='1' fill='#27C77B' />
      <rect x='20' y='16.5' width='3.5' height='3.5' rx='1' fill='#101010' />
      <rect x='8.5' y='21.5' width='3.5' height='3.5' rx='1' fill='#101010' />
      <rect x='14.25' y='21.5' width='3.5' height='3.5' rx='1' fill='#FFDF38' />
    </svg>
  );
}

export default function PublicLayout() {
  const [openMenuPath, setOpenMenuPath] = useState(null);
  const [auth, setAuth] = useState(readAuthFromStorage);
  const [searchTerm, setSearchTerm] = useState('');
  const navItemRefs = useRef({});
  const indicatorRef = useRef(null);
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

  const isFestsActive = location.pathname === '/' && location.hash === '#upcoming-fests';
  const isHomeActive = location.pathname === '/' && !isFestsActive;
  const isEventsActive =
    location.pathname === '/events' ||
    location.pathname.startsWith('/events/') ||
    location.pathname === '/explore';
  const isCollegesActive =
    location.pathname === '/colleges' || location.pathname.startsWith('/colleges/');

  const activeNavKey = isHomeActive
    ? 'home'
    : isEventsActive
      ? 'events'
      : isFestsActive
        ? 'fests'
        : isCollegesActive
          ? 'colleges'
          : null;

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const indicator = indicatorRef.current;
      const activeEl = activeNavKey ? navItemRefs.current[activeNavKey] : null;
      if (!indicator || !activeEl) {
        if (indicator) indicator.style.opacity = '0';
        return;
      }
      const left = activeEl.offsetLeft + 14;
      const width = Math.max(0, activeEl.offsetWidth - 28);
      indicator.style.opacity = '1';
      indicator.style.width = `${width}px`;
      indicator.style.transform = `translateX(${left}px)`;
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeNavKey]);

  const navLinkClass = (active, isMobile = false) =>
    `relative px-3.5 py-1.5 rounded-full text-sm transition-colors duration-200 ${active
      ? `text-[#101010] font-semibold${isMobile ? ' underline decoration-[#FFDF38] decoration-2 underline-offset-4' : ''
      }`
      : 'text-[#101010]/75 font-medium hover:text-[#101010] hover:bg-[#101010]/5'
    }`;

  const footerLinkClass = (active) =>
    `text-sm transition-colors ${active
      ? 'text-[#FFDF38] font-semibold'
      : 'text-[#FFFFFF]/70 hover:text-[#FFFFFF]'
    }`;

  const closeMobileMenu = () => setOpenMenuPath(null);

  const handleFestsClick = () => {
    closeMobileMenu();
    if (location.pathname === '/') {
      document.getElementById('upcoming-fests')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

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
    <div className='min-h-screen flex flex-col bg-[#F7F7F5] text-[#101010] font-sans'>
      {/* Sticky Navbar */}
      <header className='sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur border-b border-[#101010]/10'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='h-16 flex items-center justify-between gap-4'>
            {/* Left: Compact Brand */}
            <Link
              to='/'
              className='inline-flex items-center gap-2.5 text-[#101010] font-extrabold text-2xl tracking-tight hover:opacity-85 transition-opacity shrink-0'
              onClick={closeMobileMenu}
            >
              <EventoLogoMark className='w-8 h-8' />
              <span>Evento</span>
            </Link>

            {/* Center: Desktop Navigation */}
            <nav className='hidden md:flex items-center gap-1 relative' aria-label='Main navigation'>
              <Link
                ref={(el) => {
                  navItemRefs.current.home = el;
                }}
                to='/'
                aria-current={isHomeActive ? 'page' : undefined}
                className={navLinkClass(isHomeActive)}
              >
                Home
              </Link>
              <Link
                ref={(el) => {
                  navItemRefs.current.events = el;
                }}
                to='/events'
                aria-current={isEventsActive ? 'page' : undefined}
                className={navLinkClass(isEventsActive)}
              >
                Events
              </Link>
              <Link
                ref={(el) => {
                  navItemRefs.current.fests = el;
                }}
                to='/#upcoming-fests'
                aria-current={isFestsActive ? 'page' : undefined}
                className={navLinkClass(isFestsActive)}
                onClick={handleFestsClick}
              >
                Fests
              </Link>
              <Link
                ref={(el) => {
                  navItemRefs.current.colleges = el;
                }}
                to='/colleges'
                aria-current={isCollegesActive ? 'page' : undefined}
                className={navLinkClass(isCollegesActive)}
              >
                Colleges
              </Link>
              <span
                ref={indicatorRef}
                aria-hidden='true'
                className='pointer-events-none absolute left-0 bottom-0.5 h-0.5 rounded-full bg-[#FFDF38] opacity-0 transition-[transform,width,opacity] duration-300 ease-out'
              />
            </nav>

            {/* Right: Search + Authentication Actions */}
            <div className='hidden md:flex items-center gap-4 shrink-0'>
              <form onSubmit={handleSearchSubmit} className='relative hidden lg:block'>
                <Search
                  size={15}
                  className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#101010]/45'
                />
                <input
                  type='search'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder='Search events...'
                  aria-label='Search events'
                  className='w-48 xl:w-56 rounded-full border border-[#101010]/15 bg-[#F7F7F5] pl-9 pr-3.5 py-1.5 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:outline-none focus:border-[#101010]/40 focus:bg-[#FFFFFF] transition-colors'
                />
              </form>

              <div className='flex items-center gap-3'>
                {token && dashboardRoute ? (
                  <>
                    <Link
                      to={dashboardRoute}
                      className='px-4 py-1.5 rounded-lg text-sm font-semibold bg-[#27C77B] text-[#101010] border border-[#101010] hover:bg-[#22b56f] transition-colors'
                    >
                      Dashboard
                    </Link>
                    <button
                      type='button'
                      onClick={handleLogout}
                      className='px-4 py-1.5 rounded-lg text-sm font-medium bg-[#FFFFFF] text-[#101010] border border-[#101010]/20 hover:bg-[#F7F7F5] transition-colors'
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to='/login'
                      className='px-4 py-1.5 rounded-lg text-sm font-semibold bg-[#27C77B] text-[#101010] border border-[#101010] hover:bg-[#22b56f] transition-colors'
                    >
                      Login
                    </Link>
                    <Link
                      to='/register'
                      className='px-4 py-1.5 rounded-lg text-sm font-medium bg-[#FFFFFF] text-[#101010] border border-[#101010]/20 hover:bg-[#F7F7F5] transition-colors'
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type='button'
              className='md:hidden inline-flex items-center justify-center p-2 rounded-lg border border-[#101010]/15 text-[#101010] hover:bg-[#F7F7F5] transition-colors'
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
            className='md:hidden border-t border-[#101010]/10 bg-[#FFFFFF] px-4 py-4 space-y-3'
          >
            <form onSubmit={handleSearchSubmit} className='relative'>
              <Search
                size={15}
                className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#101010]/45'
              />
              <input
                type='search'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder='Search events...'
                aria-label='Search events'
                className='w-full rounded-full border border-[#101010]/15 bg-[#F7F7F5] pl-8 pr-3 py-2 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:outline-none focus:border-[#101010]/40 focus:bg-[#FFFFFF]'
              />
            </form>

            <nav className='flex flex-col gap-1' aria-label='Mobile navigation'>
              <Link
                to='/'
                aria-current={isHomeActive ? 'page' : undefined}
                className={navLinkClass(isHomeActive, true)}
                onClick={closeMobileMenu}
              >
                Home
              </Link>
              <Link
                to='/events'
                aria-current={isEventsActive ? 'page' : undefined}
                className={navLinkClass(isEventsActive, true)}
                onClick={closeMobileMenu}
              >
                Events
              </Link>
              <Link
                to='/#upcoming-fests'
                aria-current={isFestsActive ? 'page' : undefined}
                className={navLinkClass(isFestsActive, true)}
                onClick={handleFestsClick}
              >
                Fests
              </Link>
              <Link
                to='/colleges'
                aria-current={isCollegesActive ? 'page' : undefined}
                className={navLinkClass(isCollegesActive, true)}
                onClick={closeMobileMenu}
              >
                Colleges
              </Link>
            </nav>

            <div className='pt-3 border-t border-[#101010]/10 flex flex-col gap-2'>
              {token && dashboardRoute ? (
                <>
                  <Link
                    to={dashboardRoute}
                    className='w-full text-center px-4 py-2 rounded-lg text-sm font-semibold bg-[#27C77B] text-[#101010] border border-[#101010] hover:bg-[#22b56f] transition-colors'
                    onClick={closeMobileMenu}
                  >
                    Dashboard
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='w-full px-4 py-2 rounded-lg text-sm font-medium bg-[#FFFFFF] text-[#101010] border border-[#101010]/20 hover:bg-[#F7F7F5] transition-colors'
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to='/login'
                    className='w-full text-center px-4 py-2 rounded-lg text-sm font-semibold bg-[#27C77B] text-[#101010] border border-[#101010] hover:bg-[#22b56f] transition-colors'
                    onClick={closeMobileMenu}
                  >
                    Login
                  </Link>
                  <Link
                    to='/register'
                    className='w-full text-center px-4 py-2 rounded-lg text-sm font-medium bg-[#FFFFFF] text-[#101010] border border-[#101010]/20 hover:bg-[#F7F7F5] transition-colors'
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
      <footer className='mt-auto bg-[#101010] text-[#FFFFFF] border-t border-[#101010]'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14'>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10'>
            {/* 1. Brand Section */}
            <div className='sm:col-span-2 lg:col-span-5 space-y-3'>
              <Link
                to='/'
                className='inline-flex items-center gap-2.5 text-[#FFFFFF] font-extrabold text-xl tracking-tight hover:opacity-90 transition-opacity'
              >
                <EventoLogoMark className='w-7 h-7' />
                <span>Evento</span>
              </Link>
              <p className='text-sm text-[#FFFFFF]/70 max-w-sm leading-relaxed'>
                Discover college events, connect with communities and make every campus experience
                count.
              </p>
              <p className='text-sm font-semibold text-[#27C77B]'>Connect. Celebrate. Belong.</p>
            </div>

            {/* 2. Explore */}
            <div className='lg:col-span-2 space-y-3'>
              <h3 className='text-xs font-bold uppercase tracking-wider text-[#FFFFFF]/50'>
                Explore
              </h3>
              <nav className='flex flex-col gap-2.5' aria-label='Explore navigation'>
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
                  to='/#upcoming-fests'
                  aria-current={isFestsActive ? 'page' : undefined}
                  className={footerLinkClass(isFestsActive)}
                  onClick={handleFestsClick}
                >
                  Fests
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

            {/* 3. For Colleges */}
            <div className='lg:col-span-3 space-y-3'>
              <h3 className='text-xs font-bold uppercase tracking-wider text-[#FFFFFF]/50'>
                For Colleges
              </h3>
              <nav className='flex flex-col gap-2.5' aria-label='College links'>
                <Link
                  to='/register-college'
                  aria-current={location.pathname === '/register-college' ? 'page' : undefined}
                  className={footerLinkClass(location.pathname === '/register-college')}
                >
                  Register Your College
                </Link>
              </nav>
            </div>

            {/* 4. Account */}
            <div className='lg:col-span-2 space-y-3'>
              <h3 className='text-xs font-bold uppercase tracking-wider text-[#FFFFFF]/50'>
                Account
              </h3>
              <nav className='flex flex-col items-start gap-2.5' aria-label='Account links'>
                {token && dashboardRoute ? (
                  <>
                    <Link to={dashboardRoute} className={footerLinkClass(false)}>
                      Dashboard
                    </Link>
                    <button
                      type='button'
                      onClick={handleLogout}
                      className='text-sm text-[#FFFFFF]/70 hover:text-[#FFFFFF] transition-colors cursor-pointer'
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to='/login' className={footerLinkClass(false)}>
                      Login
                    </Link>
                    <Link to='/register' className={footerLinkClass(false)}>
                      Sign Up
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </div>

          {/* 5. Bottom Section */}
          <div className='mt-10 pt-6 border-t border-[#FFFFFF]/10 text-xs text-[#FFFFFF]/55'>
            <span>&copy; {new Date().getFullYear()} Evento. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
