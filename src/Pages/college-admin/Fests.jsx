import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function Fests() {
  const [fests, setFests] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    venue: '',
    startDate: '',
    endDate: '',
    description: '',
  });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadFests = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/fests/manage');
      setFests(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFests();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setCreating(true);
    try {
      const res = await apiRequest('/fests', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setMessage(res.message || 'Fest created');
      setFormData({ title: '', venue: '', startDate: '', endDate: '', description: '' });
      await loadFests();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (fest) => {
    setError('');
    setMessage('');
    const nextStatus = fest.status === 'published' ? 'draft' : 'published';
    try {
      const res = await apiRequest(`/fests/${fest._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setMessage(res.message || `Fest updated to ${nextStatus}`);
      await loadFests();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>Fests</h1>
          <p>Create and publish college fests.</p>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      <form className='admin-card' onSubmit={handleCreate} style={{ maxWidth: 560, marginBottom: 24 }}>
        <h3>Create New Fest</h3>
        <label>
          <div>Title</div>
          <input name='title' value={formData.title} onChange={handleChange} required style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>
        <label>
          <div>Venue</div>
          <input name='venue' value={formData.venue} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>
        <label>
          <div>Start Date</div>
          <input type='date' name='startDate' value={formData.startDate} onChange={handleChange} required style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>
        <label>
          <div>End Date</div>
          <input type='date' name='endDate' value={formData.endDate} onChange={handleChange} required style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>
        <label>
          <div>Description</div>
          <textarea name='description' rows={2} value={formData.description} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>
        <div className='admin-actions'>
          <button type='submit' className='btn-approve' disabled={creating}>
            {creating ? 'Creating...' : 'Create Fest'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className='admin-alert'>Loading fests...</p>
      ) : fests.length === 0 ? (
        <p className='admin-alert'>No fests created yet.</p>
      ) : (
        <div className='admin-grid'>
          {fests.map((fest) => (
            <article key={fest._id} className='admin-card'>
              <div>
                <span className='admin-badge'>{fest.status || 'draft'}</span>
                <h3>{fest.title}</h3>
                <div className='admin-meta'>
                  {fest.venue && <span>Venue: {fest.venue}</span>}
                  {fest.startDate && (
                    <span>Start: {new Date(fest.startDate).toLocaleDateString()}</span>
                  )}
                  {fest.endDate && (
                    <span>End: {new Date(fest.endDate).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className='admin-actions'>
                <button
                  type='button'
                  className='btn-approve'
                  onClick={() => handleToggleStatus(fest)}
                >
                  {fest.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
