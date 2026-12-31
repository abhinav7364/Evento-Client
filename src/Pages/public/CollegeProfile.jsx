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

function formatDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toLocaleDateString();
}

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
      <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-12 text-center shadow-xs'>
        <Loader2 size={24} className='animate-spin text-[#101010] mx-auto mb-3' />
        <p className='text-sm text-[#101010]/70'>Loading college profile...</p>
      </div>
    );
  }

  const college = profile?.college;

  if (!college || typeof college !== 'object') {
    return (
      <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-10 text-center space-y-4 shadow-xs'>
        <AlertCircle size={28} className='text-red-600 mx-auto' />
        <p className='text-base font-bold text-[#101010]'>{error || 'College not found'}</p>
        <Link
          to='/events'
          className='inline-flex items-center gap-1.5 rounded-xl bg-[#27C77B] px-4 py-2 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all'
        >
          <span>Explore Events</span>
        </Link>
      </div>
    );
  }

  const { fests = [], events = [] } = profile;
  const joinedDate = formatDate(college.createdAt);

  return (
    <div className='space-y-8 pb-10 text-[#101010]'>
      {/* Breadcrumb */}
      <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-1.5 text-sm text-[#101010]/65'>
        <Link to='/' className='hover:text-[#101010] transition-colors'>
          Home
        </Link>
        <ChevronRight size={15} className='text-[#101010]/40' />
        <Link to='/colleges' className='hover:text-[#101010] transition-colors'>
          Colleges
        </Link>
        <ChevronRight size={15} className='text-[#101010]/40' />
        <span className='font-semibold text-[#101010] truncate max-w-xs sm:max-w-md'>
          {college.name}
        </span>
      </nav>

      {/* College Header Card */}
      <section className='rounded-3xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden'>
        <div className='relative h-32 sm:h-40 bg-[#101010] overflow-hidden'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -top-12 -right-12 w-52 h-52 rounded-full bg-[#27C77B]/25 blur-2xl'
          />
          <div
            aria-hidden='true'
            className='pointer-events-none absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-[#FFDF38]/25 blur-2xl'
          />
        </div>

        <div className='px-6 pb-6 sm:px-8 sm:pb-8'>
          <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4'>
            <div className='flex flex-col sm:flex-row sm:items-end gap-4'>
              {/* College Emblem */}
              <div className='-mt-10 sm:-mt-12 relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#FFDF38] border-4 border-[#FFFFFF] shadow-sm flex items-center justify-center text-[#101010] shrink-0'>
                <Building2 size={32} />
              </div>

              <div className='space-y-1.5 pt-1'>
                {college.collegeId && (
                  <div className='flex flex-wrap items-center gap-2'>
                    <span className='inline-block rounded-full bg-[#F7F7F5] border border-[#101010]/15 px-2.5 py-0.5 text-xs font-semibold text-[#101010]/75'>
                      ID: {college.collegeId}
                    </span>
                  </div>
                )}
                <h1 className='text-2xl sm:text-3xl font-extrabold text-[#101010] tracking-tight'>
                  {college.name}
                </h1>
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <span className='rounded-xl border border-[#101010]/15 bg-[#F7F7F5] px-3.5 py-2 text-xs font-bold text-[#101010]'>
                {fests.length} {fests.length === 1 ? 'Fest' : 'Fests'}
              </span>
              <span className='rounded-xl border border-[#101010]/15 bg-[#F7F7F5] px-3.5 py-2 text-xs font-bold text-[#101010]'>
                {events.length} {events.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>
          </div>

          {/* Available Profile Metadata */}
          {(college.address || joinedDate) && (
            <div className='mt-5 pt-5 border-t border-[#101010]/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#101010]/75'>
              {college.address && (
                <div className='inline-flex items-center gap-2'>
                  <MapPin size={15} className='shrink-0 text-[#27C77B]' />
                  <span>{college.address}</span>
                </div>
              )}
              {joinedDate && (
                <div className='inline-flex items-center gap-2'>
                  <Calendar size={15} className='shrink-0 text-[#27C77B]' />
                  <span>Joined {joinedDate}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Published Fests */}
      <section className='space-y-4'>
        <div>
          <h2 className='text-xl sm:text-2xl font-extrabold text-[#101010] tracking-tight'>
            Published Fests
          </h2>
          <p className='text-sm text-[#101010]/70 mt-0.5'>
            Flagship fests hosted by {college.name}.
          </p>
        </div>

        {fests.length === 0 ? (
          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
            No published fests.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {fests.map((fest) => {
              const startText = formatDate(fest.startDate);
              const endText = formatDate(fest.endDate);

              return (
                <article
                  key={fest._id}
                  className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden flex flex-col justify-between hover:border-[#101010]/30 transition-colors'
                >
                  {fest.banner && (
                    <div className='h-36 w-full bg-[#F7F7F5] overflow-hidden border-b border-[#101010]/10'>
                      <img
                        src={fest.banner}
                        alt={fest.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.parentElement.style.display = 'none';
                        }}
                        className='w-full h-full object-cover'
                      />
                    </div>
                  )}

                  <div className='p-5 flex-1 flex flex-col justify-between gap-4'>
                    <div className='space-y-2.5'>
                      <span className='inline-flex items-center gap-1 rounded-full bg-[#FFDF38] border border-[#101010]/15 px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                        <Sparkles size={11} />
                        <span>Fest</span>
                      </span>
                      <h3 className='text-lg font-bold text-[#101010] leading-snug'>
                        {fest.title}
                      </h3>
                      {fest.description && (
                        <p className='text-sm text-[#101010]/70 line-clamp-2'>
                          {fest.description}
                        </p>
                      )}
                    </div>

                    <div className='space-y-1.5 text-sm text-[#101010]/75 pt-3 border-t border-[#101010]/10'>
                      {fest.venue && (
                        <div className='flex items-center gap-2'>
                          <MapPin size={14} className='shrink-0 text-[#27C77B]' />
                          <span>{fest.venue}</span>
                        </div>
                      )}
                      {(startText || endText) && (
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-[#27C77B]' />
                          <span>
                            {startText || 'TBA'}
                            {endText ? ` – ${endText}` : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Published Events */}
      <section className='space-y-4'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-xl sm:text-2xl font-extrabold text-[#101010] tracking-tight'>
              Published Events
            </h2>
            <p className='text-sm text-[#101010]/70 mt-0.5'>
              Upcoming competitions, workshops, and activities open for registration.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-1.5 text-sm font-bold text-[#101010] hover:text-[#27C77B] transition-colors'
          >
            <span>Explore All Events</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
            No published events.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {events.map((ev) => {
              const eventDateText = formatDate(ev.date);

              return (
                <article
                  key={ev._id}
                  className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden hover:border-[#101010]/30 transition-colors flex flex-col'
                >
                  <Link
                    to={`/events/${ev._id}`}
                    className='block h-36 w-full bg-[#101010] relative overflow-hidden'
                  >
                    {ev.banner ? (
                      <img
                        src={ev.banner}
                        alt={ev.title}
                        className='w-full h-full object-cover'
                      />
                    ) : (
                      <div className='w-full h-full flex flex-col justify-between p-4 text-[#FFFFFF]'>
                        <span className='inline-flex items-center gap-1 self-start rounded-full bg-[#FFDF38] px-2.5 py-0.5 text-[11px] font-bold text-[#101010]'>
                          <Sparkles size={11} />
                          <span>{ev.category || 'Campus Event'}</span>
                        </span>
                        <div className='flex items-center justify-between text-xs text-[#F7F7F5]/85'>
                          <span>{eventDateText || 'TBA'}</span>
                          <Calendar size={15} className='text-[#27C77B]' />
                        </div>
                      </div>
                    )}
                  </Link>

                  <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                    <div className='space-y-2.5'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <span className='inline-block rounded-full bg-[#FFDF38]/70 border border-[#101010]/15 px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                          {ev.category || 'General'}
                        </span>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            ev.isPaid
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {ev.isPaid ? `₹${ev.fee}` : 'Free'}
                        </span>
                        <span className='inline-block rounded-full bg-[#F7F7F5] border border-[#101010]/15 px-2.5 py-0.5 text-xs font-medium text-[#101010]/75 capitalize'>
                          {ev.participationType || 'individual'}
                        </span>
                      </div>

                      <h3 className='text-lg font-bold text-[#101010] leading-snug'>
                        <Link
                          to={`/events/${ev._id}`}
                          className='hover:text-[#27C77B] transition-colors'
                        >
                          {ev.title}
                        </Link>
                      </h3>

                      {ev.description && (
                        <p className='text-sm text-[#101010]/70 line-clamp-2'>
                          {ev.description}
                        </p>
                      )}

                      <div className='space-y-1.5 text-sm text-[#101010]/75 pt-1'>
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-[#27C77B]' />
                          <span>
                            {eventDateText || 'TBA'}
                            {ev.time ? ` • ${ev.time}` : ''}
                          </span>
                        </div>
                        {ev.venue && (
                          <div className='flex items-center gap-2'>
                            <MapPin size={14} className='shrink-0 text-[#27C77B]' />
                            <span>{ev.venue}</span>
                          </div>
                        )}
                        {ev.fest?.title && (
                          <div className='flex items-center gap-2'>
                            <Users size={14} className='shrink-0 text-[#27C77B]' />
                            <span>Fest: {ev.fest.title}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='pt-3 border-t border-[#101010]/10 flex justify-end'>
                      <Link
                        to={`/events/${ev._id}`}
                        className='inline-flex items-center gap-1.5 rounded-xl bg-[#27C77B] px-3.5 py-2 text-xs font-bold text-[#101010] border border-[#101010] shadow-[2px_2px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all'
                      >
                        <span>View Details</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
