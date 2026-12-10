import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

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
      <div className='admin-header'>
        <div>
          <h1>Create Event</h1>
          <p>Add a new event under your assigned fest or college.</p>
        </div>
      </div>

      {error && <p className='admin-alert error'>{error}</p>}

      <form className='admin-card' onSubmit={handleSubmit} style={{ maxWidth: 560 }}>
        <label>
          <div>Title</div>
          <input name='title' value={formData.title} onChange={handleChange} required style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <label>
          <div>Venue</div>
          <input name='venue' value={formData.venue} onChange={handleChange} required style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <label>
          <div>Date</div>
          <input type='date' name='date' value={formData.date} onChange={handleChange} required style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <label>
          <div>Time</div>
          <input name='time' value={formData.time} onChange={handleChange} placeholder='10:00 AM' style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <label>
          <div>Fest (optional)</div>
          <select name='fest' value={formData.fest} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}>
            <option value=''>Standalone Event</option>
            {fests.map((f) => (
              <option key={f._id} value={f._id}>{f.title}</option>
            ))}
          </select>
        </label>

        <label>
          <div>Participation Type</div>
          <select name='participationType' value={formData.participationType} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}>
            <option value='individual'>Individual</option>
            <option value='team'>Team</option>
          </select>
        </label>

        <label>
          <div>Fee (INR)</div>
          <input type='number' min='0' step='0.01' name='fee' value={formData.fee} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <label>
          <div>Max Participants (optional)</div>
          <input type='number' min='1' name='maxParticipants' value={formData.maxParticipants} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <label>
          <div>Description</div>
          <textarea name='description' rows={3} value={formData.description} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
        </label>

        <div className='admin-actions'>
          <button type='submit' className='btn-approve' disabled={saving}>
            {saving ? 'Creating...' : 'Create Event'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
