import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { PLATFORM_ADMIN_NAV_ITEMS } from './platformAdminNav';
import { apiRequest } from '../../services/api';
import './AdminPages.css';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadApplication = async () => {
      try {
        const res = await apiRequest('/admin/college-applications');
        const found = (res.data || []).find((item) => item._id === id) || null;
        setApplication(found);
        if (!found) {
          setError('Pending application not found');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadApplication();
  }, [id]);

  const handleReview = async (action) => {
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/admin/college-applications/${id}/${action}`, {
        method: 'PUT',
      });
      setMessage(res.message || `Application ${action}d`);
      setTimeout(() => navigate('/platform-admin/applications'), 1000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='Platform Admin' roleLabel='Platform Admin' navItems={PLATFORM_ADMIN_NAV_ITEMS}>
        <div className='admin-header'>
          <div>
            <h1>Application Details</h1>
            <p>Review full college onboarding details before approving.</p>
          </div>
          <Link to='/platform-admin/applications' className='admin-link-btn'>
            Back to Applications
          </Link>
        </div>

        {loading && <p className='admin-alert'>Loading application...</p>}
        {error && <p className='admin-alert error'>{error}</p>}
        {message && <p className='admin-alert success'>{message}</p>}

        {application && (
          <div className='admin-card'>
            <div>
              <span className='admin-badge'>{application.status}</span>
              <h3>{application.collegeName}</h3>
              <div className='admin-meta'>
                <span>Official Email: {application.officialEmail}</span>
                <span>Contact Person: {application.contactPerson}</span>
                <span>Address: {application.address}</span>
              </div>
            </div>
            <div className='admin-actions'>
              <button
                type='button'
                className='btn-approve'
                onClick={() => handleReview('approve')}
              >
                Approve Application
              </button>
              <button
                type='button'
                className='btn-reject'
                onClick={() => handleReview('reject')}
              >
                Reject Application
              </button>
            </div>
          </div>
        )}
    </DashboardLayout>
  );
}
