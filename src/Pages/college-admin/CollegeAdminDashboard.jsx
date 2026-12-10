import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, Sparkles, Users } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function CollegeAdminDashboard() {
  const [college, setCollege] = useState(null);
  const [fests, setFests] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [meRes, festsRes, coordsRes, eventsRes] = await Promise.all([
          apiRequest('/auth/me'),
          apiRequest('/fests/manage'),
          apiRequest('/auth/coordinators'),
          apiRequest('/events/college'),
        ]);
        setCollege(meRes.data?.college || null);
        setFests(festsRes.data || []);
        setCoordinators(coordsRes.data || coordsRes.coordinators || []);
        setEvents(eventsRes.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>{college?.name ? `${college.name} Dashboard` : 'College Admin Dashboard'}</h1>
          <p>Manage your college profile, fests, coordinators, assignments, and events.</p>
        </div>
        <div className='admin-nav-links'>
          <Link to='/college-admin/fests' className='admin-link-btn primary'>
            Manage Fests
          </Link>
          <Link to='/college-admin/coordinators' className='admin-link-btn'>
            Coordinators
          </Link>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}

      <div className='stats-grid'>
        <div className='stat-card'>
          <div className='stat-label'>
            <Building2 size={16} />
            College ID
          </div>
          <div className='stat-value'>{loading ? '...' : college?.collegeId || '-'}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Sparkles size={16} />
            Fests
          </div>
          <div className='stat-value'>{loading ? '...' : fests.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Users size={16} />
            Coordinators
          </div>
          <div className='stat-value'>{loading ? '...' : coordinators.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Calendar size={16} />
            College Events
          </div>
          <div className='stat-value'>{loading ? '...' : events.length}</div>
        </div>
      </div>

      <section>
        <div className='admin-header'>
          <h2>Recent Fests</h2>
          <Link to='/college-admin/fests' className='admin-link-btn'>
            View All Fests
          </Link>
        </div>

        {loading ? (
          <p className='admin-alert'>Loading fests...</p>
        ) : fests.length === 0 ? (
          <p className='admin-alert'>No fests created yet.</p>
        ) : (
          <div className='admin-grid'>
            {fests.slice(0, 3).map((fest) => (
              <article key={fest._id} className='admin-card'>
                <div>
                  <span className='admin-badge'>{fest.status || 'draft'}</span>
                  <h3>{fest.title}</h3>
                  <div className='admin-meta'>
                    {fest.venue && <span>Venue: {fest.venue}</span>}
                    {fest.startDate && (
                      <span>Start: {new Date(fest.startDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                <div className='admin-actions'>
                  <Link to='/college-admin/assignments' className='admin-link-btn'>
                    Assign Coordinators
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
