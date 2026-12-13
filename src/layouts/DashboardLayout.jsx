import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function DashboardLayout({ title, roleLabel, navItems = [], children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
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
      setMobileOpen(false);
      navigate('/login');
    }
  };

  const isNavItemActive = (to) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const renderSidebarBody = (onLinkClick) => (
    <>
      <div>
        <div className='flex items-center justify-between gap-3'>
          <Link
            to='/'
            onClick={onLinkClick}
            className='inline-flex items-center gap-2.5 text-white font-bold text-lg tracking-tight hover:opacity-90 transition-opacity'
          >
            <span className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-white shadow-xs'>
              <Sparkles size={16} />
            </span>
            <span>EVENTO</span>
          </Link>

          {onLinkClick && (
            <button
              type='button'
              onClick={onLinkClick}
              aria-label='Close navigation menu'
              className='lg:hidden inline-flex items-center justify-center p-1.5 rounded-lg text-purple-200 hover:text-white hover:bg-white/10 transition-colors'
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className='mt-1.5 mb-6 text-xs font-medium text-purple-200/80'>
          {roleLabel || title}
        </div>

        <nav className='flex flex-col gap-1.5' aria-label='Dashboard navigation'>
          {navItems.map((item) => {
            const active = isNavItemActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onLinkClick}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-purple-100/85 hover:bg-white/10 hover:text-white'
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
        className='flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-lg border border-white/20 text-sm font-semibold text-white hover:bg-white/10 transition-colors'
      >
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </>
  );

  return (
    <div className='min-h-screen bg-bg text-text font-sans lg:grid lg:grid-cols-[256px_1fr]'>
      {/* Desktop Sticky Sidebar */}
      <aside className='hidden lg:flex lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen bg-[#211A2D] text-white border-r border-white/10 p-5 gap-6 overflow-y-auto'>
        {renderSidebarBody(undefined)}
      </aside>

      {/* Mobile Compact Header */}
      <header className='lg:hidden sticky top-0 z-30 bg-surface/95 backdrop-blur border-b border-border px-4 h-14 flex items-center justify-between gap-3'>
        <div className='flex items-center gap-2.5 min-w-0'>
          <Link
            to='/'
            className='inline-flex items-center gap-2 text-text font-bold text-base tracking-tight'
          >
            <span className='inline-flex items-center justify-center w-7 h-7 rounded-md bg-primary text-white'>
              <Sparkles size={14} />
            </span>
            <span>EVENTO</span>
          </Link>
          <span className='text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-bg text-primary truncate'>
            {roleLabel || title}
          </span>
        </div>

        <button
          type='button'
          onClick={() => setMobileOpen(true)}
          aria-label='Open navigation menu'
          aria-expanded={mobileOpen}
          className='inline-flex items-center justify-center p-2 rounded-lg border border-border text-text hover:bg-primary-bg hover:text-primary transition-colors'
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className='lg:hidden fixed inset-0 z-50 flex'>
          <div
            className='fixed inset-0 bg-black/50 backdrop-blur-[1px]'
            onClick={() => setMobileOpen(false)}
            aria-hidden='true'
          />
          <aside className='relative z-10 w-72 max-w-[85vw] h-full bg-[#211A2D] text-white p-5 flex flex-col justify-between gap-6 overflow-y-auto shadow-xl'>
            {renderSidebarBody(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className='min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7'>{children}</main>
    </div>
  );
}
