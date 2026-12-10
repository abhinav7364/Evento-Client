import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function CollegeProfileManage() {
  const [collegeId, setCollegeId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const meRes = await apiRequest('/auth/me');
        const colId = meRes.data?.college?._id || meRes.data?.college;
        if (!colId) {
          setError('No college linked to this account.');
          setLoading(false);
          return;
        }
        setCollegeId(colId);
        const colRes = await apiRequest(`/colleges/${colId}`);
        const col = colRes.data || {};
        setName(col.name || '');
        setAddress(col.address || '');
        setEmail(col.email || '');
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
    if (!collegeId) return;
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const res = await apiRequest(`/colleges/${collegeId}`, {
        method: 'PUT',
        body: JSON.stringify({ name, address, email }),
      });
      setMessage(res.message || 'College profile updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>College Profile</h1>
          <p>Update your institution details visible on Evento.</p>
        </div>
      </div>

      {loading && <p className='admin-alert'>Loading college profile...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {!loading && collegeId && (
        <form className='admin-card' onSubmit={handleSubmit} style={{ maxWidth: 520 }}>
          <label>
            <div>College Name</div>
            <input
              type='text'
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>

          <label>
            <div>Official Email</div>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>

          <label>
            <div>Address</div>
            <input
              type='text'
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>

          <div className='admin-actions'>
            <button type='submit' className='btn-approve' disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
