import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

const MAX_BANNER_BYTES = 5 * 1024 * 1024;

function toDateInputValue(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function validateBannerFile(file) {
  if (!file) return '';
  if (!file.type.startsWith('image/')) {
    return 'Please select a valid image file.';
  }
  if (file.size > MAX_BANNER_BYTES) {
    return 'Banner image must be 5 MB or smaller.';
  }
  return '';
}

function buildFestFormData(fields, bannerFile) {
  const payload = new FormData();
  payload.append('title', fields.title.trim());
  payload.append('venue', fields.venue.trim());
  payload.append('startDate', fields.startDate);
  payload.append('endDate', fields.endDate);
  payload.append('description', fields.description.trim());
  if (bannerFile) {
    payload.append('banner', bannerFile);
  }
  return payload;
}

export default function Fests() {
  const [fests, setFests] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    venue: '',
    startDate: '',
    endDate: '',
    description: '',
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');

  const [editingFest, setEditingFest] = useState(null);
  const [editData, setEditData] = useState({
    title: '',
    venue: '',
    startDate: '',
    endDate: '',
    description: '',
  });
  const [editBannerFile, setEditBannerFile] = useState(null);
  const [editBannerPreview, setEditBannerPreview] = useState('');

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadFests = () => {
    setReloadKey((prev) => prev + 1);
  };

  useEffect(() => {
    let cancelled = false;

    const fetchFests = async () => {
      try {
        const res = await apiRequest('/fests/manage');
        if (!cancelled) {
          setFests(res.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchFests();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    return () => {
      if (bannerPreview && bannerPreview.startsWith('blob:')) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [bannerPreview]);

  useEffect(() => {
    return () => {
      if (editBannerPreview && editBannerPreview.startsWith('blob:')) {
        URL.revokeObjectURL(editBannerPreview);
      }
    };
  }, [editBannerPreview]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0] || null;
    const validationError = validateBannerFile(file);
    if (validationError) {
      setError(validationError);
      e.target.value = '';
      setBannerFile(null);
      setBannerPreview('');
      return;
    }
    setError('');
    setBannerFile(file);
    setBannerPreview(file ? URL.createObjectURL(file) : '');
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setCreating(true);
    try {
      const res = await apiRequest('/fests', {
        method: 'POST',
        body: buildFestFormData(formData, bannerFile),
      });
      setMessage(res.message || 'Fest created');
      setFormData({ title: '', venue: '', startDate: '', endDate: '', description: '' });
      setBannerFile(null);
      setBannerPreview('');
      await loadFests();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const startEditing = (fest) => {
    setError('');
    setMessage('');
    setEditingFest(fest);
    setEditData({
      title: fest.title || '',
      venue: fest.venue || '',
      startDate: toDateInputValue(fest.startDate),
      endDate: toDateInputValue(fest.endDate),
      description: fest.description || '',
    });
    setEditBannerFile(null);
    setEditBannerPreview('');
  };

  const cancelEditing = () => {
    setEditingFest(null);
    setEditBannerFile(null);
    setEditBannerPreview('');
  };

  const handleEditChange = (e) => {
    setEditData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEditBannerChange = (e) => {
    const file = e.target.files?.[0] || null;
    const validationError = validateBannerFile(file);
    if (validationError) {
      setError(validationError);
      e.target.value = '';
      setEditBannerFile(null);
      setEditBannerPreview('');
      return;
    }
    setError('');
    setEditBannerFile(file);
    setEditBannerPreview(file ? URL.createObjectURL(file) : '');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingFest) return;
    setError('');
    setMessage('');
    setUpdating(true);
    try {
      const res = await apiRequest(`/fests/${editingFest._id}`, {
        method: 'PUT',
        body: buildFestFormData(editData, editBannerFile),
      });
      setMessage(res.message || 'Fest updated');
      cancelEditing();
      await loadFests();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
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

  const activeEditPreview = editBannerPreview || editingFest?.banner || '';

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

      {editingFest ? (
        <form className='admin-card' onSubmit={handleUpdate} style={{ maxWidth: 560, marginBottom: 24 }}>
          <h3>Edit Fest: {editingFest.title}</h3>
          <label>
            <div>Title</div>
            <input
              name='title'
              value={editData.title}
              onChange={handleEditChange}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Venue</div>
            <input
              name='venue'
              value={editData.venue}
              onChange={handleEditChange}
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Start Date</div>
            <input
              type='date'
              name='startDate'
              value={editData.startDate}
              onChange={handleEditChange}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>End Date</div>
            <input
              type='date'
              name='endDate'
              value={editData.endDate}
              onChange={handleEditChange}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Description</div>
            <textarea
              name='description'
              rows={2}
              value={editData.description}
              onChange={handleEditChange}
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Fest Banner (optional, max 5 MB)</div>
            <input
              type='file'
              accept='image/*'
              onChange={handleEditBannerChange}
              style={{ width: '100%', marginTop: 4 }}
            />
          </label>
          {activeEditPreview && (
            <div style={{ marginTop: 8 }}>
              <img
                src={activeEditPreview}
                alt='Fest banner preview'
                style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 8 }}
              />
            </div>
          )}
          <div className='admin-actions'>
            <button type='submit' className='btn-approve' disabled={updating}>
              {updating ? 'Saving...' : 'Save Changes'}
            </button>
            <button type='button' className='btn-reject' onClick={cancelEditing} disabled={updating}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <form className='admin-card' onSubmit={handleCreate} style={{ maxWidth: 560, marginBottom: 24 }}>
          <h3>Create New Fest</h3>
          <label>
            <div>Title</div>
            <input
              name='title'
              value={formData.title}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Venue</div>
            <input
              name='venue'
              value={formData.venue}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Start Date</div>
            <input
              type='date'
              name='startDate'
              value={formData.startDate}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>End Date</div>
            <input
              type='date'
              name='endDate'
              value={formData.endDate}
              onChange={handleChange}
              required
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Description</div>
            <textarea
              name='description'
              rows={2}
              value={formData.description}
              onChange={handleChange}
              style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
            />
          </label>
          <label>
            <div>Fest Banner (optional, max 5 MB)</div>
            <input
              type='file'
              accept='image/*'
              onChange={handleBannerChange}
              style={{ width: '100%', marginTop: 4 }}
            />
          </label>
          {bannerPreview && (
            <div style={{ marginTop: 8 }}>
              <img
                src={bannerPreview}
                alt='Selected fest banner preview'
                style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 8 }}
              />
            </div>
          )}
          <div className='admin-actions'>
            <button type='submit' className='btn-approve' disabled={creating}>
              {creating ? 'Creating...' : 'Create Fest'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className='admin-alert'>Loading fests...</p>
      ) : fests.length === 0 ? (
        <p className='admin-alert'>No fests created yet.</p>
      ) : (
        <div className='admin-grid'>
          {fests.map((fest) => (
            <article key={fest._id} className='admin-card'>
              <div>
                {fest.banner && (
                  <img
                    src={fest.banner}
                    alt={fest.title}
                    style={{
                      width: '100%',
                      height: 140,
                      objectFit: 'cover',
                      borderRadius: 8,
                      marginBottom: 10,
                    }}
                  />
                )}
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
                <button
                  type='button'
                  className='btn-reject'
                  onClick={() => startEditing(fest)}
                >
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
