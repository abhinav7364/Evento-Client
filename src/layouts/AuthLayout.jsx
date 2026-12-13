import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Calendar, Sparkles, Ticket, Users } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className='min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-bg text-text font-sans'>
      {/* Left Branding & Decorative Section (stacks above form on mobile) */}
      <aside className='bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8'>
        <div className='flex items-center justify-between gap-4'>
          <Link
            to='/'
            className='inline-flex items-center gap-2.5 text-white font-bold text-lg tracking-tight hover:opacity-90 transition-opacity'
          >
            <span className='inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/15 border border-white/20'>
              <Sparkles size={18} />
            </span>
            <span>Evento</span>
          </Link>

          <Link
            to='/'
            className='inline-flex items-center gap-1.5 text-sm font-medium text-white/85 hover:text-white transition-colors'
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className='space-y-6 max-w-md'>
          <div className='space-y-3'>
            <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 text-purple-100'>
              <Sparkles size={13} />
              Campus Event Platform
            </span>
            <h1 className='text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight'>
              Where college fests and student talent connect.
            </h1>
            <p className='text-sm sm:text-base text-purple-100/90 leading-relaxed'>
              Sign in or create an account to explore verified college events, form teams, and
              manage campus registrations effortlessly.
            </p>
          </div>

          {/* Decorative Event Visual Cards */}
          <div className='hidden sm:grid grid-cols-3 gap-3 pt-2' aria-hidden='true'>
            <div className='rounded-xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
              <Calendar size={18} className='text-purple-200 mb-2' />
              <div className='text-xs font-semibold text-white'>College Fests</div>
              <div className='text-[11px] text-purple-200/80'>Tech &amp; Cultural</div>
            </div>
            <div className='rounded-xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
              <Users size={18} className='text-purple-200 mb-2' />
              <div className='text-xs font-semibold text-white'>Team Events</div>
              <div className='text-[11px] text-purple-200/80'>Collaborate &amp; Compete</div>
            </div>
            <div className='rounded-xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
              <Ticket size={18} className='text-purple-200 mb-2' />
              <div className='text-xs font-semibold text-white'>Quick Pass</div>
              <div className='text-[11px] text-purple-200/80'>Seamless Check-In</div>
            </div>
          </div>
        </div>

        <p className='hidden lg:block text-xs text-purple-200/75'>
          &copy; {new Date().getFullYear()} Evento. Built for campus communities.
        </p>
      </aside>

      {/* Right Centered Authentication Content Area */}
      <main className='flex items-center justify-center p-6 sm:p-10 lg:p-12 overflow-x-hidden'>
        <div className='w-full max-w-xl flex flex-col items-center justify-center'>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
