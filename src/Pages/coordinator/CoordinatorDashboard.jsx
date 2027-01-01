import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';

export default function CoordinatorDashboard() {
  const [events, setEvents] = useState([]);
  const [fests, setFests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [eventsRes, festsRes] = await Promise.all([
          apiRequest('/events/coordinator/events'),
          apiRequest('/fests/manage'),
        ]);
        setEvents(eventsRes.events || []);
        setFests(festsRes.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const publishedCount = events.filter((ev) => ev.status === 'published').length;
  const draftCount = events.filter((ev) => ev.status !== 'published').length;

  return (
    <DashboardLayout title='Coordinator' roleLabel='Coordinator' navItems={COORDINATOR_NAV_ITEMS}>
      <div className='space-y-8'>
        {/* Page Header */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              Coordinator Dashboard
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              Manage assigned fests, events, registrations, and check-ins.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2.5'>
            <Link
              to='/coordinator/events/create'
              className='inline-flex items-center gap-2 rounded-lg bg-[#101010] border border-[#101010] px-4 py-2 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#27C77B] hover:bg-[#292929] transition-colors'
            >
              <PlusCircle size={16} />
              <span>Create Event</span>
            </Link>
            <Link
              to='/coordinator/events'
              className='inline-flex items-center gap-2 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
            >
              <span>My Events</span>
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
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'>
          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Sparkles size={16} className='text-[#27C77B]' />
              <span>Assigned Fests</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : fests.length}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Calendar size={16} className='text-[#27C77B]' />
              <span>Manageable Events</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : events.length}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <CheckCircle2 size={16} className='text-emerald-600' />
              <span>Published Events</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : publishedCount}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <FileText size={16} className='text-amber-600' />
              <span>Draft Events</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : draftCount}
            </div>
          </div>
        </div>

        {/* Assigned Fests */}
        <section className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-lg sm:text-xl font-bold text-text'>My Assigned Fests</h2>
          </div>

          {loading ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              Loading assigned fests...
            </div>
          ) : fests.length === 0 ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              No fests assigned yet.
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
              {fests.map((fest) => {
                const isPublished = fest.status === 'published';
                return (
                  <article
                    key={fest._id}
                    className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-border-strong transition-colors'
                  >
                    <div className='space-y-2.5'>
                      {fest.status && (
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            isPublished
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {fest.status}
                        </span>
                      )}
                      <h3 className='text-base font-bold text-text'>
                        {fest.title || fest.name || 'Fest'}
                      </h3>
                      {fest.description && (
                        <p className='text-sm text-text-muted line-clamp-2'>{fest.description}</p>
                      )}
                      <div className='space-y-1 text-sm text-text-muted'>
                        {fest.startDate && (
                          <div>Start: {new Date(fest.startDate).toLocaleDateString()}</div>
                        )}
                        {fest.endDate && (
                          <div>End: {new Date(fest.endDate).toLocaleDateString()}</div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Assigned Events */}
        <section className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-lg sm:text-xl font-bold text-text'>My Assigned Events</h2>
            <Link
              to='/coordinator/events'
              className='inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#27C77B] hover:underline transition-colors'
            >
              <span>View All</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              No events assigned yet.
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
              {events.slice(0, 3).map((ev) => {
                const isPublished = ev.status === 'published';
                return (
                  <article
                    key={ev._id}
                    className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-border-strong transition-colors'
                  >
                    <div className='space-y-2.5'>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          isPublished
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {ev.status || 'draft'}
                      </span>
                      <h3 className='text-base font-bold text-text'>{ev.title}</h3>
                      <div className='space-y-1 text-sm text-text-muted'>
                        <div>Venue: {ev.venue}</div>
                        {ev.date && <div>Date: {new Date(ev.date).toLocaleDateString()}</div>}
                      </div>
                    </div>

                    <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                      <Link
                        to={`/coordinator/events/${ev._id}/edit`}
                        className='inline-flex items-center rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/coordinator/events/${ev._id}/registrations`}
                        className='inline-flex items-center rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        Registrations
                      </Link>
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
