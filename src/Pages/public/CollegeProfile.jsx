import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  ChevronRight,
  Loader2,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function CollegeProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCollege = async () => {
      try {
        const res = await apiRequest(`/colleges/${id}`);
        setProfile(res.data || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadCollege();
  }, [id]);

  if (loading) {
    return (
      <div className='rounded-2xl border border-border bg-surface p-12 text-center'>
        <Loader2 size={24} className='animate-spin text-primary mx-auto mb-3' />
        <p className='text-sm text-text-muted'>Loading college profile...</p>
      </div>
    );
  }

  const college = profile?.college;

  if (!college || typeof college !== 'object') {
    return (
      <div className='rounded-2xl border border-border bg-surface p-10 text-center space-y-4'>
        <AlertCircle size={28} className='text-red-600 mx-auto' />
        <p className='text-base font-semibold text-text'>{error || 'College not found'}</p>
        <Link
          to='/events'
          className='inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors'
        >
          <span>Explore Events</span>
        </Link>
      </div>
    );
  }

  const { fests = [], events = [] } = profile;
  const isVerifiedCollege = Boolean(
    college.isVerified === true || college.verified === true || college.status === 'verified'
  );

  return (
    <div className='space-y-8'>
      {/* Breadcrumb */}
      <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-1.5 text-sm text-text-muted'>
        <Link to='/' className='hover:text-primary transition-colors'>
          Home
        </Link>
        <ChevronRight size={15} className='text-text-subtle' />
        <Link to='/events' className='hover:text-primary transition-colors'>
          Explore Events
        </Link>
        <ChevronRight size={15} className='text-text-subtle' />
        <span className='font-semibold text-text truncate max-w-xs sm:max-w-md'>
          {college.name}
        </span>
      </nav>

      {/* Large College Cover Section */}
      <section className='rounded-3xl border border-border bg-surface shadow-sm overflow-hidden'>
        <div className='relative h-36 sm:h-48 bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] overflow-hidden'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-3xl'
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-purple-300/15 blur-2xl'
          />
        </div>

        <div className='px-6 pb-6 sm:px-8 sm:pb-8'>
          <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4'>
            <div className='flex flex-col sm:flex-row sm:items-end gap-4'>
              {/* College Logo / Emblem */}
              <div className='-mt-10 sm:-mt-12 relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-surface border-4 border-surface shadow-md flex items-center justify-center overflow-hidden shrink-0'>
                {college.logo ? (
                  <img
                    src={college.logo}
                    alt={college.name}
                    className='w-full h-full object-cover'
                  />
                ) : (
                  <div className='w-full h-full bg-primary-bg text-primary flex items-center justify-center'>
                    <Building2 size={32} />
                  </div>
                )}
              </div>

              <div className='space-y-1.5 pt-1'>
                {(isVerifiedCollege || college.collegeId) && (
                  <div className='flex flex-wrap items-center gap-2'>
                    {isVerifiedCollege && (
                      <span className='inline-flex items-center gap-1 rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                        Verified Institution
                      </span>
                    )}
                    {college.collegeId && (
                      <span className='inline-block rounded-full bg-surface-muted border border-border px-2.5 py-0.5 text-xs font-medium text-text-muted'>
                        ID: {college.collegeId}
                      </span>
                    )}
                  </div>
                )}
                <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
                  {college.name}
                </h1>
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <span className='rounded-xl border border-border bg-bg/70 px-3.5 py-2 text-xs font-semibold text-text'>
                {fests.length} {fests.length === 1 ? 'Fest' : 'Fests'}
              </span>
              <span className='rounded-xl border border-border bg-bg/70 px-3.5 py-2 text-xs font-semibold text-text'>
                {events.length} {events.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>
          </div>

          {/* Available Profile Metadata */}
          <div className='mt-5 pt-5 border-t border-border flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-text-muted'>
            {college.address && (
              <div className='inline-flex items-center gap-2'>
                <MapPin size={15} className='shrink-0 text-primary' />
                <span>{college.address}</span>
              </div>
            )}
            {college.createdAt && (
              <div className='inline-flex items-center gap-2'>
                <Calendar size={15} className='shrink-0 text-primary' />
                <span>Joined {new Date(college.createdAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About Section (only when description data is available) */}
      {college.description && (
        <section className='rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-2'>
          <h2 className='text-lg font-bold text-text'>About {college.name}</h2>
          <p className='text-sm sm:text-base text-text-muted leading-relaxed whitespace-pre-line'>
            {college.description}
          </p>
        </section>
      )}

      {/* Published Fests */}
      <section className='space-y-4'>
        <div>
          <h2 className='text-xl sm:text-2xl font-bold text-text tracking-tight'>
            Published Fests
          </h2>
          <p className='text-sm text-text-muted mt-0.5'>
            Flagship fests hosted by {college.name}.
          </p>
        </div>

        {fests.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No published fests.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {fests.map((fest) => (
              <article
                key={fest._id}
                className='rounded-2xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/50 hover:shadow-sm transition-all'
              >
                <div className='space-y-2.5'>
                  <span className='inline-flex items-center gap-1 rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                    <Sparkles size={11} />
                    <span>Fest</span>
                  </span>
                  <h3 className='text-lg font-bold text-text'>{fest.title}</h3>
                  {fest.description && (
                    <p className='text-sm text-text-muted line-clamp-2'>{fest.description}</p>
                  )}
                </div>

                <div className='space-y-1.5 text-sm text-text-muted pt-3 border-t border-border'>
                  {fest.venue && (
                    <div className='flex items-center gap-2'>
                      <MapPin size={14} className='shrink-0 text-primary' />
                      <span>{fest.venue}</span>
                    </div>
                  )}
                  {(fest.startDate || fest.endDate) && (
                    <div className='flex items-center gap-2'>
                      <Calendar size={14} className='shrink-0 text-primary' />
                      <span>
                        {fest.startDate ? new Date(fest.startDate).toLocaleDateString() : 'TBA'}
                        {fest.endDate ? ` – ${new Date(fest.endDate).toLocaleDateString()}` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Published Events */}
      <section className='space-y-4'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-xl sm:text-2xl font-bold text-text tracking-tight'>
              Published Events
            </h2>
            <p className='text-sm text-text-muted mt-0.5'>
              Upcoming competitions, workshops, and activities open for registration.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark hover:underline'
          >
            <span>Explore All Events</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No published events.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {events.map((ev) => (
              <article
                key={ev._id}
                className='rounded-2xl border border-border bg-surface shadow-xs overflow-hidden hover:border-primary/50 hover:shadow-md transition-all flex flex-col'
              >
                <Link
                  to={`/events/${ev._id}`}
                  className='block h-36 w-full bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] relative overflow-hidden'
                >
                  {ev.banner ? (
                    <img
                      src={ev.banner}
                      alt={ev.title}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-full h-full flex flex-col justify-between p-4 text-white'>
                      <span className='inline-flex items-center gap-1 self-start rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-semibold'>
                        <Sparkles size={11} />
                        <span>{ev.category || 'Campus Event'}</span>
                      </span>
                      <div className='flex items-center justify-between text-xs text-purple-100/90'>
                        <span>{ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</span>
                        <Calendar size={15} className='text-purple-200' />
                      </div>
                    </div>
                  )}
                </Link>

                <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                  <div className='space-y-2.5'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='inline-block rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                        {ev.category || 'General'}
                      </span>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ev.isPaid
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {ev.isPaid ? `₹${ev.fee}` : 'Free'}
                      </span>
                      <span className='inline-block rounded-full bg-surface-muted border border-border px-2.5 py-0.5 text-xs font-medium text-text-muted capitalize'>
                        {ev.participationType || 'individual'}
                      </span>
                    </div>

                    <h3 className='text-lg font-bold text-text leading-snug'>
                      <Link
                        to={`/events/${ev._id}`}
                        className='hover:text-primary transition-colors'
                      >
                        {ev.title}
                      </Link>
                    </h3>

                    {ev.description && (
                      <p className='text-sm text-text-muted line-clamp-2'>{ev.description}</p>
                    )}

                    <div className='space-y-1.5 text-sm text-text-muted pt-1'>
                      <div className='flex items-center gap-2'>
                        <Calendar size={14} className='shrink-0 text-primary' />
                        <span>
                          {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}
                          {ev.time ? ` • ${ev.time}` : ''}
                        </span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <MapPin size={14} className='shrink-0 text-primary' />
                        <span>{ev.venue}</span>
                      </div>
                      {ev.fest?.title && (
                        <div className='flex items-center gap-2'>
                          <Users size={14} className='shrink-0 text-primary' />
                          <span>Fest: {ev.fest.title}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='pt-3 border-t border-border flex justify-end'>
                    <Link
                      to={`/events/${ev._id}`}
                      className='inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-dark transition-colors'
                    >
                      <span>View Details</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
