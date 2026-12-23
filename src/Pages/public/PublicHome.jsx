import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import eventCulturalImg from '../../assets/event-cultural.jpg';
import eventTechImg from '../../assets/event-tech.jpg';
import eventCompetitionImg from '../../assets/event-competition.jpg';
import './PublicHome.css';

const FALLBACK_EVENT_IMAGES = [eventCulturalImg, eventTechImg, eventCompetitionImg];

const DISCOVERY_SPOTLIGHTS = [
  {
    title: 'Cultural Fests & Concerts',
    subtitle: 'Live music nights, pro-shows, and campus celebrations.',
    tag: 'Cultural',
    to: '/events?category=Cultural',
    image: eventCulturalImg,
  },
  {
    title: 'Technical & Hackathons',
    subtitle: '24-hour coding sprints, AI builds, and hands-on workshops.',
    tag: 'Tech',
    to: '/events?category=Tech',
    image: eventTechImg,
  },
  {
    title: 'Competitions & Showcases',
    subtitle: 'Robotics, innovation challenges, and inter-college contests.',
    tag: 'Competitions',
    to: '/events',
    image: eventCompetitionImg,
  },
];

function getEventImage(ev, index) {
  if (ev?.banner) return ev.banner;
  const cat = String(ev?.category || '').toLowerCase();
  if (cat.includes('tech') || cat.includes('hack') || cat.includes('code')) return eventTechImg;
  if (cat.includes('cult') || cat.includes('music') || cat.includes('concert')) {
    return eventCulturalImg;
  }
  if (cat.includes('robot') || cat.includes('comp') || cat.includes('sport')) {
    return eventCompetitionImg;
  }
  return FALLBACK_EVENT_IMAGES[index % FALLBACK_EVENT_IMAGES.length];
}

