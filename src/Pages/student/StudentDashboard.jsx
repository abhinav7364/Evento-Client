import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ClipboardList, Clock, Compass } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function StudentDashboard() {
  const [user, setUser] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [meRes, regsRes] = await Promise.all([
          apiRequest('/auth/me'),
          apiRequest('/registrations/my'),
        ]);
        setUser(meRes.data || null);
        setRegistrations(regsRes.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const confirmedCount = registrations.filter((r) => r.status === 'confirmed').length;
  const pendingCount = registrations.filter((r) => r.status === 'pending').length;

  return (
    <DashboardLayout title='Student' roleLabel='Student' navItems={STUDENT_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>{user ? `Welcome, ${user.name || user.username}` : 'Student Dashboard'}</h1>
          <p>Overview of your event registrations and upcoming participation.</p>
        </div>
        <div className='admin-nav-links'>
          <Link to='/explore' className='admin-link-btn primary'>
            <Compass size={16} /> Explore Events
          </Link>
          <Link to='/student/registrations' className='admin-link-btn'>
            My Registrations
          </Link>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}

      <div className='stats-grid'>
        <div className='stat-card'>
          <div className='stat-label'>
            <ClipboardList size={16} />
            Total Registrations
          </div>
          <div className='stat-value'>{loading ? '...' : registrations.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <CalendarCheck size={16} />
            Confirmed
          </div>
          <div className='stat-value'>{loading ? '...' : confirmedCount}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Clock size={16} />
            Pending Hold
          </div>
          <div className='stat-value'>{loading ? '...' : pendingCount}</div>
        </div>
      </div>

      <section>
        <div className='admin-header'>
          <h2>Recent Registrations</h2>
          <Link to='/student/registrations' className='admin-link-btn'>
            View All
          </Link>
        </div>

        {loading ? (
          <p className='admin-alert'>Loading registrations...</p>
        ) : registrations.length === 0 ? (
          <p className='admin-alert'>You have not registered for any events yet.</p>
        ) : (
          <div className='admin-grid'>
            {registrations.slice(0, 3).map((reg) => (
              <article key={reg._id} className='admin-card'>
                <div>
                  <span className='admin-badge'>{reg.status}</span>
                  <h3>{reg.event?.title || 'Event'}</h3>
                  <div className='admin-meta'>
                    <span>Type: {reg.registrationType}</span>
                    {reg.registrationCode && <span>Code: {reg.registrationCode}</span>}
                    {reg.event?.date && (
                      <span>Date: {new Date(reg.event.date).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <div className='admin-actions'>
                  {reg.event?._id && (
                    <Link to={`/events/${reg.event._id}`} className='admin-link-btn'>
                      View Event
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
