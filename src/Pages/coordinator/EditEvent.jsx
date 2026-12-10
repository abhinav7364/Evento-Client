import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    venue: '',
    date: '',
    time: '',
    description: '',
    fee: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const res = await apiRequest(`/events/coordinator/events/${id}`);
        const ev = res.event || {};
        setFormData({
          title: ev.title || '',
          venue: ev.venue || '',
          date: ev.date ? new Date(ev.date).toISOString().slice(0, 10) : '',
          time: ev.time || '',
          description: ev.description || '',
          fee: ev.fee ?? 0,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiRequest(`/events/coordinator/events/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...formData,
          fee: Number(formData.fee) || 0,
        }),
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
          <h1>Edit Event</h1>
          <p>Update event details.</p>
        </div>
        <Link to='/coordinator/events' className='admin-link-btn'>
          Back to My Events
        </Link>
      </div>

      {loading && <p className='admin-alert'>Loading event...</p>}
      {error && <p className='admin-alert error'>{error}</p>}

      {!loading && (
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
            <input name='time' value={formData.time} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
          </label>
          <label>
            <div>Fee (INR)</div>
            <input type='number' min='0' step='0.01' name='fee' value={formData.fee} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
          </label>
          <label>
            <div>Description</div>
            <textarea name='description' rows={3} value={formData.description} onChange={handleChange} style={{ width: '100%', padding: '8px 10px', marginTop: 4 }} />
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
