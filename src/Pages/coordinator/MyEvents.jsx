import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/events/coordinator/events');
      setEvents(res.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleToggleStatus = async (ev) => {
    setError('');
    setMessage('');
    const nextStatus = ev.status === 'published' ? 'draft' : 'published';
    try {
      const res = await apiRequest(`/events/coordinator/events/${ev._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setMessage(res.message || `Event updated to ${nextStatus}`);
      await loadEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='Coordinator' roleLabel='Coordinator' navItems={COORDINATOR_NAV_ITEMS}>
      <div className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>My Events</h1>
            <p className='text-sm text-text-muted mt-1'>Events you are authorized to manage.</p>
          </div>
          <Link
            to='/coordinator/events/create'
            className='inline-flex items-center gap-2 self-start sm:self-auto rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs'
          >
            <PlusCircle size={16} />
            <span>Create Event</span>
          </Link>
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

        {message && (
          <div
            role='status'
            className='flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
          >
            <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
            <span>{message}</span>
          </div>
        )}

        {loading ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No events found.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
            {events.map((ev) => {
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
                      <div>Fee: {ev.fee ? `₹${ev.fee}` : 'Free'}</div>
                      <div className='capitalize'>Type: {ev.participationType || 'individual'}</div>
                    </div>
                  </div>

                  <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                    <Link
                      to={`/coordinator/events/${ev._id}/edit`}
                      className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                    >
                      Edit
                    </Link>
                    <Link
                      to={`/coordinator/events/${ev._id}/registrations`}
                      className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                    >
                      Registrations
                    </Link>
                    <button
                      type='button'
                      onClick={() => handleToggleStatus(ev)}
                      className='inline-flex items-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark transition-colors'
                    >
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
