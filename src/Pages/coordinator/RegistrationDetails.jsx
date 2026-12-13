import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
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

export default function RegistrationDetails() {
  const { id } = useParams();
  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRegistration = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/registrations/${id}`);
      setRegistration(res.data || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistration();
  }, [id]);

  const handleCheckIn = async () => {
    if (!registration?.registrationCode) return;
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(
        `/check-in/${encodeURIComponent(registration.registrationCode)}`,
        {
          method: 'POST',
        }
      );
      setMessage(res.message || 'Checked in successfully');
      await loadRegistration();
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
              Registration Details
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              Inspect participant information and check-in status.
            </p>
          </div>
          {registration?.event?._id && (
            <Link
              to={`/coordinator/events/${registration.event._id}/registrations`}
              className='inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
            >
              <ArrowLeft size={16} />
              <span>Back to Registrations</span>
            </Link>
          )}
        </div>

        {error && (
          <div
            role='alert'
            className='max-w-xl flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
          >
            <AlertCircle size={17} className='shrink-0 mt-0.5' />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div
            role='status'
            className='max-w-xl flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
          >
            <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
            <span>{message}</span>
          </div>
        )}

        {loading && (
          <div className='max-w-xl rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            Loading registration...
          </div>
        )}

        {!loading && !registration && !error && (
          <div className='max-w-xl rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            Registration not found.
          </div>
        )}

        {registration && (
          <div className='max-w-xl rounded-xl border border-border bg-surface p-6 shadow-xs space-y-5'>
            <div className='space-y-2.5'>
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                  STATUS_BADGE_CLASSES[registration.status] ||
                  'bg-primary-bg text-primary border-border'
                }`}
              >
                {registration.status}
              </span>
              <h2 className='text-xl font-bold text-text'>
                {registration.event?.title || 'Event'}
              </h2>
            </div>

            <div className='space-y-1.5 text-sm text-text-muted'>
              <div className='capitalize'>Type: {registration.registrationType}</div>
              <div>Seat Count: {registration.seatCount || 1}</div>
              {registration.registrationCode && (
                <div>
                  Code:{' '}
                  <span className='font-medium text-text'>{registration.registrationCode}</span>
                </div>
              )}
              <div>Checked In: {registration.checkedIn ? 'Yes' : 'No'}</div>
              {registration.team?.name && <div>Team: {registration.team.name}</div>}
              <div>
                Participants:{' '}
                {(registration.participants || [])
                  .map((p) => p.username || p.email || p._id)
                  .join(', ') || 'None'}
              </div>
            </div>

            {registration.status === 'confirmed' &&
              !registration.checkedIn &&
              registration.registrationCode && (
                <div className='pt-4 border-t border-border'>
                  <button
                    type='button'
                    onClick={handleCheckIn}
                    className='inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs'
                  >
                    Check In Participant
                  </button>
                </div>
              )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
