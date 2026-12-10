import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { PLATFORM_ADMIN_NAV_ITEMS } from './platformAdminNav';
import { apiRequest } from '../../services/api';
import './AdminPages.css';

export default function CollegeApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/college-applications');
      setApplications(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleReview = async (id, action) => {
    setError('');
    setActionMessage('');
    try {
      const res = await apiRequest(`/admin/college-applications/${id}/${action}`, {
        method: 'PUT',
      });
      setActionMessage(res.message || `Application ${action}d`);
      setApplications((prev) => prev.filter((app) => app._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='Platform Admin' roleLabel='Platform Admin' navItems={PLATFORM_ADMIN_NAV_ITEMS}>
        <div className='admin-header'>
          <div>
            <h1>Pending College Applications</h1>
            <p>Approve or reject college onboarding requests.</p>
          </div>
          <div className='admin-nav-links'>
            <Link to='/platform-admin/dashboard' className='admin-link-btn'>
              Dashboard
            </Link>
            <Link to='/platform-admin/colleges' className='admin-link-btn'>
              Verified Colleges
            </Link>
          </div>
        </div>

        {loading && <p className='admin-alert'>Loading applications...</p>}
        {error && <p className='admin-alert error'>{error}</p>}
        {actionMessage && <p className='admin-alert success'>{actionMessage}</p>}

        {!loading && applications.length === 0 ? (
          <p className='admin-alert'>No pending applications.</p>
        ) : (
          <div className='admin-grid'>
            {applications.map((app) => (
              <article key={app._id} className='admin-card'>
                <div>
                  <span className='admin-badge'>{app.status}</span>
                  <h3>{app.collegeName}</h3>
                  <div className='admin-meta'>
                    <span>Email: {app.officialEmail}</span>
                    <span>Contact: {app.contactPerson}</span>
                    <span>Address: {app.address}</span>
                  </div>
                </div>
                <div className='admin-actions'>
                  <Link to={`/platform-admin/applications/${app._id}`} className='admin-link-btn'>
                    Details
                  </Link>
                  <button
                    type='button'
                    className='btn-approve'
                    onClick={() => handleReview(app._id, 'approve')}
                  >
                    Approve
                  </button>
                  <button
                    type='button'
                    className='btn-reject'
                    onClick={() => handleReview(app._id, 'reject')}
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
    </DashboardLayout>
  );
}
