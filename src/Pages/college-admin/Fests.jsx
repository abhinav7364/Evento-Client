import { useEffect, useState } from 'react';
import { AlertCircle, Calendar, CheckCircle2, ImagePlus, MapPin } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';

const MAX_BANNER_BYTES = 5 * 1024 * 1024;

const INPUT_CLASS =
  'w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15';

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

function validateFestFields(fields) {
  if (!fields.title.trim()) return 'Fest title is required.';
  if (!fields.venue.trim()) return 'Fest venue is required.';
  if (!fields.startDate || !fields.endDate) return 'Start date and end date are required.';
  if (fields.endDate < fields.startDate) {
    return 'End date must be on or after start date.';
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

    const validationError = validateFestFields(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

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
      loadFests();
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

    const validationError = validateFestFields(editData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUpdating(true);
    try {
      const res = await apiRequest(`/fests/${editingFest._id}`, {
        method: 'PUT',
        body: buildFestFormData(editData, editBannerFile),
      });
      setMessage(res.message || 'Fest updated');
      cancelEditing();
      loadFests();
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
      loadFests();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeEditPreview = editBannerPreview || editingFest?.banner || '';

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='space-y-6'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>Fests</h1>
          <p className='text-sm text-text-muted mt-1'>Create, edit, and publish college fests.</p>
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

        {message && (
          <div
            role='status'
            className='max-w-2xl flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800'
          >
            <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
            <span>{message}</span>
          </div>
        )}

        {editingFest ? (
          <form
            onSubmit={handleUpdate}
            className='max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4'
          >
            <h2 className='text-lg font-bold text-text'>Edit Fest: {editingFest.title}</h2>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div className='sm:col-span-2'>
                <label htmlFor='edit-fest-title' className='block text-sm font-medium text-text mb-1.5'>
                  Title
                </label>
                <input
                  id='edit-fest-title'
                  name='title'
                  value={editData.title}
                  onChange={handleEditChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div className='sm:col-span-2'>
                <label htmlFor='edit-fest-venue' className='block text-sm font-medium text-text mb-1.5'>
                  Venue
                </label>
                <input
                  id='edit-fest-venue'
                  name='venue'
                  value={editData.venue}
                  onChange={handleEditChange}
                  required
                  placeholder='e.g. Central Campus Grounds'
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='edit-fest-start' className='block text-sm font-medium text-text mb-1.5'>
                  Start Date
                </label>
                <input
                  id='edit-fest-start'
                  type='date'
                  name='startDate'
                  value={editData.startDate}
                  onChange={handleEditChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='edit-fest-end' className='block text-sm font-medium text-text mb-1.5'>
                  End Date
                </label>
                <input
                  id='edit-fest-end'
                  type='date'
                  name='endDate'
                  value={editData.endDate}
                  onChange={handleEditChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div className='sm:col-span-2'>
                <label htmlFor='edit-fest-banner' className='block text-sm font-medium text-text mb-1.5'>
                  Fest Banner (optional, max 5 MB)
                </label>
                {activeEditPreview && (
                  <div className='mb-3 rounded-xl border border-border overflow-hidden bg-bg/50'>
                    <img
                      src={activeEditPreview}
                      alt='Fest banner preview'
                      className='w-full h-40 object-cover'
                    />
                  </div>
                )}
                <div className='rounded-lg border border-dashed border-border-strong bg-bg/50 p-3.5 space-y-2'>
                  <div className='flex items-center gap-2 text-xs text-text-muted'>
                    <ImagePlus size={16} className='text-primary shrink-0' />
                    <span>
                      {editBannerFile
                        ? `Selected: ${editBannerFile.name}`
                        : editingFest.banner
                          ? 'Upload a new image to replace the current banner'
                          : 'Choose an image file (PNG, JPG, WebP)'}
                    </span>
                  </div>
                  <input
                    id='edit-fest-banner'
                    type='file'
                    accept='image/*'
                    onChange={handleEditBannerChange}
                    className='block w-full text-xs text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary-bg file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/15'
                  />
                </div>
              </div>

              <div className='sm:col-span-2'>
                <label htmlFor='edit-fest-desc' className='block text-sm font-medium text-text mb-1.5'>
                  Description
                </label>
                <textarea
                  id='edit-fest-desc'
                  name='description'
                  rows={2}
                  value={editData.description}
                  onChange={handleEditChange}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className='flex flex-wrap gap-2.5 pt-2'>
              <button
                type='submit'
                disabled={updating}
                className='inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-xs'
              >
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type='button'
                onClick={cancelEditing}
                disabled={updating}
                className='inline-flex items-center justify-center rounded-lg border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleCreate}
            className='max-w-2xl rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4'
          >
            <h2 className='text-lg font-bold text-text'>Create New Fest</h2>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div className='sm:col-span-2'>
                <label htmlFor='create-fest-title' className='block text-sm font-medium text-text mb-1.5'>
                  Title
                </label>
                <input
                  id='create-fest-title'
                  name='title'
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div className='sm:col-span-2'>
                <label htmlFor='create-fest-venue' className='block text-sm font-medium text-text mb-1.5'>
                  Venue
                </label>
                <input
                  id='create-fest-venue'
                  name='venue'
                  value={formData.venue}
                  onChange={handleChange}
                  required
                  placeholder='e.g. Central Campus Grounds'
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='create-fest-start' className='block text-sm font-medium text-text mb-1.5'>
                  Start Date
                </label>
                <input
                  id='create-fest-start'
                  type='date'
                  name='startDate'
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor='create-fest-end' className='block text-sm font-medium text-text mb-1.5'>
                  End Date
                </label>
                <input
                  id='create-fest-end'
                  type='date'
                  name='endDate'
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>

              <div className='sm:col-span-2'>
                <label htmlFor='create-fest-banner' className='block text-sm font-medium text-text mb-1.5'>
                  Fest Banner (optional, max 5 MB)
                </label>
                {bannerPreview && (
                  <div className='mb-3 rounded-xl border border-border overflow-hidden bg-bg/50'>
                    <img
                      src={bannerPreview}
                      alt='Selected fest banner preview'
                      className='w-full h-40 object-cover'
                    />
                  </div>
                )}
                <div className='rounded-lg border border-dashed border-border-strong bg-bg/50 p-3.5 space-y-2'>
                  <div className='flex items-center gap-2 text-xs text-text-muted'>
                    <ImagePlus size={16} className='text-primary shrink-0' />
                    <span>
                      {bannerFile ? bannerFile.name : 'Choose an image file (PNG, JPG, WebP)'}
                    </span>
                  </div>
                  <input
                    id='create-fest-banner'
                    type='file'
                    accept='image/*'
                    onChange={handleBannerChange}
                    className='block w-full text-xs text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary-bg file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/15'
                  />
                </div>
              </div>

              <div className='sm:col-span-2'>
                <label htmlFor='create-fest-desc' className='block text-sm font-medium text-text mb-1.5'>
                  Description
                </label>
                <textarea
                  id='create-fest-desc'
                  name='description'
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className='pt-2'>
              <button
                type='submit'
                disabled={creating}
                className='inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-xs'
              >
                {creating ? 'Creating...' : 'Create Fest'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            Loading fests...
          </div>
        ) : fests.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No fests created yet.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'>
            {fests.map((fest) => (
              <article
                key={fest._id}
                className='rounded-xl border border-border bg-surface shadow-xs overflow-hidden flex flex-col justify-between'
              >
                <div>
                  {fest.banner && (
                    <img
                      src={fest.banner}
                      alt={fest.title}
                      className='w-full h-36 object-cover border-b border-border'
                    />
                  )}
                  <div className='p-5 space-y-2.5'>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        fest.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-primary-bg text-primary'
                      }`}
                    >
                      {fest.status || 'draft'}
                    </span>
                    <h3 className='text-lg font-bold text-text'>{fest.title}</h3>
                    <div className='space-y-1 text-sm text-text-muted'>
                      {fest.venue && (
                        <div className='flex items-center gap-2'>
                          <MapPin size={14} className='shrink-0 text-primary' />
                          <span className='truncate'>{fest.venue}</span>
                        </div>
                      )}
                      {(fest.startDate || fest.endDate) && (
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-primary' />
                          <span>
                            {fest.startDate ? new Date(fest.startDate).toLocaleDateString() : 'TBA'}{' '}
                            – {fest.endDate ? new Date(fest.endDate).toLocaleDateString() : 'TBA'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className='px-5 pb-5 pt-2 flex flex-wrap gap-2'>
                  <button
                    type='button'
                    onClick={() => handleToggleStatus(fest)}
                    className='inline-flex items-center justify-center rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-dark transition-colors'
                  >
                    {fest.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type='button'
                    onClick={() => startEditing(fest)}
                    className='inline-flex items-center justify-center rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                  >
                    Edit
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
