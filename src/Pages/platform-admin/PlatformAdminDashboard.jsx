import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ClipboardList } from 'lucide-react';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';
import './AdminPages.css';

export default function PlatformAdminDashboard() {
  const [stats, setStats] = useState({ pendingApplications: 0, verifiedColleges: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [appsRes, colsRes] = await Promise.all([
          apiRequest('/admin/college-applications'),
          apiRequest('/colleges'),
        ]);
        setStats({
          pendingApplications: (appsRes.data || []).length,
          verifiedColleges: (colsRes.data || []).length,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div className='admin-page'>
      <NavBar />
      <main className='admin-container'>
        <div className='admin-header'>
          <div>
            <h1>Platform Admin Dashboard</h1>
            <p>Review college onboarding applications and manage verified colleges.</p>
          </div>
          <div className='admin-nav-links'>
            <Link to='/platform-admin/applications' className='admin-link-btn primary'>
              Review Applications
            </Link>
            <Link to='/platform-admin/colleges' className='admin-link-btn'>
              Verified Colleges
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
            <div className='stat-value'>{loading ? '...' : stats.pendingApplications}</div>
          </div>

          <div className='stat-card'>
            <div className='stat-label'>
              <Building2 size={16} />
              Verified Colleges
            </div>
            <div className='stat-value'>{loading ? '...' : stats.verifiedColleges}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
