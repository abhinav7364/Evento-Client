import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

const INPUT_CLASS =
  'w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors';

export default function RegisterCollege() {
  const [formData, setFormData] = useState({
    collegeName: '',
    officialEmail: '',
    address: '',
    contactPerson: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const data = await apiRequest('/college/apply', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setMessage(data.message || 'Application submitted successfully');
      setFormData({
        collegeName: '',
        officialEmail: '',
        address: '',
        contactPerson: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='max-w-6xl mx-auto py-2 sm:py-4'>
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'>
        {/* Left Info Panel */}
        <aside className='lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-text via-primary-dark to-primary text-white p-6 sm:p-8 shadow-xs space-y-6'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl'
          />

          <div className='relative z-10 space-y-3'>
            <span className='inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-xs font-semibold text-purple-100'>
              <Sparkles size={13} />
              <span>College Onboarding</span>
            </span>

            <h1 className='text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight'>
              Register Your College on Evento
            </h1>

            <p className='text-sm text-purple-100/90 leading-relaxed'>
              Colleges can apply to join Evento to publish fests, host events, and manage student
              registrations. Every application requires{' '}
              <span className='font-semibold text-white'>Platform Admin approval</span> before
              your institution&apos;s College Admin account is activated.
            </p>
          </div>

          <div className='relative z-10 space-y-3 pt-2 border-t border-white/15'>
            <div className='flex items-start gap-3'>
              <span className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 shrink-0'>
                <ClipboardCheck size={16} />
              </span>
              <div>
                <div className='text-sm font-semibold text-white'>1. Submit Application</div>
                <p className='text-xs text-purple-100/80'>
                  Provide your college name, official email, campus address, and contact person.
                </p>
              </div>
            </div>

            <div className='flex items-start gap-3'>
              <span className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 shrink-0'>
                <ShieldCheck size={16} />
              </span>
              <div>
                <div className='text-sm font-semibold text-white'>2. Platform Admin Review</div>
                <p className='text-xs text-purple-100/80'>
                  Our Platform Admin verifies your institution details before approving onboarding.
                </p>
              </div>
            </div>

            <div className='flex items-start gap-3'>
              <span className='inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/15 text-purple-100 shrink-0'>
                <Mail size={16} />
              </span>
              <div>
                <div className='text-sm font-semibold text-white'>3. Account Activation</div>
                <p className='text-xs text-purple-100/80'>
                  Once approved, a secure password setup link is sent to your official email.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Application Form */}
        <section className='lg:col-span-7 rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm'>
          <div className='mb-6'>
            <h2 className='text-xl sm:text-2xl font-bold text-text tracking-tight'>
              College Application Form
            </h2>
            <p className='text-sm text-text-muted mt-1'>
              Fill in your institution details below to request onboarding.
            </p>
          </div>

          {error && (
            <div
              role='alert'
              className='mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
            >
              <AlertCircle size={17} className='shrink-0 mt-0.5' />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div
              role='status'
              className='mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
            >
              <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className='space-y-5'>
            <div>
              <label
                htmlFor='college-name'
                className='block text-sm font-medium text-text mb-1.5'
              >
                College Name
              </label>
              <div className='relative'>
                <Building2
                  size={17}
                  className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
                />
                <input
                  id='college-name'
                  type='text'
                  name='collegeName'
                  value={formData.collegeName}
                  placeholder='e.g. National Institute of Technology'
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor='official-email'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Official Email
              </label>
              <div className='relative'>
                <Mail
                  size={17}
                  className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
                />
                <input
                  id='official-email'
                  type='email'
                  name='officialEmail'
                  value={formData.officialEmail}
                  placeholder='events@college.edu'
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor='college-address'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Address
              </label>
              <div className='relative'>
                <MapPin
                  size={17}
                  className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
                />
                <input
                  id='college-address'
                  type='text'
                  name='address'
                  value={formData.address}
                  placeholder='Campus address, city, state'
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor='contact-person'
                className='block text-sm font-medium text-text mb-1.5'
              >
                Contact Person
              </label>
              <div className='relative'>
                <User
                  size={17}
                  className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
                />
                <input
                  id='contact-person'
                  type='text'
                  name='contactPerson'
                  value={formData.contactPerson}
                  placeholder='Full name of faculty or student coordinator'
                  onChange={handleChange}
                  required
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <button
              type='submit'
              disabled={loading}
              className='w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-light px-5 py-3 text-sm font-semibold text-white hover:from-primary-dark hover:to-primary disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-xs'
            >
              {loading ? (
                <>
                  <Loader2 size={16} className='animate-spin' />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <span>Submit Application</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
