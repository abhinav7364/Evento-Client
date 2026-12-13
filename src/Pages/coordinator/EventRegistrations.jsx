import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, QrCode } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { COLLEGE_ADMIN_NAV_ITEMS } from '../college-admin/collegeAdminNav';
import { apiRequest } from '../../services/api';

const STATUS_BADGE_CLASSES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  expired: 'bg-red-50 text-red-700 border-red-200',
};

export default function EventRegistrations() {
  const { id } = useParams();
  const [registrations, setRegistrations] = useState([]);
  const [checkInCode, setCheckInCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRegistrations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/events/${id}/registrations`);
      setRegistrations(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, [id]);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!checkInCode.trim()) return;
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/check-in/${encodeURIComponent(checkInCode.trim())}`, {
        method: 'POST',
      });
      setMessage(res.message || 'Checked in successfully');
      setCheckInCode('');
      await loadRegistrations();
    } catch (err) {
      setError(err.message);
    }
  };

  const isCollegeAdmin = localStorage.getItem('role') === 'collegeAdmin';
  const navItems = isCollegeAdmin ? COLLEGE_ADMIN_NAV_ITEMS : COORDINATOR_NAV_ITEMS;
  const roleLabel = isCollegeAdmin ? 'College Admin' : 'Coordinator';

  return (
    <DashboardLayout title={roleLabel} roleLabel={roleLabel} navItems={navItems}>
      <div className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              Event Registrations
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              View registered participants and check in attendees by code.
            </p>
          </div>
          <Link
            to={isCollegeAdmin ? '/college-admin/events' : '/coordinator/events'}
            className='inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
          >
            <ArrowLeft size={16} />
            <span>Back to Events</span>
          </Link>
        </div>

        {/* Quick Check-In Card */}
        <form
          onSubmit={handleCheckIn}
          className='max-w-lg rounded-xl border border-border bg-surface p-5 shadow-xs space-y-3'
        >
          <div className='flex items-center gap-2 text-base font-bold text-text'>
            <QrCode size={18} className='text-primary' />
            <span>Quick Check-In</span>
          </div>
          <div className='flex flex-col sm:flex-row gap-2.5'>
            <input
              type='text'
              placeholder='Enter registration code'
              value={checkInCode}
              onChange={(e) => setCheckInCode(e.target.value)}
              className='flex-1 min-w-0 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
            />
            <button
              type='submit'
              className='inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors whitespace-nowrap'
            >
              Check In
            </button>
          </div>
        </form>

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
            No registrations for this event yet.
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
                      {reg.team?.name ||
                        reg.student?.name ||
                        reg.student?.username ||
                        'Participant'}
                    </h3>
                    <div className='space-y-1 text-sm text-text-muted'>
                      <div className='capitalize'>Type: {reg.registrationType}</div>
                      <div>Seats: {reg.seatCount || 1}</div>
                      {reg.registrationCode && (
                        <div>
                          Code:{' '}
                          <span className='font-medium text-text'>{reg.registrationCode}</span>
                        </div>
                      )}
                      <div>Checked In: {reg.checkedIn ? 'Yes' : 'No'}</div>
                    </div>
                  </div>

                  <div className='pt-3 border-t border-border'>
                    <Link
                      to={`/coordinator/registrations/${reg._id}`}
                      className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                    >
                      Details
                    </Link>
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
