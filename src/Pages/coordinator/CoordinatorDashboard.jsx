import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function CoordinatorDashboard() {
  const [events, setEvents] = useState([]);
  const [fests, setFests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [eventsRes, festsRes] = await Promise.all([
          apiRequest('/events/coordinator/events'),
          apiRequest('/fests/manage'),
        ]);
        setEvents(eventsRes.events || []);
        setFests(festsRes.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const publishedCount = events.filter((ev) => ev.status === 'published').length;
  const draftCount = events.filter((ev) => ev.status !== 'published').length;

  return (
    <DashboardLayout title='Coordinator' roleLabel='Coordinator' navItems={COORDINATOR_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>Coordinator Dashboard</h1>
          <p>Manage assigned fests, events, registrations, and check-ins.</p>
        </div>
        <div className='admin-nav-links'>
          <Link to='/coordinator/events/create' className='admin-link-btn primary'>
            Create Event
          </Link>
          <Link to='/coordinator/events' className='admin-link-btn'>
            My Events
          </Link>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}

      <div className='stats-grid'>
        <div className='stat-card'>
          <div className='stat-label'>
            <Sparkles size={16} />
            Assigned Fests
          </div>
          <div className='stat-value'>{loading ? '...' : fests.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Calendar size={16} />
            Manageable Events
          </div>
          <div className='stat-value'>{loading ? '...' : events.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <CheckCircle2 size={16} />
            Published Events
          </div>
          <div className='stat-value'>{loading ? '...' : publishedCount}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <FileText size={16} />
            Draft Events
          </div>
          <div className='stat-value'>{loading ? '...' : draftCount}</div>
        </div>
      </div>

      <section>
        <div className='admin-header'>
          <h2>My Assigned Events</h2>
          <Link to='/coordinator/events' className='admin-link-btn'>
            View All
          </Link>
        </div>

        {loading ? (
          <p className='admin-alert'>Loading events...</p>
        ) : events.length === 0 ? (
          <p className='admin-alert'>No events assigned yet.</p>
        ) : (
          <div className='admin-grid'>
            {events.slice(0, 3).map((ev) => (
              <article key={ev._id} className='admin-card'>
                <div>
                  <span className='admin-badge'>{ev.status || 'draft'}</span>
                  <h3>{ev.title}</h3>
                  <div className='admin-meta'>
                    <span>Venue: {ev.venue}</span>
                    {ev.date && <span>Date: {new Date(ev.date).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className='admin-actions'>
                  <Link to={`/coordinator/events/${ev._id}/edit`} className='admin-link-btn'>
                    Edit
                  </Link>
                  <Link
                    to={`/coordinator/events/${ev._id}/registrations`}
                    className='admin-link-btn'
                  >
                    Registrations
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
