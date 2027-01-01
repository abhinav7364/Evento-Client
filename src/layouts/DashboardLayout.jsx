import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { apiRequest, clearAuthSession } from '../services/api';

function EventoLogoMark({ className = 'w-7 h-7' }) {
  return (
    <svg aria-hidden='true' viewBox='0 0 32 32' fill='none' className={className}>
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

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function DashboardLayout({ title, roleLabel, navItems = [], children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const headerRef = useRef(null);
  const mainRef = useRef(null);
  const wasOpenRef = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return undefined;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const backgroundNodes = [headerRef.current, mainRef.current].filter(Boolean);
    backgroundNodes.forEach((node) => {
      node.inert = true;
      node.setAttribute('inert', '');
    });

    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.getClientRects().length > 0);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      backgroundNodes.forEach((node) => {
        node.inert = false;
        node.removeAttribute('inert');
      });
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    clearAuthSession();
    setMobileOpen(false);
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Local session is already cleared regardless of network outcome
    } finally {
      navigate('/login');
    }
  };

  const matchesNavPath = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const activeNavTo = navItems
    .filter((item) => matchesNavPath(item.to))
    .sort((a, b) => b.to.length - a.to.length)[0]?.to;

  const isNavItemActive = (to) => to === activeNavTo;

  const displayRole = roleLabel || title;

  const renderSidebarBody = (onLinkClick) => (
    <>
      <div>
        <div className='flex items-center justify-between gap-3'>
          <Link
            to='/'
            onClick={onLinkClick}
            className='inline-flex items-center gap-2.5 text-[#FFFFFF] font-extrabold text-xl tracking-tight hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDF38] rounded-lg transition-opacity'
          >
            <EventoLogoMark className='w-8 h-8 shrink-0' />
            <span>Evento</span>
          </Link>

          {onLinkClick && (
            <button
              ref={closeButtonRef}
              type='button'
              onClick={onLinkClick}
              aria-label='Close navigation menu'
              className='lg:hidden inline-flex items-center justify-center p-1.5 rounded-lg text-[#F7F7F5]/75 hover:text-[#FFFFFF] hover:bg-[#FFFFFF]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDF38] transition-colors cursor-pointer'
            >
              <X size={20} />
            </button>
          )}
        </div>

        {displayRole && (
          <div className='mt-3 mb-6'>
            <span className='inline-flex items-center rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 px-2.5 py-0.5 text-xs font-semibold text-[#FFDF38]'>
              {displayRole}
            </span>
          </div>
        )}

        <nav className='flex flex-col gap-1.5' aria-label='Dashboard navigation'>
          {navItems.map((item) => {
            const active = isNavItemActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onLinkClick}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDF38] ${
                  active
                    ? 'bg-[#27C77B] text-[#101010] font-bold'
                    : 'text-[#F7F7F5]/80 font-medium hover:bg-[#FFFFFF]/10 hover:text-[#FFFFFF]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        type='button'
        onClick={handleLogout}
        className='flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl border border-[#FFFFFF]/20 bg-[#FFFFFF]/5 text-sm font-semibold text-[#FFFFFF] hover:bg-red-500/15 hover:border-red-400/50 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDF38] transition-colors cursor-pointer'
      >
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </>
  );

  return (
    <div className='min-h-screen bg-[#F7F7F5] text-[#101010] font-sans lg:grid lg:grid-cols-[260px_1fr]'>
      {/* Desktop Sticky Sidebar */}
      <aside className='hidden lg:flex lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-[#1C1C1E] text-[#FFFFFF] border-r border-[#FFFFFF]/10 p-5 gap-6 overflow-y-auto'>
        {renderSidebarBody(undefined)}
      </aside>

      {/* Mobile Compact Header */}
      <header
        ref={headerRef}
        className='lg:hidden sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur border-b border-[#101010]/10 px-4 h-14 flex items-center justify-between gap-3'
      >
        <div className='flex items-center gap-2.5 min-w-0'>
          <Link
            to='/'
            className='inline-flex items-center gap-2 text-[#101010] font-extrabold text-lg tracking-tight shrink-0'
          >
            <EventoLogoMark className='w-7 h-7' />
            <span>Evento</span>
          </Link>
          {displayRole && (
            <span className='text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FFDF38] border border-[#101010]/15 text-[#101010] truncate'>
              {displayRole}
            </span>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type='button'
          onClick={() => setMobileOpen(true)}
          aria-label='Open navigation menu'
          aria-expanded={mobileOpen}
          aria-controls='dashboard-mobile-drawer'
          className='inline-flex items-center justify-center p-2 rounded-lg border border-[#101010]/15 text-[#101010] hover:bg-[#F7F7F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] transition-colors cursor-pointer'
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          id='dashboard-mobile-drawer'
          role='dialog'
          aria-modal='true'
          aria-label='Dashboard navigation'
          className='lg:hidden fixed inset-0 z-50 flex'
        >
          <div
            className='fixed inset-0 bg-[#101010]/55 backdrop-blur-[1px]'
            onClick={() => setMobileOpen(false)}
            aria-hidden='true'
          />
          <aside
            ref={drawerRef}
            className='relative z-10 w-72 max-w-[85vw] h-full bg-[#1C1C1E] text-[#FFFFFF] p-5 flex flex-col justify-between gap-6 overflow-y-auto shadow-xl'
          >
            {renderSidebarBody(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main ref={mainRef} className='min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7'>
        {children}
      </main>
    </div>
  );
}
