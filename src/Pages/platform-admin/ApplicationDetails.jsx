import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';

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
    <div>
      <NavBar />
      <h1>Application Details</h1>
      <p>
        <Link to='/platform-admin/applications'>Back to Applications</Link>
      </p>

      {loading && <p>Loading application...</p>}
      {error && <p>{error}</p>}
      {message && <p>{message}</p>}

      {application && (
        <div>
          <h2>{application.collegeName}</h2>
          <p>Official Email: {application.officialEmail}</p>
          <p>Contact Person: {application.contactPerson}</p>
          <p>Address: {application.address}</p>
          <p>Status: {application.status}</p>
          <div>
            <button type='button' onClick={() => handleReview('approve')}>
              Approve Application
            </button>{' '}
            <button type='button' onClick={() => handleReview('reject')}>
              Reject Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
