import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { COLLEGE_ADMIN_NAV_ITEMS } from '../college-admin/collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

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
      <div className='admin-header'>
        <div>
          <h1>Event Registrations</h1>
          <p>View registered participants and check in attendees by code.</p>
        </div>
        <Link to={isCollegeAdmin ? '/college-admin/events' : '/coordinator/events'} className='admin-link-btn'>
          Back to Events
        </Link>
      </div>

      <form onSubmit={handleCheckIn} className='admin-card' style={{ marginBottom: 20, maxWidth: 480 }}>
        <h3>Quick Check-In</h3>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            type='text'
            placeholder='Enter registration code'
            value={checkInCode}
            onChange={(e) => setCheckInCode(e.target.value)}
            style={{ flex: 1, padding: '8px 10px' }}
          />
          <button type='submit' className='btn-approve'>
            Check In
          </button>
        </div>
      </form>

      {loading && <p className='admin-alert'>Loading registrations...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {!loading && registrations.length === 0 ? (
        <p className='admin-alert'>No registrations for this event yet.</p>
      ) : (
        <div className='admin-grid'>
          {registrations.map((reg) => (
            <article key={reg._id} className='admin-card'>
              <div>
                <span className='admin-badge'>{reg.status}</span>
                <h3>{reg.team?.name || reg.student?.name || reg.student?.username || 'Participant'}</h3>
                <div className='admin-meta'>
                  <span>Type: {reg.registrationType}</span>
                  <span>Seats: {reg.seatCount || 1}</span>
                  {reg.registrationCode && <span>Code: {reg.registrationCode}</span>}
                  <span>Checked In: {reg.checkedIn ? 'Yes' : 'No'}</span>
                </div>
              </div>
              <div className='admin-actions'>
                <Link to={`/coordinator/registrations/${reg._id}`} className='admin-link-btn'>
                  Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
