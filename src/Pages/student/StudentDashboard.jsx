import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CalendarCheck,
  ClipboardList,
  Clock,
  Compass,
  MapPin,
  Ticket,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';

const STATUS_BADGE_CLASSES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  expired: 'bg-red-50 text-red-700 border-red-200',
};

export default function StudentDashboard() {
  const [user, setUser] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [meRes, regsRes] = await Promise.all([
          apiRequest('/auth/me'),
          apiRequest('/registrations/my'),
        ]);
        setUser(meRes.data || null);
        setRegistrations(regsRes.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const confirmedCount = registrations.filter((r) => r.status === 'confirmed').length;
  const pendingCount = registrations.filter((r) => r.status === 'pending').length;

  const upcomingConfirmedEvents = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return registrations
      .filter((r) => {
        if (r.status !== 'confirmed' || !r.event?.date) return false;
        const eventDate = new Date(r.event.date);
        if (Number.isNaN(eventDate.getTime())) return false;
        return eventDate >= startOfToday;
      })
      .sort((a, b) => new Date(a.event.date).getTime() - new Date(b.event.date).getTime());
  }, [registrations]);

  return (
    <DashboardLayout title='Student' roleLabel='Student' navItems={STUDENT_NAV_ITEMS}>
      <div className='space-y-8'>
        {/* Page Header */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              {user ? `Welcome, ${user.name || user.username}` : 'Student Dashboard'}
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              Overview of your event registrations and upcoming participation.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2.5'>
            <Link
              to='/events'
              className='inline-flex items-center gap-2 rounded-lg bg-[#101010] border border-[#101010] px-4 py-2 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#27C77B] hover:bg-[#292929] transition-colors'
            >
              <Compass size={16} />
              <span>Explore Events</span>
            </Link>
            <Link
              to='/student/registrations'
              className='inline-flex items-center gap-2 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
            >
              <span>My Registrations</span>
            </Link>
          </div>
        </div>

        {error && (
          <div
            role='alert'
            className='flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
          >
            <AlertCircle size={17} className='shrink-0 mt-0.5' />
            <span>{error}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <ClipboardList size={16} className='text-[#27C77B]' />
              <span>Total Registrations</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : registrations.length}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <CalendarCheck size={16} className='text-emerald-600' />
              <span>Confirmed</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : confirmedCount}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Clock size={16} className='text-amber-600' />
              <span>Pending Hold</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : pendingCount}
            </div>
          </div>
        </div>

        {/* Upcoming Confirmed Events */}
        <section className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-lg sm:text-xl font-bold text-text'>Upcoming Confirmed Events</h2>
            <Link
              to='/student/registrations'
              className='inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#27C77B] hover:underline transition-colors'
            >
              <span>All Registrations</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              Loading upcoming events...
            </div>
          ) : upcomingConfirmedEvents.length === 0 ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              No upcoming confirmed events yet.
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
              {upcomingConfirmedEvents.map((reg) => (
                <article
                  key={reg._id}
                  className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-border-strong transition-colors'
                >
                  <div className='space-y-2.5'>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_BADGE_CLASSES.confirmed}`}
                    >
                      confirmed
                    </span>
                    <h3 className='text-base font-bold text-text'>
                      {reg.event?.title || 'Event'}
                    </h3>
                    <div className='space-y-1.5 text-sm text-text-muted'>
                      {reg.event?.date && (
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-[#27C77B]' />
                          <span>
                            {new Date(reg.event.date).toLocaleDateString()}
                            {reg.event?.time ? ` • ${reg.event.time}` : ''}
                          </span>
                        </div>
                      )}
                      {!reg.event?.date && reg.event?.time && (
                        <div className='flex items-center gap-2'>
                          <Clock size={14} className='shrink-0 text-[#27C77B]' />
                          <span>{reg.event.time}</span>
                        </div>
                      )}
                      {reg.event?.venue && (
                        <div className='flex items-center gap-2'>
                          <MapPin size={14} className='shrink-0 text-[#27C77B]' />
                          <span>{reg.event.venue}</span>
                        </div>
                      )}
                      {reg.registrationCode && (
                        <div className='flex items-center gap-2'>
                          <Ticket size={14} className='shrink-0 text-[#27C77B]' />
                          <span>
                            Code: <span className='font-medium text-text'>{reg.registrationCode}</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                    {reg.event?._id && (
                      <Link
                        to={`/events/${reg.event._id}`}
                        className='inline-flex items-center rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        View Event
                      </Link>
                    )}
                    {reg.team?._id && (
                      <Link
                        to={`/student/teams/${reg.team._id}`}
                        className='inline-flex items-center rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        Manage Team
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Recent Registrations */}
        <section className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-lg sm:text-xl font-bold text-text'>Recent Registrations</h2>
            <Link
              to='/student/registrations'
              className='inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#27C77B] hover:underline transition-colors'
            >
              <span>View All</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              Loading registrations...
            </div>
          ) : registrations.length === 0 ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              You have not registered for any events yet.
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
              {registrations.slice(0, 3).map((reg) => {
                const badgeClass =
                  STATUS_BADGE_CLASSES[reg.status] ||
                  'bg-[#FFDF38]/60 text-[#101010] border-[#101010]/15';
                return (
                  <article
                    key={reg._id}
                    className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-border-strong transition-colors'
                  >
                    <div className='space-y-2.5'>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
                      >
                        {reg.status}
                      </span>
                      <h3 className='text-base font-bold text-text'>
                        {reg.event?.title || 'Event'}
                      </h3>
                      <div className='space-y-1 text-sm text-text-muted'>
                        <div className='capitalize'>Type: {reg.registrationType}</div>
                        {reg.registrationCode && (
                          <div>
                            Code: <span className='font-medium text-text'>{reg.registrationCode}</span>
                          </div>
                        )}
                        {reg.event?.date && (
                          <div>Date: {new Date(reg.event.date).toLocaleDateString()}</div>
                        )}
                        {reg.status === 'pending' && reg.holdExpiresAt && (
                          <div className='text-amber-700 font-medium'>
                            Hold Expires: {new Date(reg.holdExpiresAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                      {reg.event?._id && (
                        <Link
                          to={`/events/${reg.event._id}`}
                          className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                        >
                          <span>View Event</span>
                        </Link>
                      )}
                      {reg.team?._id && (
                        <Link
                          to={`/student/teams/${reg.team._id}`}
                          className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                        >
                          <span>Manage Team</span>
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
