import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { COLLEGE_ADMIN_NAV_ITEMS } from '../college-admin/collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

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
      const res = await apiRequest(`/check-in/${encodeURIComponent(registration.registrationCode)}`, {
        method: 'POST',
      });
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
      <div className='admin-header'>
        <div>
          <h1>Registration Details</h1>
          <p>Inspect participant information and check-in status.</p>
        </div>
        {registration?.event?._id && (
          <Link to={`/coordinator/events/${registration.event._id}/registrations`} className='admin-link-btn'>
            Back to Registrations
          </Link>
        )}
      </div>

      {loading && <p className='admin-alert'>Loading registration...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {registration && (
        <div className='admin-card' style={{ maxWidth: 560 }}>
          <div>
            <span className='admin-badge'>{registration.status}</span>
            <h3>{registration.event?.title || 'Event'}</h3>
            <div className='admin-meta'>
              <span>Type: {registration.registrationType}</span>
              <span>Seat Count: {registration.seatCount || 1}</span>
              {registration.registrationCode && <span>Code: {registration.registrationCode}</span>}
              <span>Checked In: {registration.checkedIn ? 'Yes' : 'No'}</span>
              {registration.team?.name && <span>Team: {registration.team.name}</span>}
              <span>
                Participants:{' '}
                {(registration.participants || [])
                  .map((p) => p.username || p.email || p._id)
                  .join(', ') || 'None'}
              </span>
            </div>
          </div>

          {registration.status === 'confirmed' && !registration.checkedIn && registration.registrationCode && (
            <div className='admin-actions'>
              <button type='button' className='btn-approve' onClick={handleCheckIn}>
                Check In Participant
              </button>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
