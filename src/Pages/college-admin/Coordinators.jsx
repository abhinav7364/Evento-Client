import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function Coordinators() {
  const [coordinators, setCoordinators] = useState([]);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadCoordinators = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/coordinators');
      setCoordinators(res.data || res.coordinators || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoordinators();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setCreating(true);
    try {
      const res = await apiRequest('/auth/coordinators', {
        method: 'POST',
        body: JSON.stringify({ name, password }),
      });
      const createdUsername = res.data?.username || res.coordinator?.username;
      setMessage(
        createdUsername
          ? `Coordinator created! Username: ${createdUsername}`
          : res.message || 'Coordinator created'
      );
      setName('');
      setPassword('');
      await loadCoordinators();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (coord) => {
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/auth/coordinators/${coord._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !coord.isActive }),
      });
      setMessage(res.message || 'Coordinator updated');
      await loadCoordinators();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>Coordinators</h1>
          <p>Create and manage coordinator accounts for your college.</p>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      <form className='admin-card' onSubmit={handleCreate} style={{ maxWidth: 480, marginBottom: 24 }}>
        <h3>Create Coordinator Account</h3>
        <label>
          <div>Coordinator Name</div>
          <input
            type='text'
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
          />
        </label>
        <label>
          <div>Password (min 6 chars)</div>
          <input
            type='password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
          />
        </label>
        <div className='admin-actions'>
          <button type='submit' className='btn-approve' disabled={creating}>
            {creating ? 'Creating...' : 'Create Coordinator'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className='admin-alert'>Loading coordinators...</p>
      ) : coordinators.length === 0 ? (
        <p className='admin-alert'>No coordinators yet.</p>
      ) : (
        <div className='admin-grid'>
          {coordinators.map((coord) => (
            <article key={coord._id} className='admin-card'>
              <div>
                <span className='admin-badge'>{coord.isActive ? 'active' : 'inactive'}</span>
                <h3>{coord.name}</h3>
                <div className='admin-meta'>
                  <span>Username: {coord.username}</span>
                </div>
              </div>
              <div className='admin-actions'>
                <button
                  type='button'
                  className={coord.isActive ? 'btn-reject' : 'btn-approve'}
                  onClick={() => handleToggleActive(coord)}
                >
                  {coord.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
