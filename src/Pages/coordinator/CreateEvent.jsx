import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ImagePlus } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COORDINATOR_NAV_ITEMS } from './coordinatorNav';
import { apiRequest } from '../../services/api';
import {
  buildEventFormData,
  EVENT_INPUT_CLASS,
  validateEventBannerFile,
  validateEventForm,
} from './eventFormUtils';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [fests, setFests] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    venue: '',
    date: '',
    time: '',
    description: '',
    category: 'General',
    fest: '',
    registrationOpenDate: '',
    registrationCloseDate: '',
    participationType: 'individual',
    minTeamSize: 2,
    maxTeamSize: 4,
    maxParticipants: '',
    maxTeams: '',
    isPaid: false,
    fee: '',
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');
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

  useEffect(() => {
    return () => {
      if (bannerPreview && bannerPreview.startsWith('blob:')) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [bannerPreview]);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0] || null;
    const validationError = validateEventBannerFile(file);
    if (validationError) {
      setError(validationError);
      setBannerFile(null);
      setBannerPreview('');
      e.target.value = '';
      return;
    }

    setError('');
    setBannerFile(file);
    setBannerPreview(file ? URL.createObjectURL(file) : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateEventForm(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      const payload = buildEventFormData(formData, bannerFile, { includeFest: true });
      await apiRequest('/events/coordinator/events/add', {
        method: 'POST',
        body: payload,
      });
      navigate('/coordinator/events');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const showTeamSizes =
    formData.participationType === 'team' || formData.participationType === 'both';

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
                className={EVENT_INPUT_CLASS}
              />
            </div>

            <div className='sm:col-span-2'>
              <label htmlFor='create-venue' className='block text-sm font-medium text-text mb-1.5'>
                Venue (campus location)
              </label>
              <input
                id='create-venue'
                name='venue'
                value={formData.venue}
                onChange={handleChange}
                required
                placeholder='e.g. Main Auditorium, Block B'
                className={EVENT_INPUT_CLASS}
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
                className={EVENT_INPUT_CLASS}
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
                className={EVENT_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor='create-category'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Category
              </label>
              <input
                id='create-category'
                name='category'
                value={formData.category}
                onChange={handleChange}
                placeholder='e.g. Tech, Cultural, Sports'
                className={EVENT_INPUT_CLASS}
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
                className={EVENT_INPUT_CLASS}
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
                htmlFor='create-reg-open'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Registration Opens (optional)
              </label>
              <input
                id='create-reg-open'
                type='date'
                name='registrationOpenDate'
                value={formData.registrationOpenDate}
                onChange={handleChange}
                className={EVENT_INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor='create-reg-close'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Registration Closes (optional)
              </label>
              <input
                id='create-reg-close'
                type='date'
                name='registrationCloseDate'
                value={formData.registrationCloseDate}
                onChange={handleChange}
                className={EVENT_INPUT_CLASS}
              />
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
                className={EVENT_INPUT_CLASS}
              >
                <option value='individual'>Individual</option>
                <option value='team'>Team</option>
                <option value='both'>Both</option>
              </select>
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
                className={EVENT_INPUT_CLASS}
              />
            </div>

            {showTeamSizes && (
              <>
                <div>
                  <label
                    htmlFor='create-min-team'
                    className='block text-sm font-medium text-text mb-1.5'
                  >
                    Min Team Size
                  </label>
                  <input
                    id='create-min-team'
                    type='number'
                    min='1'
                    name='minTeamSize'
                    value={formData.minTeamSize}
                    onChange={handleChange}
                    required
                    className={EVENT_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor='create-max-team'
                    className='block text-sm font-medium text-text mb-1.5'
                  >
                    Max Team Size
                  </label>
                  <input
                    id='create-max-team'
                    type='number'
                    min='1'
                    name='maxTeamSize'
                    value={formData.maxTeamSize}
                    onChange={handleChange}
                    required
                    className={EVENT_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label
                    htmlFor='create-max-teams'
                    className='block text-sm font-medium text-text mb-1.5'
                  >
                    Max Teams (optional)
                  </label>
                  <input
                    id='create-max-teams'
                    type='number'
                    min='1'
                    name='maxTeams'
                    value={formData.maxTeams}
                    onChange={handleChange}
                    className={EVENT_INPUT_CLASS}
                  />
                </div>
              </>
            )}

            <div className='flex items-end pb-1'>
              <label
                htmlFor='create-is-paid'
                className='inline-flex items-center gap-2.5 text-sm font-medium text-text cursor-pointer'
              >
                <input
                  id='create-is-paid'
                  type='checkbox'
                  name='isPaid'
                  checked={formData.isPaid}
                  onChange={handleChange}
                  className='h-4 w-4 rounded border-border-strong text-primary focus:ring-primary'
                />
                <span>Paid Event</span>
              </label>
            </div>

            {formData.isPaid && (
              <div className='sm:col-span-2'>
                <label htmlFor='create-fee' className='block text-sm font-medium text-text mb-1.5'>
                  Fee (INR)
                </label>
                <input
                  id='create-fee'
                  type='number'
                  min='1'
                  step='0.01'
                  name='fee'
                  value={formData.fee}
                  onChange={handleChange}
                  required
                  className={EVENT_INPUT_CLASS}
                />
              </div>
            )}

            <div className='sm:col-span-2'>
              <label htmlFor='create-banner' className='block text-sm font-medium text-text mb-1.5'>
                Event Banner (optional, image up to 5 MB)
              </label>
              {bannerPreview && (
                <div className='mb-3 rounded-xl border border-border overflow-hidden bg-bg/50'>
                  <img
                    src={bannerPreview}
                    alt='Selected event banner preview'
                    className='w-full h-40 object-cover'
                  />
                </div>
              )}
              <div className='rounded-lg border border-dashed border-border-strong bg-bg/50 p-3.5 space-y-2'>
                <div className='flex items-center gap-2 text-xs text-text-muted'>
                  <ImagePlus size={16} className='text-primary shrink-0' />
                  <span>{bannerFile ? bannerFile.name : 'Choose an image file (PNG, JPG, WebP)'}</span>
                </div>
                <input
                  id='create-banner'
                  type='file'
                  accept='image/*'
                  onChange={handleBannerChange}
                  className='block w-full text-xs text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary-bg file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/15'
                />
              </div>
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
                className={EVENT_INPUT_CLASS}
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
