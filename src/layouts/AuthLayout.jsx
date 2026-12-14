import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Calendar, Music, Sparkles, Ticket, Users } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className='min-h-screen w-full bg-gradient-to-br from-primary-bg via-bg to-[#EDE5FB] text-text font-sans flex items-center justify-center p-3 sm:p-6 lg:p-10'>
      {/* Centered Rounded Two-Column Auth Container */}
      <div className='w-full max-w-7xl bg-surface rounded-2xl sm:rounded-3xl shadow-xl shadow-primary/10 border border-border overflow-hidden grid grid-cols-1 lg:grid-cols-12 lg:min-h-[620px]'>
        {/* Left Section: Purple Promotional Panel */}
        <aside className='lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#7041C6] via-[#5E32B2] to-[#3B1D7A] text-white p-5 sm:p-8 lg:p-12 flex flex-col justify-between gap-4 sm:gap-7'>
          {/* Subtle decorative glows */}
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl'
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-purple-300/15 blur-2xl'
          />

          {/* Top Bar: Brand + Back to Home */}
          <div className='relative z-10 flex items-center justify-between gap-3'>
            <Link
              to='/'
              className='inline-flex items-center gap-2.5 text-white font-bold text-lg tracking-tight hover:opacity-90 transition-opacity'
            >
              <span className='inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 border border-white/25 backdrop-blur-xs'>
                <Sparkles size={18} />
              </span>
              <span>Evento</span>
            </Link>

            <Link
              to='/'
              className='inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/85 hover:text-white transition-colors'
            >
              <ArrowLeft size={15} />
              <span>Home</span>
            </Link>
          </div>

          {/* Center Headline & Event Visuals */}
          <div className='relative z-10 space-y-3 sm:space-y-6'>
            <div className='space-y-2 sm:space-y-3'>
              <span className='hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 border border-white/20 text-purple-100'>
                <Sparkles size={12} />
                Campus Fests &amp; Events
              </span>
              <h1 className='text-xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight tracking-tight'>
                Discover Events. Connect. Celebrate.
              </h1>
              <p className='text-xs sm:text-sm text-purple-100/90 leading-relaxed'>
                Explore verified college fests, hackathons, cultural nights, and workshops.
                Register solo or team up with friends in seconds.
              </p>
            </div>

            {/* Event-themed Decorative Visual Stack (hidden on small mobile to keep form accessible) */}
            <div className='hidden sm:grid grid-cols-2 gap-3 pt-1' aria-hidden='true'>
              <div className='rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
                <div className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 mb-2'>
                  <Calendar size={16} />
                </div>
                <div className='text-xs font-semibold text-white'>College Fests</div>
                <div className='text-[11px] text-purple-200/80'>Tech, Arts &amp; Culture</div>
              </div>

              <div className='rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
                <div className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 mb-2'>
                  <Users size={16} />
                </div>
                <div className='text-xs font-semibold text-white'>Team Up</div>
                <div className='text-[11px] text-purple-200/80'>Invite &amp; Compete</div>
              </div>

              <div className='rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
                <div className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 mb-2'>
                  <Ticket size={16} />
                </div>
                <div className='text-xs font-semibold text-white'>Instant Pass</div>
                <div className='text-[11px] text-purple-200/80'>Easy Check-In Codes</div>
              </div>

              <div className='rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-xs'>
                <div className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 mb-2'>
                  <Music size={16} />
                </div>
                <div className='text-xs font-semibold text-white'>Campus Vibes</div>
                <div className='text-[11px] text-purple-200/80'>Live Shows &amp; Contests</div>
              </div>
            </div>
          </div>

          <p className='hidden lg:block relative z-10 text-xs text-purple-200/75'>
            &copy; {new Date().getFullYear()} Evento. All rights reserved.
          </p>
        </aside>

        {/* Right Section: Clean White Authentication Form Area */}
        <main className='lg:col-span-7 bg-surface flex items-center justify-center p-5 sm:p-10 lg:p-14 overflow-x-hidden'>
          <div className='w-full max-w-md flex flex-col items-center justify-center'>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
