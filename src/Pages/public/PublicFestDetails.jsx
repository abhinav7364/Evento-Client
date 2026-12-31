import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  ChevronRight,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import eventCulturalImg from '../../assets/event-cultural.jpg';

function formatDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toLocaleDateString();
}

function formatFestDateRange(startDate, endDate) {
  const start = formatDate(startDate);
  const end = formatDate(endDate);

  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  if (end) return end;
  return 'Dates TBA';
}

export default function PublicFestDetails() {
  const { id } = useParams();
  const [fest, setFest] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventsError, setEventsError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadFestDetails = async () => {
      setLoading(true);
      setError('');
      setEventsError('');

      try {
        const [festResult, eventsResult] = await Promise.allSettled([
          apiRequest(`/fests/${id}`),
          apiRequest(`/events/fest/${id}`),
        ]);

        if (cancelled) return;

        if (festResult.status === 'rejected') {
          setFest(null);
          setError(festResult.reason?.message || 'Fest not found');
          return;
        }

        setFest(festResult.value?.data || null);

        if (eventsResult.status === 'fulfilled') {
          setEvents(eventsResult.value?.events || []);
        } else {
          setEvents([]);
          setEventsError(eventsResult.reason?.message || 'Unable to load fest events.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadFestDetails();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-12 text-center shadow-xs'>
        <Loader2 size={24} className='animate-spin text-[#101010] mx-auto mb-3' />
        <p className='text-sm text-[#101010]/70'>Loading fest...</p>
      </div>
    );
  }

  if (!fest) {
    return (
      <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-10 text-center space-y-4 shadow-xs'>
        <AlertCircle size={28} className='text-red-600 mx-auto' />
        <p className='text-base font-bold text-[#101010]'>{error || 'Fest not found'}</p>
        <Link
          to='/fests'
          className='inline-flex items-center gap-1.5 rounded-xl bg-[#101010] px-4 py-2 text-sm font-semibold text-[#FFFFFF] border border-[#101010] hover:bg-[#292929] transition-colors'
        >
          <span>Back to Explore Fests</span>
        </Link>
      </div>
    );
  }

  const dateRangeText = formatFestDateRange(fest.startDate, fest.endDate);

  return (
    <div className='space-y-6 pb-10 text-[#101010]'>
      {/* Breadcrumb Navigation */}
      <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-1.5 text-sm text-[#101010]/65'>
        <Link to='/' className='hover:text-[#101010] transition-colors'>
          Home
        </Link>
        <ChevronRight size={15} className='text-[#101010]/40' />
        <Link to='/fests' className='hover:text-[#101010] transition-colors'>
          Explore Fests
        </Link>
        <ChevronRight size={15} className='text-[#101010]/40' />
        <span className='font-semibold text-[#101010] truncate max-w-xs sm:max-w-md'>
          {fest.title}
        </span>
      </nav>

      {/* Hero / Banner Card */}
      <section className='rounded-3xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden'>
        {fest.banner ? (
          <div className='w-full h-56 sm:h-72 lg:h-80 bg-[#F7F7F5] overflow-hidden border-b border-[#101010]/10'>
            <img
              src={fest.banner}
              alt={fest.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = eventCulturalImg;
              }}
              className='w-full h-full object-cover'
            />
          </div>
        ) : (
          <div className='relative overflow-hidden bg-[#101010] px-6 py-10 sm:px-10 sm:py-12 text-[#FFFFFF]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#27C77B]/20 blur-3xl'
            />
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#FFDF38]/20 blur-3xl'
            />
            <div className='relative z-10 flex flex-wrap items-center gap-2.5 mb-4'>
              <span className='inline-flex items-center gap-1.5 rounded-full bg-[#FFDF38] px-3 py-1 text-xs font-bold text-[#101010]'>
                <Sparkles size={12} />
                <span>College Fest</span>
              </span>
              <span className='inline-block rounded-full bg-[#27C77B] px-3 py-1 text-xs font-bold text-[#101010]'>
                {events.length} {events.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>
            <h1 className='relative z-10 text-2xl sm:text-4xl font-extrabold text-[#FFFFFF] tracking-tight'>
              {fest.title}
            </h1>
          </div>
        )}

        {/* Fest Key Info Bar */}
        <div className='p-6 sm:px-8 sm:py-6 space-y-4'>
          {fest.banner && (
            <div className='space-y-3'>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='inline-flex items-center gap-1.5 rounded-full bg-[#FFDF38] border border-[#101010]/15 px-3 py-1 text-xs font-bold text-[#101010]'>
                  <Sparkles size={12} />
                  <span>College Fest</span>
                </span>
                <span className='inline-block rounded-full bg-[#F7F7F5] border border-[#101010]/15 px-3 py-1 text-xs font-semibold text-[#101010]'>
                  {events.length} {events.length === 1 ? 'Event' : 'Events'}
                </span>
              </div>
              <h1 className='text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight'>
                {fest.title}
              </h1>
            </div>
          )}

          <div className='flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[#101010]/75'>
            <div className='inline-flex items-center gap-2 font-medium text-[#101010]'>
              <Calendar size={16} className='text-[#27C77B]' />
              <span>{dateRangeText}</span>
            </div>
            {fest.venue && (
              <div className='inline-flex items-center gap-2 font-medium text-[#101010]'>
                <MapPin size={16} className='text-[#27C77B]' />
                <span>{fest.venue}</span>
              </div>
            )}
            {fest.college && (
              <div className='inline-flex items-center gap-2'>
                <Building2 size={16} className='text-[#27C77B]' />
                <Link
                  to={`/colleges/${fest.college._id}`}
                  className='font-semibold text-[#101010] underline decoration-[#101010]/30 underline-offset-2 hover:text-[#27C77B] hover:decoration-[#27C77B] transition-colors'
                >
                  {fest.college.name}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Details Grid */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'>
        <div className='lg:col-span-8 space-y-6'>
          {/* About This Fest */}
          <section className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs space-y-3'>
            <h2 className='text-lg font-extrabold text-[#101010]'>About This Fest</h2>
            <p className='text-sm sm:text-base text-[#101010]/75 leading-relaxed whitespace-pre-line'>
              {fest.description || 'No description provided for this fest.'}
            </p>
          </section>
        </div>

        {/* Side Summary Card */}
        <aside className='lg:col-span-4 space-y-4'>
          <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs space-y-4'>
            <h2 className='text-base font-extrabold text-[#101010]'>Fest Overview</h2>
            <div className='space-y-3'>
              <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-3.5 space-y-1'>
                <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                  Dates
                </div>
                <div className='text-sm font-bold text-[#101010]'>{dateRangeText}</div>
              </div>

              {fest.venue && (
                <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-3.5 space-y-1'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Venue
                  </div>
                  <div className='text-sm font-bold text-[#101010]'>{fest.venue}</div>
                </div>
              )}
            </div>
          </div>

          {fest.college && (
            <section className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs space-y-4'>
              <div className='flex items-start gap-3.5'>
                <div className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FFDF38] border border-[#101010]/15 text-[#101010] shrink-0'>
                  <Building2 size={20} />
                </div>
                <div className='min-w-0'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Hosted By
                  </div>
                  <h3 className='text-base font-extrabold text-[#101010] truncate'>
                    {fest.college.name}
                  </h3>
                </div>
              </div>
              <Link
                to={`/colleges/${fest.college._id}`}
                className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] border border-[#101010] hover:bg-[#292929] transition-colors'
              >
                <span>View College Profile</span>
                <ArrowRight size={15} />
              </Link>
            </section>
          )}
        </aside>
      </div>

      {/* Events in This Fest */}
      <section className='space-y-4 pt-2'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-xl sm:text-2xl font-extrabold text-[#101010] tracking-tight'>
              Events in This Fest
            </h2>
            <p className='text-sm text-[#101010]/70 mt-0.5'>
              Explore published competitions, workshops, and activities under {fest.title}.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-1.5 text-sm font-bold text-[#101010] hover:text-[#27C77B] transition-colors'
          >
            <span>Explore All Events</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {eventsError ? (
          <div
            role='alert'
            className='rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700'
          >
            {eventsError}
          </div>
        ) : events.length === 0 ? (
          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
            No published events in this fest yet.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {events.map((ev) => {
              const eventDateText = formatDate(ev.date);

              return (
                <article
                  key={ev._id}
                  className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden hover:border-[#101010]/30 transition-colors flex flex-col'
                >
                  <Link
                    to={`/events/${ev._id}`}
                    className='block h-36 w-full bg-[#101010] relative overflow-hidden'
                  >
                    {ev.banner ? (
                      <img
                        src={ev.banner}
                        alt={ev.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = eventCulturalImg;
                        }}
                        className='w-full h-full object-cover'
                      />
                    ) : (
                      <div className='w-full h-full flex flex-col justify-between p-4 text-[#FFFFFF]'>
                        <span className='inline-flex items-center gap-1 self-start rounded-full bg-[#FFDF38] px-2.5 py-0.5 text-[11px] font-bold text-[#101010]'>
                          <Sparkles size={11} />
                          <span>{ev.category || 'Campus Event'}</span>
                        </span>
                        <div className='flex items-center justify-between text-xs text-[#F7F7F5]/85'>
                          <span>{eventDateText || 'TBA'}</span>
                          <Calendar size={15} className='text-[#27C77B]' />
                        </div>
                      </div>
                    )}
                  </Link>

                  <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                    <div className='space-y-2.5'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <span className='inline-block rounded-full bg-[#FFDF38]/70 border border-[#101010]/15 px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                          {ev.category || 'General'}
                        </span>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            ev.isPaid
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                        </span>
                        <span className='inline-block rounded-full bg-[#F7F7F5] border border-[#101010]/15 px-2.5 py-0.5 text-xs font-medium text-[#101010]/75 capitalize'>
                          {ev.participationType || 'individual'}
                        </span>
                      </div>

                      <h3 className='text-lg font-bold text-[#101010] leading-snug'>
                        <Link
                          to={`/events/${ev._id}`}
                          className='hover:text-[#27C77B] transition-colors'
                        >
                          {ev.title}
                        </Link>
                      </h3>

                      {ev.description && (
                        <p className='text-sm text-[#101010]/70 line-clamp-2'>
                          {ev.description}
                        </p>
                      )}

                      <div className='space-y-1.5 text-sm text-[#101010]/75 pt-1'>
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-[#27C77B]' />
                          <span>
                            {eventDateText || 'TBA'}
                            {ev.time ? ` • ${ev.time}` : ''}
                          </span>
                        </div>
                        {ev.venue && (
                          <div className='flex items-center gap-2'>
                            <MapPin size={14} className='shrink-0 text-[#27C77B]' />
                            <span>{ev.venue}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='pt-3 border-t border-[#101010]/10 flex justify-end'>
                      <Link
                        to={`/events/${ev._id}`}
                        className='inline-flex items-center gap-1.5 rounded-xl bg-[#101010] px-3.5 py-2 text-xs font-bold text-[#FFFFFF] border border-[#101010] hover:bg-[#292929] transition-colors'
                      >
                        <span>View Details</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
