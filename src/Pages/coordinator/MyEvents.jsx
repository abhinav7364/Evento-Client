import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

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
      <div className='admin-header'>
        <div>
          <h1>My Events</h1>
          <p>Events you are authorized to manage.</p>
        </div>
        <Link to='/coordinator/events/create' className='admin-link-btn primary'>
          Create Event
        </Link>
      </div>

      {loading && <p className='admin-alert'>Loading events...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {!loading && events.length === 0 ? (
        <p className='admin-alert'>No events found.</p>
      ) : (
        <div className='admin-grid'>
          {events.map((ev) => (
            <article key={ev._id} className='admin-card'>
              <div>
                <span className='admin-badge'>{ev.status || 'draft'}</span>
                <h3>{ev.title}</h3>
                <div className='admin-meta'>
                  <span>Venue: {ev.venue}</span>
                  {ev.date && <span>Date: {new Date(ev.date).toLocaleDateString()}</span>}
                  <span>Fee: {ev.fee ? `₹${ev.fee}` : 'Free'}</span>
                  <span>Type: {ev.participationType || 'individual'}</span>
                </div>
              </div>
              <div className='admin-actions'>
                <Link to={`/coordinator/events/${ev._id}/edit`} className='admin-link-btn'>
                  Edit
                </Link>
                <Link to={`/coordinator/events/${ev._id}/registrations`} className='admin-link-btn'>
                  Registrations
                </Link>
                <button
                  type='button'
                  className='btn-approve'
                  onClick={() => handleToggleStatus(ev)}
                >
                  {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
