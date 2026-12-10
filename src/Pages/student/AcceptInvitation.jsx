import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function AcceptInvitation() {
  const { token } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleAccept = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/invitations/${token}/accept`, {
        method: 'POST',
      });
      setMessage(res.message || 'Invitation accepted successfully');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='admin-page'>
      <NavBar />
      <main className='admin-container'>
        <div className='admin-card' style={{ maxWidth: 520, margin: '24px auto' }}>
          <div>
            <h1>Team Invitation</h1>
            <p>Accept this invitation to join the team for the event.</p>
          </div>

          {error && <p className='admin-alert error'>{error}</p>}
          {message && <p className='admin-alert success'>{message}</p>}

          <div className='admin-actions'>
            <button
              type='button'
              className='btn-approve'
              onClick={handleAccept}
              disabled={loading || Boolean(message)}
            >
              {loading ? 'Accepting...' : 'Accept Invitation'}
            </button>
            <Link to='/student/registrations' className='admin-link-btn'>
              My Registrations
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