export default function PublicHome() {
  const [fests, setFests] = useState([]);
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [festsRes, eventsRes, collegesRes] = await Promise.all([
          apiRequest('/fests'),
          apiRequest('/events'),
          apiRequest('/colleges'),
        ]);

        setFests((festsRes.data || []).slice(0, 4));
        setEvents((eventsRes.events || []).slice(0, 9));
        setColleges((collegesRes.data || []).slice(0, 6));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const spotlightEvents = events.slice(0, 3);
  const featuredEvents = events.length > 3 ? events.slice(3, 9) : events;

  return (
    <div className='space-y-16 sm:space-y-20 pb-6'>
      {/* Centered Hero + 3 Prominent Image-Based Cards */}
      <section className='relative overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-surface via-[#F6F1FD] to-primary-bg/70 px-5 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16 shadow-xs'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-primary/12 blur-3xl'
        />

        {/* Centered Headline & CTA */}
        <div className='relative z-10 max-w-3xl mx-auto text-center space-y-5'>
          <span className='inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-4 py-1.5 text-xs font-semibold text-primary shadow-2xs'>
            <Sparkles size={14} />
            <span>College Event &amp; Fest Discovery</span>
          </span>

          <h1 className='text-4xl sm:text-5xl lg:text-6xl font-bold text-text tracking-tight leading-[1.08]'>
            Discover. Connect. Celebrate.
          </h1>

          <p className='text-base sm:text-lg text-text-muted max-w-2xl mx-auto leading-relaxed'>
            Explore verified college fests, hackathons, cultural nights, and campus competitions.
            Register solo or team up with friends in minutes.
          </p>

          <div className='flex flex-wrap items-center justify-center gap-3 pt-2'>
            <Link
              to='/events'
              className='inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white hover:bg-primary-dark transition-all shadow-md shadow-primary/20'
            >
              <span>Explore Events</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to='/register-college'
              className='inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-3.5 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
            >
              <span>Register Your College</span>
            </Link>
          </div>
        </div>

        {/* Three Visually Prominent Image-Based Event Cards */}
        <div className='relative z-10 mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6'>
          {spotlightEvents.length > 0
            ? spotlightEvents.map((ev, index) => (
                <Link
                  key={ev._id}
                  to={`/events/${ev._id}`}
                  className='group relative h-72 sm:h-80 rounded-2xl overflow-hidden border border-white/40 shadow-md block'
                >
                  <img
                    src={getEventImage(ev, index)}
                    alt={ev.title}
                    className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                  />
                  <div
                    aria-hidden='true'
                    className='absolute inset-0 bg-gradient-to-t from-[#160F24]/92 via-[#160F24]/40 to-transparent'
                  />

                  <div className='absolute inset-0 p-5 flex flex-col justify-between text-white'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='inline-flex items-center rounded-full bg-white/20 backdrop-blur-xs border border-white/25 px-3 py-1 text-xs font-semibold'>
                        {ev.category || 'Campus Event'}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          ev.isPaid
                            ? 'bg-amber-400 text-[#211A2D]'
                            : 'bg-emerald-400 text-[#211A2D]'
                        }`}
                      >
                        {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                      </span>
                    </div>

                    <div className='space-y-1.5'>
                      <h2 className='text-xl font-bold text-white leading-snug line-clamp-2'>
                        {ev.title}
                      </h2>
                      <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-purple-100/90'>
                        <span className='inline-flex items-center gap-1'>
                          <Calendar size={13} />
                          {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}
                        </span>
                        <span className='inline-flex items-center gap-1 truncate'>
                          <MapPin size={13} />
                          {ev.venue}
                        </span>
                      </div>
                      {ev.college?.name && (
                        <div className='text-xs font-medium text-purple-200 truncate'>
                          {ev.college.name}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            : DISCOVERY_SPOTLIGHTS.map((item) => (
                <Link
                  key={item.title}
                  to={item.to}
                  className='group relative h-72 sm:h-80 rounded-2xl overflow-hidden border border-white/40 shadow-md block'
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className='w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                  />
                  <div
                    aria-hidden='true'
                    className='absolute inset-0 bg-gradient-to-t from-[#160F24]/92 via-[#160F24]/40 to-transparent'
                  />

                  <div className='absolute inset-0 p-5 flex flex-col justify-between text-white'>
                    <span className='self-start inline-flex items-center rounded-full bg-white/20 backdrop-blur-xs border border-white/25 px-3 py-1 text-xs font-semibold'>
                      {item.tag}
                    </span>
                    <div className='space-y-1'>
                      <h2 className='text-xl font-bold text-white leading-snug'>{item.title}</h2>
                      <p className='text-xs text-purple-100/90 leading-relaxed'>{item.subtitle}</p>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </section>

      {loading && (
        <div className='rounded-2xl border border-border bg-surface p-6 text-center text-sm text-text-muted'>
          Loading fests and events...
        </div>
      )}

      {error && (
        <div
          role='alert'
          className='flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
        >
          <AlertCircle size={17} className='shrink-0 mt-0.5' />
          <span>{error}</span>
        </div>
      )}

      {/* Upcoming Fests */}
      <section className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              Upcoming Fests
            </h2>
            <p className='text-sm text-text-muted mt-1'>
              Flagship multi-event fests hosted by verified colleges.
            </p>
          </div>
        </div>

        {!loading && fests.length === 0 ? (
          <div className='rounded-2xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No published fests available right now.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
            {fests.map((fest) => (
              <article
                key={fest._id}
                className='rounded-2xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/50 hover:shadow-sm transition-all'
              >
                <div className='space-y-2.5'>
                  <span className='inline-block rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                    Fest
                  </span>
                  <h3 className='text-base font-bold text-text'>{fest.title}</h3>
                </div>

                <div className='space-y-1.5 text-sm text-text-muted'>
                  {fest.venue && (
                    <div className='flex items-center gap-2'>
                      <MapPin size={14} className='shrink-0 text-primary' />
                      <span className='truncate'>{fest.venue}</span>
                    </div>
                  )}
                  <div className='flex items-center gap-2'>
                    <Calendar size={14} className='shrink-0 text-primary' />
                    <span>
                      {new Date(fest.startDate).toLocaleDateString()} –{' '}
                      {new Date(fest.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  {fest.college && (
                    <div className='flex items-center gap-2'>
                      <Building2 size={14} className='shrink-0 text-primary' />
                      <Link
                        to={`/colleges/${fest.college._id}`}
                        className='font-medium text-primary hover:underline truncate'
                      >
                        {fest.college.name}
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Featured Events */}
      <section className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3'>
          <div>
            <h2 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              Featured Events
            </h2>
            <p className='text-sm text-text-muted mt-1'>
              Competitions, workshops, and showcases open for registration.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark hover:underline'
          >
            <span>View All Events</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {!loading && featuredEvents.length === 0 ? (
          <div className='rounded-2xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No published events available right now.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {featuredEvents.map((ev, index) => (
              <article
                key={ev._id}
                className='rounded-2xl border border-border bg-surface shadow-xs overflow-hidden flex flex-col hover:border-primary/50 hover:shadow-md transition-all'
              >
                <Link to={`/events/${ev._id}`} className='block h-40 w-full overflow-hidden relative'>
                  <img
                    src={getEventImage(ev, index)}
                    alt={ev.title}
                    className='w-full h-full object-cover hover:scale-105 transition-transform duration-300'
                  />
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
                        {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                      </span>
                    </div>

                    <h3 className='text-lg font-bold text-text'>
                      <Link
                        to={`/events/${ev._id}`}
                        className='hover:text-primary transition-colors'
                      >
                        {ev.title}
                      </Link>
                    </h3>
                  </div>

                  <div className='space-y-1.5 text-sm text-text-muted'>
                    <div className='flex items-center gap-2'>
                      <MapPin size={14} className='shrink-0 text-primary' />
                      <span className='truncate'>{ev.venue}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Calendar size={14} className='shrink-0 text-primary' />
                      <span>{ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Users size={14} className='shrink-0 text-primary' />
                      <span className='capitalize'>{ev.participationType}</span>
                    </div>
                    {ev.college && (
                      <div className='flex items-center gap-2'>
                        <Building2 size={14} className='shrink-0 text-primary' />
                        <Link
                          to={`/colleges/${ev.college._id}`}
                          className='font-medium text-primary hover:underline truncate'
                        >
                          {ev.college.name}
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className='pt-3 border-t border-border flex justify-end'>
                    <Link
                      to={`/events/${ev._id}`}
                      className='inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark hover:underline'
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

      {/* Verified Colleges */}
      <section className='space-y-6'>
        <div>
          <h2 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
            Verified Colleges
          </h2>
          <p className='text-sm text-text-muted mt-1'>
            Browse host institutions and their upcoming programs.
          </p>
        </div>

        {!loading && colleges.length === 0 ? (
          <div className='rounded-2xl border border-border bg-surface p-6 text-sm text-text-muted'>
            No verified colleges listed yet.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {colleges.map((col) => (
              <article
                key={col._id}
                className='rounded-2xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/50 hover:shadow-sm transition-all'
              >
                <div className='space-y-2.5'>
                  <div className='inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary-bg text-primary'>
                    <Building2 size={18} />
                  </div>
                  <h3 className='text-base font-bold text-text'>
                    <Link
                      to={`/colleges/${col._id}`}
                      className='hover:text-primary transition-colors'
                    >
                      {col.name}
                    </Link>
                  </h3>
                  <div className='space-y-1 text-sm text-text-muted'>
                    {col.address && (
                      <div className='flex items-center gap-2'>
                        <MapPin size={14} className='shrink-0 text-primary' />
                        <span>{col.address}</span>
                      </div>
                    )}
                    <div className='text-xs text-text-subtle'>ID: {col.collegeId}</div>
                  </div>
                </div>

                <div className='pt-3 border-t border-border'>
                  <Link
                    to={`/colleges/${col._id}`}
                    className='inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark hover:underline'
                  >
                    <span>View College Profile</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Final CTA */}
      <section className='rounded-3xl bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] text-white p-8 sm:p-12 text-center shadow-md'>
        <div className='max-w-2xl mx-auto space-y-4'>
          <h2 className='text-2xl sm:text-3xl font-bold text-white tracking-tight'>
            Host Your College Events on Evento
          </h2>
          <p className='text-sm sm:text-base text-purple-100/90 leading-relaxed'>
            Verified colleges can publish fests, assign coordinators, and manage student
            registrations from one unified platform.
          </p>
          <div className='pt-2'>
            <Link
              to='/register-college'
              className='inline-flex items-center gap-2 rounded-full bg-surface px-6 py-3 text-sm font-semibold text-primary hover:bg-primary-bg transition-colors shadow-xs'
            >
              <span>Register Your College</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
