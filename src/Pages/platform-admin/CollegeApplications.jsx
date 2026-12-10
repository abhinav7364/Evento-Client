import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';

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
    <div>
      <NavBar />
      <h1>Pending College Applications</h1>
      <p>
        <Link to='/platform-admin/dashboard'>Back to Dashboard</Link>
      </p>

      {loading && <p>Loading applications...</p>}
      {error && <p>{error}</p>}
      {actionMessage && <p>{actionMessage}</p>}

      {!loading && applications.length === 0 ? (
        <p>No pending applications.</p>
      ) : (
        <ul>
          {applications.map((app) => (
            <li key={app._id}>
              <h3>{app.collegeName}</h3>
              <p>Official Email: {app.officialEmail}</p>
              <p>Contact Person: {app.contactPerson}</p>
              <p>Address: {app.address}</p>
              <p>Status: {app.status}</p>
              <div>
                <Link to={`/platform-admin/applications/${app._id}`}>View Details</Link>{' '}
                <button type='button' onClick={() => handleReview(app._id, 'approve')}>
                  Approve
                </button>{' '}
                <button type='button' onClick={() => handleReview(app._id, 'reject')}>
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
