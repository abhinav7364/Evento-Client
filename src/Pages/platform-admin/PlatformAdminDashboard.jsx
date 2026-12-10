import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, ClipboardList, Home, LayoutDashboard, Sparkles } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { apiRequest } from '../../services/api';
import './AdminPages.css';

const NAV_ITEMS = [
  { to: '/platform-admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
  { to: '/platform-admin/applications', label: 'Applications', icon: <ClipboardList size={17} /> },
  { to: '/platform-admin/colleges', label: 'Verified Colleges', icon: <Building2 size={17} /> },
  { to: '/', label: 'Public Site', icon: <Home size={17} /> },
];

export default function PlatformAdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [festsCount, setFestsCount] = useState(0);
  const [eventsCount, setEventsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appsRes, colsRes, festsRes, eventsRes] = await Promise.all([
          apiRequest('/admin/college-applications'),
          apiRequest('/colleges'),
          apiRequest('/fests'),
          apiRequest('/events'),
        ]);

        setApplications(appsRes.data || []);
        setColleges(colsRes.data || []);
        setFestsCount((festsRes.data || []).length);
        setEventsCount((eventsRes.events || []).length);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout title='Platform Admin' roleLabel='Platform Admin' navItems={NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>Platform Admin Dashboard</h1>
          <p>Overview of college onboarding applications, verified colleges, fests, and events.</p>
        </div>
        <div className='admin-nav-links'>
          <Link to='/platform-admin/applications' className='admin-link-btn primary'>
            Review Applications
          </Link>
          <Link to='/platform-admin/colleges' className='admin-link-btn'>
            All Colleges
          </Link>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}

      <div className='stats-grid'>
        <div className='stat-card'>
          <div className='stat-label'>
            <ClipboardList size={16} />
            Pending Applications
          </div>
          <div className='stat-value'>{loading ? '...' : applications.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Building2 size={16} />
            Verified Colleges
          </div>
          <div className='stat-value'>{loading ? '...' : colleges.length}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Sparkles size={16} />
            Published Fests
          </div>
          <div className='stat-value'>{loading ? '...' : festsCount}</div>
        </div>

        <div className='stat-card'>
          <div className='stat-label'>
            <Calendar size={16} />
            Published Events
          </div>
          <div className='stat-value'>{loading ? '...' : eventsCount}</div>
        </div>
      </div>

      <section>
        <div className='admin-header'>
          <h2>Recent Pending Applications</h2>
          <Link to='/platform-admin/applications' className='admin-link-btn'>
            View All
          </Link>
        </div>

        {loading ? (
          <p className='admin-alert'>Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className='admin-alert'>No pending college applications.</p>
        ) : (
          <div className='admin-grid'>
            {applications.slice(0, 3).map((app) => (
              <article key={app._id} className='admin-card'>
                <div>
                  <span className='admin-badge'>{app.status}</span>
                  <h3>{app.collegeName}</h3>
                  <div className='admin-meta'>
                    <span>Email: {app.officialEmail}</span>
                    <span>Contact: {app.contactPerson}</span>
                  </div>
                </div>
                <div className='admin-actions'>
                  <Link to={`/platform-admin/applications/${app._id}`} className='admin-link-btn'>
                    Review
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
