import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Compass } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';

const STATUS_BADGE_CLASSES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  expired: 'bg-red-50 text-red-700 border-red-200',
};

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRegistrations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/registrations/my');
      setRegistrations(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, []);

  const handleConfirm = async (id) => {
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/registrations/${id}/confirm`, { method: 'POST' });
      setMessage(res.message || 'Registration confirmed');
      await loadRegistrations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/registrations/${id}/cancel`, { method: 'PATCH' });
      setMessage(res.message || 'Registration cancelled');
      await loadRegistrations();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='Student' roleLabel='Student' navItems={STUDENT_NAV_ITEMS}>
      <div className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              My Registrations
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              Track your individual and team event registrations.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-2 self-start sm:self-auto rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs'
          >
            <Compass size={16} />
            <span>Explore Events</span>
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
            Loading registrations...
          </div>
        ) : registrations.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No registrations found.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
            {registrations.map((reg) => {
              const badgeClass =
                STATUS_BADGE_CLASSES[reg.status] ||
                'bg-primary-bg text-primary border-border';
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
                      <div className='capitalize'>Participation: {reg.registrationType}</div>
                      <div>Seats: {reg.seatCount || 1}</div>
                      {reg.registrationCode && (
                        <div>
                          Check-In Code:{' '}
                          <span className='font-medium text-text'>{reg.registrationCode}</span>
                        </div>
                      )}
                      {reg.checkedIn && <div>Checked In: Yes</div>}
                      {reg.event?.venue && <div>Venue: {reg.event.venue}</div>}
                      {reg.event?.date && (
                        <div>Date: {new Date(reg.event.date).toLocaleDateString()}</div>
                      )}
                      {reg.team?.name && <div>Team: {reg.team.name}</div>}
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
                        className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                      >
                        Event Details
                      </Link>
                    )}
                    {reg.team?._id && (
                      <Link
                        to={`/student/teams/${reg.team._id}`}
                        className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                      >
                        Manage Team
                      </Link>
                    )}
                    {reg.status === 'pending' && (
                      <button
                        type='button'
                        onClick={() => handleConfirm(reg._id)}
                        className='inline-flex items-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark transition-colors'
                      >
                        Confirm
                      </button>
                    )}
                    {(reg.status === 'pending' || reg.status === 'confirmed') && (
                      <button
                        type='button'
                        onClick={() => handleCancel(reg._id)}
                        className='inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors'
                      >
                        Cancel
                      </button>
                    )}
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
