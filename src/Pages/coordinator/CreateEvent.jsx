import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';

const INPUT_CLASS =
  'w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [fests, setFests] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    venue: '',
    date: '',
    time: '',
    description: '',
    fest: '',
    fee: 0,
    participationType: 'individual',
    maxParticipants: '',
    minTeamSize: 2,
    maxTeamSize: 4,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadFests = async () => {
      try {
        const res = await apiRequest('/fests/manage');
        setFests(res.data || []);
      } catch {
        // Optional fest list
      }
    };
    loadFests();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...formData,
        fee: Number(formData.fee) || 0,
        fest: formData.fest || undefined,
        maxParticipants: formData.maxParticipants ? Number(formData.maxParticipants) : undefined,
        minTeamSize: formData.participationType === 'team' ? Number(formData.minTeamSize) : undefined,
        maxTeamSize: formData.participationType === 'team' ? Number(formData.maxTeamSize) : undefined,
      };
      await apiRequest('/events/coordinator/events/add', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      navigate('/coordinator/events');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title='Coordinator' roleLabel='Coordinator' navItems={COORDINATOR_NAV_ITEMS}>
      <div className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              Create Event
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              Add a new event under your assigned fest or college.
            </p>
          </div>
          <Link
            to='/coordinator/events'
            className='inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
          >
            <ArrowLeft size={16} />
            <span>Back to My Events</span>
          </Link>
        </div>

        {error && (
          <div
            role='alert'
            className='max-w-2xl flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
          >
            <AlertCircle size={17} className='shrink-0 mt-0.5' />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className='max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4'
        >
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div className='sm:col-span-2'>
              <label htmlFor='create-title' className='block text-sm font-medium text-text mb-1.5'>
                Title
              </label>
              <input
                id='create-title'
                name='title'
                value={formData.title}
                onChange={handleChange}
                required
                className={INPUT_CLASS}
              />
            </div>

            <div className='sm:col-span-2'>
              <label htmlFor='create-venue' className='block text-sm font-medium text-text mb-1.5'>
                Venue
              </label>
              <input
                id='create-venue'
                name='venue'
                value={formData.venue}
                onChange={handleChange}
                required
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor='create-date' className='block text-sm font-medium text-text mb-1.5'>
                Date
              </label>
              <input
                id='create-date'
                type='date'
                name='date'
                value={formData.date}
                onChange={handleChange}
                required
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor='create-time' className='block text-sm font-medium text-text mb-1.5'>
                Time
              </label>
              <input
                id='create-time'
                name='time'
                value={formData.time}
                onChange={handleChange}
                placeholder='10:00 AM'
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor='create-fest' className='block text-sm font-medium text-text mb-1.5'>
                Fest (optional)
              </label>
              <select
                id='create-fest'
                name='fest'
                value={formData.fest}
                onChange={handleChange}
                className={INPUT_CLASS}
              >
                <option value=''>Standalone Event</option>
                {fests.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor='create-participation'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Participation Type
              </label>
              <select
                id='create-participation'
                name='participationType'
                value={formData.participationType}
                onChange={handleChange}
                className={INPUT_CLASS}
              >
                <option value='individual'>Individual</option>
                <option value='team'>Team</option>
              </select>
            </div>

            <div>
              <label htmlFor='create-fee' className='block text-sm font-medium text-text mb-1.5'>
                Fee (INR)
              </label>
              <input
                id='create-fee'
                type='number'
                min='0'
                step='0.01'
                name='fee'
                value={formData.fee}
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor='create-max' className='block text-sm font-medium text-text mb-1.5'>
                Max Participants (optional)
              </label>
              <input
                id='create-max'
                type='number'
                min='1'
                name='maxParticipants'
                value={formData.maxParticipants}
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>

            <div className='sm:col-span-2'>
              <label htmlFor='create-desc' className='block text-sm font-medium text-text mb-1.5'>
                Description
              </label>
              <textarea
                id='create-desc'
                name='description'
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className='pt-2'>
            <button
              type='submit'
              disabled={saving}
              className='inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-xs'
            >
              {saving ? 'Creating...' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
