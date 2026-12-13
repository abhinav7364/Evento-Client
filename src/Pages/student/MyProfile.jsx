import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';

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
      <div className='space-y-6'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>My Profile</h1>
          <p className='text-sm text-text-muted mt-1'>
            View and update your student account details.
          </p>
        </div>

        {error && (
          <div
            role='alert'
            className='max-w-lg flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
          >
            <AlertCircle size={17} className='shrink-0 mt-0.5' />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div
            role='status'
            className='max-w-lg flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
          >
            <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
            <span>{message}</span>
          </div>
        )}

        {loading ? (
          <div className='max-w-lg rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            Loading profile...
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className='max-w-lg rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4'
          >
            <div>
              <label htmlFor='profile-name' className='block text-sm font-medium text-text mb-1.5'>
                Name
              </label>
              <input
                id='profile-name'
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className='w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
              />
            </div>

            <div>
              <label
                htmlFor='profile-username'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Username
              </label>
              <input
                id='profile-username'
                type='text'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className='w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
              />
            </div>

            <div>
              <label htmlFor='profile-email' className='block text-sm font-medium text-text mb-1.5'>
                Email
              </label>
              <input
                id='profile-email'
                type='email'
                value={email}
                disabled
                className='w-full rounded-lg border border-border bg-surface-muted px-3.5 py-2.5 text-sm text-text-muted cursor-not-allowed'
              />
            </div>

            <div className='pt-2'>
              <button
                type='submit'
                disabled={saving}
                className='inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-xs'
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
