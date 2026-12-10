import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function CollegeEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await apiRequest('/events/college');
        setEvents(res.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>College Events</h1>
          <p>All events hosted by your college across fests and standalone events.</p>
        </div>
        <Link to='/college-admin/assignments' className='admin-link-btn'>
          Manage Assignments
        </Link>
      </div>

      {loading && <p className='admin-alert'>Loading events...</p>}
      {error && <p className='admin-alert error'>{error}</p>}

      {!loading && events.length === 0 ? (
        <p className='admin-alert'>No events created yet.</p>
      ) : (
        <div className='admin-grid'>
          {events.map((ev) => (
            <article key={ev._id} className='admin-card'>
              <div>
                <span className='admin-badge'>{ev.status || 'draft'}</span>
                <h3>{ev.title}</h3>
                <div className='admin-meta'>
                  {ev.fest?.title && <span>Fest: {ev.fest.title}</span>}
                  <span>Venue: {ev.venue}</span>
                  {ev.date && <span>Date: {new Date(ev.date).toLocaleDateString()}</span>}
                  <span>Fee: {ev.fee ? `₹${ev.fee}` : 'Free'}</span>
                </div>
              </div>
              <div className='admin-actions'>
                <Link to={`/coordinator/events/${ev._id}/registrations`} className='admin-link-btn'>
                  View Registrations
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
