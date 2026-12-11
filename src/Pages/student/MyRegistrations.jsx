import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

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
      <div className='admin-header'>
        <div>
          <h1>My Registrations</h1>
          <p>Track your individual and team event registrations.</p>
        </div>
        <Link to='/explore' className='admin-link-btn primary'>
          Explore Events
        </Link>
      </div>

      {loading && <p className='admin-alert'>Loading registrations...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {!loading && registrations.length === 0 ? (
        <p className='admin-alert'>No registrations found.</p>
      ) : (
        <div className='admin-grid'>
          {registrations.map((reg) => (
            <article key={reg._id} className='admin-card'>
              <div>
                <span className='admin-badge'>{reg.status}</span>
                <h3>{reg.event?.title || 'Event'}</h3>
                <div className='admin-meta'>
                  <span>Participation: {reg.registrationType}</span>
                  <span>Seats: {reg.seatCount || 1}</span>
                  {reg.registrationCode && <span>Check-In Code: {reg.registrationCode}</span>}
                  {reg.checkedIn && <span>Checked In: Yes</span>}
                  {reg.event?.venue && <span>Venue: {reg.event.venue}</span>}
                  {reg.event?.date && (
                    <span>Date: {new Date(reg.event.date).toLocaleDateString()}</span>
                  )}
                  {reg.team?.name && <span>Team: {reg.team.name}</span>}
                </div>
              </div>

              <div className='admin-actions'>
                {reg.event?._id && (
                  <Link to={`/events/${reg.event._id}`} className='admin-link-btn'>
                    Event Details
                  </Link>
                )}
                {reg.team?._id && (
                  <Link to={`/student/teams/${reg.team._id}`} className='admin-link-btn'>
                    Manage Team
                  </Link>
                )}
                {reg.status === 'pending' && (
                  <button
                    type='button'
                    className='btn-approve'
                    onClick={() => handleConfirm(reg._id)}
                  >
                    Confirm
                  </button>
                )}
                {(reg.status === 'pending' || reg.status === 'confirmed') && (
                  <button
                    type='button'
                    className='btn-reject'
                    onClick={() => handleCancel(reg._id)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
