import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  MapPin,
  Music,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import './PublicHome.css';

export default function PublicHome() {
  const [fests, setFests] = useState([]);
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [festsRes, eventsRes, collegesRes] = await Promise.all([
          apiRequest('/fests'),
          apiRequest('/events'),
          apiRequest('/colleges'),
        ]);

        setFests((festsRes.data || []).slice(0, 4));
        setEvents((eventsRes.events || []).slice(0, 6));
        setColleges((collegesRes.data || []).slice(0, 6));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className='space-y-12 sm:space-y-16'>
      {/* Hero Section */}
      <section className='relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary-bg via-surface to-[#EDE5FB] p-6 sm:p-10 lg:p-14 shadow-sm'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/10 blur-3xl'
        />

        <div className='relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center'>
          <div className='lg:col-span-7 space-y-5'>
            <span className='inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-2xs'>
              <Sparkles size={14} />
              <span>College Event &amp; Fest Discovery</span>
            </span>

            <h1 className='text-3xl sm:text-4xl lg:text-5xl font-bold text-text tracking-tight leading-[1.12]'>
              Discover. Connect. Celebrate.
            </h1>

            <p className='text-base sm:text-lg text-text-muted max-w-2xl leading-relaxed'>
              Explore verified college fests, hackathons, cultural showcases, and workshops across
              campuses. Register solo or team up with friends in minutes.
            </p>

            <div className='flex flex-wrap items-center gap-3 pt-1'>
              <Link
                to='/events'
                className='inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-sm'
              >
                <span>Explore Events</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to='/register-college'
                className='inline-flex items-center gap-2 rounded-xl border border-border-strong bg-surface px-5 py-3 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
              >
                <span>Register Your College</span>
              </Link>
            </div>
          </div>

          {/* Decorative Event Visual */}
          <div className='lg:col-span-5' aria-hidden='true'>
            <div className='rounded-2xl bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] p-5 sm:p-6 text-white shadow-lg space-y-4'>
              <div className='flex items-center justify-between border-b border-white/15 pb-3'>
                <div className='flex items-center gap-2 text-sm font-semibold'>
                  <Sparkles size={16} className='text-purple-200' />
                  <span>Campus Experiences</span>
                </div>
                <span className='rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-purple-100'>
                  Live Platform
                </span>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div className='rounded-xl bg-white/10 border border-white/15 p-3.5'>
                  <Calendar size={18} className='text-purple-200 mb-2' />
                  <div className='text-xs font-semibold'>College Fests</div>
                  <div className='text-[11px] text-purple-200/80'>Multi-day showcases</div>
                </div>
                <div className='rounded-xl bg-white/10 border border-white/15 p-3.5'>
                  <Trophy size={18} className='text-purple-200 mb-2' />
                  <div className='text-xs font-semibold'>Competitions</div>
                  <div className='text-[11px] text-purple-200/80'>Tech &amp; Hackathons</div>
                </div>
                <div className='rounded-xl bg-white/10 border border-white/15 p-3.5'>
                  <Music size={18} className='text-purple-200 mb-2' />
                  <div className='text-xs font-semibold'>Cultural Nights</div>
                  <div className='text-[11px] text-purple-200/80'>Music, Dance &amp; Arts</div>
                </div>
                <div className='rounded-xl bg-white/10 border border-white/15 p-3.5'>
                  <Ticket size={18} className='text-purple-200 mb-2' />
                  <div className='text-xs font-semibold'>Quick Passes</div>
                  <div className='text-[11px] text-purple-200/80'>Instant Check-In</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading && (
        <div className='rounded-xl border border-border bg-surface p-6 text-center text-sm text-text-muted'>
          Loading fests and events...
        </div>
      )}

      {error && (
        <div
          role='alert'
          className='flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
        >
          <AlertCircle size={17} className='shrink-0 mt-0.5' />
          <span>{error}</span>
        </div>
      )}

      {/* Upcoming Fests */}
      <section className='space-y-5'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold text-text tracking-tight'>Upcoming Fests</h2>
            <p className='text-sm text-text-muted mt-1'>
              Flagship multi-event fests hosted by verified colleges.
            </p>
          </div>
        </div>

        {!loading && fests.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No published fests available right now.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
            {fests.map((fest) => (
              <article
                key={fest._id}
                className='rounded-2xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/50 hover:shadow-sm transition-all'
              >
                <div className='space-y-2.5'>
                  <span className='inline-block rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                    Fest
                  </span>
                  <h3 className='text-base font-bold text-text'>{fest.title}</h3>
                </div>

                <div className='space-y-1.5 text-sm text-text-muted'>
                  {fest.venue && (
                    <div className='flex items-center gap-2'>
                      <MapPin size={14} className='shrink-0 text-primary' />
                      <span className='truncate'>{fest.venue}</span>
                    </div>
                  )}
                  <div className='flex items-center gap-2'>
                    <Calendar size={14} className='shrink-0 text-primary' />
                    <span>
                      {new Date(fest.startDate).toLocaleDateString()} –{' '}
                      {new Date(fest.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  {fest.college && (
                    <div className='flex items-center gap-2'>
                      <Building2 size={14} className='shrink-0 text-primary' />
                      <Link
                        to={`/colleges/${fest.college._id}`}
                        className='font-medium text-primary hover:underline truncate'
                      >
                        {fest.college.name}
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Featured Events */}
      <section className='space-y-5'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3'>
          <div>
            <h2 className='text-2xl font-bold text-text tracking-tight'>Featured Events</h2>
            <p className='text-sm text-text-muted mt-1'>
              Competitions, workshops, and showcases open for registration.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark hover:underline'
          >
            <span>View All Events</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {!loading && events.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No published events available right now.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {events.map((ev) => (
              <article
                key={ev._id}
                className='rounded-2xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/50 hover:shadow-sm transition-all'
              >
                <div className='space-y-2.5'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='inline-block rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                      {ev.category || 'General'}
                    </span>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        ev.isPaid
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                    </span>
                  </div>

                  <h3 className='text-lg font-bold text-text'>
                    <Link
                      to={`/events/${ev._id}`}
                      className='hover:text-primary transition-colors'
                    >
                      {ev.title}
                    </Link>
                  </h3>
                </div>

                <div className='space-y-1.5 text-sm text-text-muted'>
                  <div className='flex items-center gap-2'>
                    <MapPin size={14} className='shrink-0 text-primary' />
                    <span className='truncate'>{ev.venue}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Calendar size={14} className='shrink-0 text-primary' />
                    <span>{ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <Users size={14} className='shrink-0 text-primary' />
                    <span className='capitalize'>{ev.participationType}</span>
                  </div>
                  {ev.college && (
                    <div className='flex items-center gap-2'>
                      <Building2 size={14} className='shrink-0 text-primary' />
                      <Link
                        to={`/colleges/${ev.college._id}`}
                        className='font-medium text-primary hover:underline truncate'
                      >
                        {ev.college.name}
                      </Link>
                    </div>
                  )}
                </div>

                <div className='pt-3 border-t border-border flex justify-end'>
                  <Link
                    to={`/events/${ev._id}`}
                    className='inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark hover:underline'
                  >
                    <span>View Details</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Verified Colleges */}
      <section className='space-y-5'>
        <div>
          <h2 className='text-2xl font-bold text-text tracking-tight'>Verified Colleges</h2>
          <p className='text-sm text-text-muted mt-1'>
            Browse host institutions and their upcoming programs.
          </p>
        </div>

        {!loading && colleges.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No verified colleges listed yet.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {colleges.map((col) => (
              <article
                key={col._id}
                className='rounded-2xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/50 hover:shadow-sm transition-all'
              >
                <div className='space-y-2.5'>
                  <div className='inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary-bg text-primary'>
                    <Building2 size={18} />
                  </div>
                  <h3 className='text-base font-bold text-text'>
                    <Link
                      to={`/colleges/${col._id}`}
                      className='hover:text-primary transition-colors'
                    >
                      {col.name}
                    </Link>
                  </h3>
                  <div className='space-y-1 text-sm text-text-muted'>
                    {col.address && (
                      <div className='flex items-center gap-2'>
                        <MapPin size={14} className='shrink-0 text-primary' />
                        <span>{col.address}</span>
                      </div>
                    )}
                    <div className='text-xs text-text-subtle'>ID: {col.collegeId}</div>
                  </div>
                </div>

                <div className='pt-3 border-t border-border'>
                  <Link
                    to={`/colleges/${col._id}`}
                    className='inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark hover:underline'
                  >
                    <span>View College Profile</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Final CTA */}
      <section className='rounded-3xl bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] text-white p-8 sm:p-12 text-center shadow-md'>
        <div className='max-w-2xl mx-auto space-y-4'>
          <h2 className='text-2xl sm:text-3xl font-bold text-white tracking-tight'>
            Host Your College Events on Evento
          </h2>
          <p className='text-sm sm:text-base text-purple-100/90 leading-relaxed'>
            Verified colleges can publish fests, assign coordinators, and manage student
            registrations from one unified platform.
          </p>
          <div className='pt-2'>
            <Link
              to='/register-college'
              className='inline-flex items-center gap-2 rounded-xl bg-surface px-5 py-3 text-sm font-semibold text-primary hover:bg-primary-bg transition-colors shadow-xs'
            >
              <span>Register Your College</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
