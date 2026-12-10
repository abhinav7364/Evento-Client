import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function MyProfile() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await apiRequest('/auth/me');
        const user = res.data || {};
        setName(user.name || '');
        setUsername(user.username || '');
        setEmail(user.email || '');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const res = await apiRequest('/auth/me', {
        method: 'PUT',
        body: JSON.stringify({ name, username }),
      });
      setMessage(res.message || 'Profile updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title='Student' roleLabel='Student' navItems={STUDENT_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>My Profile</h1>
          <p>View and update your student account details.</p>
        </div>
      </div>

      {loading && <p className='admin-alert'>Loading profile...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {!loading && (
        <form className='admin-card' onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
          <label>
            <div>Name</div>
            <input
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>

          <label>
            <div>Username</div>
            <input
              type='text'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>

          <label>
            <div>Email</div>
            <input
              type='email'
              value={email}
              disabled
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>

          <div className='admin-actions'>
            <button type='submit' className='btn-approve' disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
