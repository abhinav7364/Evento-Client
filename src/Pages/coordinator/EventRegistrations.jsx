import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  RotateCcw,
  Search,
} from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [checkInCode, setCheckInCode] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);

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

  const handlePreviewByCode = async (rawCode) => {
    const trimmed = String(rawCode || '').trim();
    if (!trimmed) return;
    setError('');
    setMessage('');
    setPreviewLoading(true);
    setPreviewData(null);
    try {
      const res = await apiRequest(`/check-in/${encodeURIComponent(trimmed)}`);
      setPreviewData(res.data || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    handlePreviewByCode(checkInCode);
  };

  const handleConfirmCheckIn = async () => {
    const code = previewData?.registrationCode || checkInCode.trim();
    if (!code) return;
    setError('');
    setMessage('');
    setCheckingIn(true);
    try {
      const res = await apiRequest(`/check-in/${encodeURIComponent(code)}`, {
        method: 'POST',
      });
      setMessage(res.message || 'Checked in successfully');
      setPreviewData(null);
      setCheckInCode('');
      await loadRegistrations();
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingIn(false);
    }
  };

  const filteredRegistrations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return registrations.filter((reg) => {
      if (statusFilter !== 'all' && reg.status !== statusFilter) {
        return false;
      }

      if (!query) return true;

      const searchableValues = [
        reg.registrationCode,
        reg.team?.name,
        reg.registeredBy?.name,
        reg.registeredBy?.username,
        reg.registeredBy?.email,
        ...(reg.participants || []).flatMap((p) => [p.name, p.username, p.email]),
      ];

      return searchableValues.some(
        (val) => typeof val === 'string' && val.toLowerCase().includes(query)
      );
    });
  }, [registrations, searchQuery, statusFilter]);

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
              Search participants, preview registration details, and check in attendees by code.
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

        {/* Check-In Lookup & Preview Card */}
        <div className='max-w-2xl rounded-xl border border-border bg-surface p-5 shadow-xs space-y-4'>
          <form onSubmit={handleLookupSubmit} className='space-y-3'>
            <div className='flex items-center gap-2 text-base font-bold text-text'>
              <QrCode size={18} className='text-primary' />
              <span>Check-In Lookup &amp; Preview</span>
            </div>
            <div className='flex flex-col sm:flex-row gap-2.5'>
              <input
                type='text'
                placeholder='Enter registration code (e.g. EVT-...)'
                value={checkInCode}
                onChange={(e) => setCheckInCode(e.target.value)}
                className='flex-1 min-w-0 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
              />
              <button
                type='submit'
                disabled={previewLoading || !checkInCode.trim()}
                className='inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap'
              >
                {previewLoading ? 'Looking up...' : 'Preview Registration'}
              </button>
            </div>
          </form>

          {previewData && (
            <div className='rounded-xl border border-border bg-surface-muted p-4 space-y-3'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div className='flex flex-wrap items-center gap-2'>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      STATUS_BADGE_CLASSES[previewData.status] ||
                      'bg-primary-bg text-primary border-border'
                    }`}
                  >
                    {previewData.status}
                  </span>
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      previewData.checkedIn
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-surface text-text-muted border-border'
                    }`}
                  >
                    {previewData.checkedIn ? 'Already Checked In' : 'Not Checked In'}
                  </span>
                </div>
                {previewData.registrationCode && (
                  <span className='text-xs font-semibold text-text'>
                    Code: {previewData.registrationCode}
                  </span>
                )}
              </div>

              <div className='space-y-1 text-sm text-text-muted'>
                {previewData.event?.title && (
                  <div className='font-semibold text-text'>{previewData.event.title}</div>
                )}
                <div className='capitalize'>
                  Type: {previewData.registrationType} • Seats: {previewData.seatCount || 1}
                </div>
                {previewData.team?.name && <div>Team: {previewData.team.name}</div>}
                <div>
                  Participants:{' '}
                  {(previewData.participants || [])
                    .map((p) => p.name || p.username || p.email)
                    .join(', ') || 'None'}
                </div>
              </div>

              <div className='flex flex-wrap gap-2 pt-2 border-t border-border'>
                {previewData.status === 'confirmed' && !previewData.checkedIn && (
                  <button
                    type='button'
                    disabled={checkingIn}
                    onClick={handleConfirmCheckIn}
                    className='inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-60 transition-colors'
                  >
                    {checkingIn ? 'Checking in...' : 'Confirm Check-In'}
                  </button>
                )}
                <button
                  type='button'
                  onClick={() => setPreviewData(null)}
                  className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                >
                  Close Preview
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search & Status Filters */}
        <div className='rounded-xl border border-border bg-surface p-4 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3'>
          <div className='relative flex-1 min-w-0'>
            <Search
              size={16}
              className='absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search by participant name, email, team, or code...'
              className='w-full rounded-lg border border-border-strong bg-surface pl-9 pr-3.5 py-2 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
            />
          </div>

          <select
            aria-label='Filter by status'
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className='rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-text focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
          >
            <option value='all'>All Statuses</option>
            <option value='confirmed'>Confirmed</option>
            <option value='pending'>Pending</option>
            <option value='cancelled'>Cancelled</option>
          </select>

          {(searchQuery || statusFilter !== 'all') && (
            <button
              type='button'
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className='inline-flex items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          )}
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
        ) : filteredRegistrations.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            {registrations.length === 0
              ? 'No registrations for this event yet.'
              : 'No registrations match your search or status filter.'}
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
            {filteredRegistrations.map((reg) => {
              const badgeClass =
                STATUS_BADGE_CLASSES[reg.status] ||
                'bg-primary-bg text-primary border-border';
              const displayName =
                reg.team?.name ||
                reg.registeredBy?.name ||
                reg.registeredBy?.username ||
                reg.participants?.[0]?.username ||
                'Participant';
              const displayEmail =
                reg.registeredBy?.email || reg.participants?.[0]?.email || '';

              return (
                <article
                  key={reg._id}
                  className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-border-strong transition-colors'
                >
                  <div className='space-y-2.5'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
                      >
                        {reg.status}
                      </span>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          reg.checkedIn
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-surface-muted text-text-muted border-border'
                        }`}
                      >
                        {reg.checkedIn ? 'Checked In' : 'Not Checked In'}
                      </span>
                    </div>

                    <h3 className='text-base font-bold text-text'>{displayName}</h3>

                    <div className='space-y-1 text-sm text-text-muted'>
                      {displayEmail && <div>{displayEmail}</div>}
                      <div className='capitalize'>Type: {reg.registrationType}</div>
                      <div>Seats: {reg.seatCount || 1}</div>
                      {reg.registrationCode && (
                        <div>
                          Code:{' '}
                          <span className='font-medium text-text'>{reg.registrationCode}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                    <Link
                      to={`/coordinator/registrations/${reg._id}`}
                      className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                    >
                      Details
                    </Link>
                    {reg.registrationCode && (
                      <button
                        type='button'
                        onClick={() => {
                          setCheckInCode(reg.registrationCode);
                          handlePreviewByCode(reg.registrationCode);
                        }}
                        className='inline-flex items-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark transition-colors'
                      >
                        Preview Check-In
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
