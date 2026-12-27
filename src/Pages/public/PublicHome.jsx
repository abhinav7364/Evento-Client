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

function getEventImage(ev, index) {
  if (ev?.banner) return ev.banner;
  if (index === 0) {
    const cat = String(ev?.category || '').toLowerCase();
    if (cat.includes('tech') || cat.includes('hack') || cat.includes('code')) return eventTechImg;
    if (cat.includes('cult') || cat.includes('music') || cat.includes('concert')) {
      return eventCulturalImg;
    }
    if (cat.includes('robot') || cat.includes('comp') || cat.includes('sport')) {
      return eventCompetitionImg;
    }
  }
  return FALLBACK_EVENT_IMAGES[index % FALLBACK_EVENT_IMAGES.length];
}

export default function PublicHome() {
  const [fests, setFests] = useState([]);
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [stats, setStats] = useState({ eventsCount: 0, collegesCount: 0 });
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

        const allFests = festsRes.data || [];
        const allEvents = eventsRes.events || [];
        const allColleges = collegesRes.data || [];

        setFests(allFests.slice(0, 3));
        setEvents(allEvents.slice(0, 7));
        setColleges(allColleges.slice(0, 6));
        setStats({
          eventsCount: allEvents.length,
          collegesCount: allColleges.length,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const heroEvent = events.find((e) => Boolean(e.banner)) || events[0] || null;
  const featuredEvents =
    events.length > 1
      ? events.filter((e) => e._id !== heroEvent?._id).slice(0, 6)
      : events.slice(0, 6);
  const hasVerifiedStats = !loading && (stats.eventsCount > 0 || stats.collegesCount > 0);

  return (
    <div className='space-y-16 sm:space-y-24 pb-12 text-[#101010]'>
      {/* Hero Section */}
      <section className='relative overflow-hidden rounded-3xl bg-[#FFFFFF] border-2 border-[#101010] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 shadow-[3px_3px_0px_#101010]'>
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center'>
          {/* Left Copy & CTA */}
          <div className='lg:col-span-6 space-y-6 relative z-10'>
            <span className='inline-flex items-center gap-2 rounded-full border border-[#101010] bg-[#F7F7F5] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#101010]'>
              <Sparkles size={14} />
              <span>Campus Fests &amp; Events</span>
            </span>

            <h1 className='text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-[#101010] tracking-tight leading-[1.08]'>
              Discover College{' '}
              <span className='inline-block bg-[#FFDF38] px-3 py-0.5 rounded-xl border-2 border-[#101010] -rotate-1'>
                Events
              </span>{' '}
              &amp; Fests
            </h1>

            <p className='text-base sm:text-lg text-[#101010]/75 max-w-xl leading-relaxed'>
              Explore verified college fests, hackathons, cultural nights, and campus competitions.
              Register solo or team up with friends in minutes.
            </p>

            <div className='flex flex-wrap items-center gap-4 pt-1'>
              <Link
                to='/events'
                className='inline-flex items-center gap-2.5 rounded-xl bg-[#27C77B] px-7 py-3.5 text-sm sm:text-base font-bold text-[#101010] border-2 border-[#101010] shadow-[4px_4px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#101010] transition-all'
              >
                <span>Explore Events</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          {/* Right Event Photograph + Organic Shapes + Floating Card */}
          <div className='lg:col-span-6 relative flex items-center justify-center py-4'>
            {/* Organic Green & Yellow Shapes */}
            <div
              aria-hidden='true'
              className='absolute -top-4 right-4 sm:right-10 w-44 h-44 sm:w-56 sm:h-56 bg-[#FFDF38] rounded-[42%_58%_60%_40%/45%_45%_55%_55%] border-2 border-[#101010]'
            />
            <div
              aria-hidden='true'
              className='absolute -bottom-5 left-2 sm:left-8 w-48 h-40 sm:w-64 sm:h-48 bg-[#27C77B] rounded-[58%_42%_38%_62%/52%_60%_40%_48%] border-2 border-[#101010]'
            />

            {/* Main Event Photo Frame */}
            <div className='relative z-10 w-full max-w-lg'>
              <div className='rounded-3xl overflow-hidden border-2 border-[#101010] bg-[#F7F7F5] shadow-[6px_6px_0px_#101010] aspect-[4/3]'>
                <img
                  src={getEventImage(heroEvent, 0)}
                  alt={heroEvent ? heroEvent.title : 'College fest and campus event'}
                  className='w-full h-full object-cover'
                />
              </div>

              {/* Small Floating Information Card */}
              <div className='mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-6 z-20 rounded-2xl bg-[#FFFFFF] border-2 border-[#101010] px-4 py-3 shadow-[4px_4px_0px_#101010] max-w-xs'>
                {heroEvent ? (
                  <Link to={`/events/${heroEvent._id}`} className='block group'>
                    <div className='flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#101010]/65'>
                      <span className='inline-block w-2 h-2 rounded-full bg-[#27C77B] border border-[#101010]' />
                      <span>{heroEvent.category || 'Featured Event'}</span>
                    </div>
                    <p className='mt-0.5 text-sm font-bold text-[#101010] group-hover:underline line-clamp-1'>
                      {heroEvent.title}
                    </p>
                    <p className='mt-0.5 text-xs text-[#101010]/70 truncate'>
                      {heroEvent.date ? new Date(heroEvent.date).toLocaleDateString() : 'TBA'}
                      {heroEvent.college?.name ? ` • ${heroEvent.college.name}` : ''}
                    </p>
                  </Link>
                ) : (
                  <div>
                    <div className='flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#101010]/65'>
                      <span className='inline-block w-2 h-2 rounded-full bg-[#27C77B] border border-[#101010]' />
                      <span>Verified Campus Hub</span>
                    </div>
                    <p className='mt-0.5 text-sm font-bold text-[#101010]'>
                      Fests, Hackathons &amp; Shows
                    </p>
                    <p className='mt-0.5 text-xs text-[#101010]/70'>
                      Instant registration &amp; check-in passes
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Statistics Section (only shown when real backend counts exist) */}
      {hasVerifiedStats && (
        <section aria-label='Platform statistics'>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 max-w-3xl mx-auto'>
            <div className='rounded-2xl bg-[#FFFFFF] border-2 border-[#101010] px-6 py-5 shadow-[4px_4px_0px_#101010] flex items-center justify-between gap-4'>
              <div>
                <p className='text-xs font-bold uppercase tracking-wider text-[#101010]/65'>
                  Events Hosted
                </p>
                <p className='mt-1 text-3xl font-extrabold text-[#101010]'>{stats.eventsCount}</p>
              </div>
              <span className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FFDF38] border-2 border-[#101010]'>
                <Calendar size={20} className='text-[#101010]' />
              </span>
            </div>

            <div className='rounded-2xl bg-[#FFFFFF] border-2 border-[#101010] px-6 py-5 shadow-[4px_4px_0px_#101010] flex items-center justify-between gap-4'>
              <div>
                <p className='text-xs font-bold uppercase tracking-wider text-[#101010]/65'>
                  Colleges on Evento
                </p>
                <p className='mt-1 text-3xl font-extrabold text-[#101010]'>{stats.collegesCount}</p>
              </div>
              <span className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#27C77B] border-2 border-[#101010]'>
                <Building2 size={20} className='text-[#101010]' />
              </span>
            </div>
          </div>
        </section>
      )}

      {loading && (
        <div className='rounded-2xl border-2 border-[#101010] bg-[#FFFFFF] p-6 text-center text-sm font-medium text-[#101010]/70'>
          Loading fests and events...
        </div>
      )}

      {error && (
        <div
          role='alert'
          className='flex items-start gap-2.5 rounded-xl border-2 border-red-600 bg-red-50 px-4 py-3 text-sm font-medium text-red-700'
        >
          <AlertCircle size={17} className='shrink-0 mt-0.5' />
          <span>{error}</span>
        </div>
      )}

      {/* Upcoming Fests */}
      <section className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-2xl sm:text-3xl font-extrabold text-[#101010] tracking-tight'>
              Upcoming Fests
            </h2>
            <p className='text-sm text-[#101010]/70 mt-1'>
              Flagship multi-event fests hosted by verified colleges.
            </p>
          </div>
        </div>

        {!loading && fests.length === 0 ? (
          <div className='rounded-2xl border-2 border-[#101010] bg-[#FFFFFF] p-6 sm:p-8 shadow-[3px_3px_0px_#101010] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
            <div className='flex items-start gap-3.5'>
              <span className='inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFDF38] border-2 border-[#101010] shrink-0'>
                <Calendar size={18} className='text-[#101010]' />
              </span>
              <div>
                <h3 className='text-base font-bold text-[#101010]'>No upcoming fests right now</h3>
                <p className='text-sm text-[#101010]/70 mt-0.5'>
                  New multi-event college fests will appear here once published.
                </p>
              </div>
            </div>
            <Link
              to='/events'
              className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#27C77B] px-5 py-2.5 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all shrink-0'
            >
              <span>Browse Events</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {fests.map((fest, index) => {
              const festDetailsLink = fest.college?._id
                ? `/colleges/${fest.college._id}`
                : '/events';

              return (
                <article
                  key={fest._id}
                  className='rounded-2xl border-2 border-[#101010] bg-[#FFFFFF] overflow-hidden shadow-[4px_4px_0px_#101010] flex flex-col justify-between'
                >
                  <div className='h-44 w-full overflow-hidden border-b-2 border-[#101010] bg-[#F7F7F5] relative'>
                    <img
                      src={FALLBACK_EVENT_IMAGES[index % FALLBACK_EVENT_IMAGES.length]}
                      alt={fest.title}
                      className='w-full h-full object-cover'
                    />
                    <span className='absolute top-3 left-3 inline-block rounded-lg bg-[#FFDF38] border border-[#101010] px-2.5 py-1 text-xs font-bold text-[#101010]'>
                      Fest
                    </span>
                  </div>

                  <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                    <div className='space-y-2'>
                      <h3 className='text-lg font-bold text-[#101010] line-clamp-2'>
                        {fest.title}
                      </h3>

                      <div className='space-y-1.5 text-sm text-[#101010]/75'>
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-[#101010]' />
                          <span>
                            {new Date(fest.startDate).toLocaleDateString()} –{' '}
                            {new Date(fest.endDate).toLocaleDateString()}
                          </span>
                        </div>
                        {fest.college && (
                          <div className='flex items-center gap-2'>
                            <Building2 size={14} className='shrink-0 text-[#101010]' />
                            <span className='font-medium truncate'>{fest.college.name}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='pt-2'>
                      <Link
                        to={festDetailsLink}
                        className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#27C77B] px-4 py-2.5 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all'
                      >
                        <span>View Details</span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Events */}
      <section className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3'>
          <div>
            <h2 className='text-2xl sm:text-3xl font-extrabold text-[#101010] tracking-tight'>
              Featured Events
            </h2>
            <p className='text-sm text-[#101010]/70 mt-1'>
              Competitions, workshops, and showcases open for registration.
            </p>
          </div>
          <Link
            to='/events'
            className='inline-flex items-center gap-1.5 text-sm font-bold text-[#101010] underline decoration-[#27C77B] decoration-2 underline-offset-4 hover:opacity-80'
          >
            <span>View All Events</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        {!loading && featuredEvents.length === 0 ? (
          <div className='rounded-2xl border-2 border-[#101010]/20 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
            No published events available right now.
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            {featuredEvents.map((ev, index) => (
              <article
                key={ev._id}
                className='rounded-2xl border-2 border-[#101010] bg-[#FFFFFF] shadow-[4px_4px_0px_#101010] overflow-hidden flex flex-col'
              >
                <Link
                  to={`/events/${ev._id}`}
                  className='block h-52 w-full overflow-hidden border-b-2 border-[#101010] bg-[#F7F7F5] relative'
                >
                  <img
                    src={getEventImage(ev, index)}
                    alt={ev.title}
                    className='w-full h-full object-cover hover:scale-105 transition-transform duration-300'
                  />
                </Link>

                <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                  <div className='space-y-3'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='inline-block rounded-lg bg-[#FFDF38] border border-[#101010] px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                        {ev.category || 'General'}
                      </span>
                      <span className='inline-block rounded-lg bg-[#F7F7F5] border border-[#101010] px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                        {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                      </span>
                    </div>

                    <h3 className='text-lg font-bold text-[#101010] leading-snug'>
                      <Link to={`/events/${ev._id}`} className='hover:underline'>
                        {ev.title}
                      </Link>
                    </h3>

                    <div className='space-y-1.5 text-sm text-[#101010]/75'>
                      <div className='flex items-center gap-2'>
                        <Calendar size={14} className='shrink-0 text-[#101010]' />
                        <span>{ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <MapPin size={14} className='shrink-0 text-[#101010]' />
                        <span className='truncate'>{ev.venue}</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Users size={14} className='shrink-0 text-[#101010]' />
                        <span className='capitalize'>{ev.participationType}</span>
                      </div>
                      {ev.college && (
                        <div className='flex items-center gap-2'>
                          <Building2 size={14} className='shrink-0 text-[#101010]' />
                          <Link
                            to={`/colleges/${ev.college._id}`}
                            className='font-semibold text-[#101010] hover:underline truncate'
                          >
                            {ev.college.name}
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='pt-2'>
                    <Link
                      to={`/events/${ev._id}`}
                      className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#27C77B] px-4 py-2.5 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all'
                    >
                      <span>View Details</span>
                      <ArrowRight size={15} />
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
          <h2 className='text-2xl sm:text-3xl font-extrabold text-[#101010] tracking-tight'>
            Verified Colleges
          </h2>
          <p className='text-sm text-[#101010]/70 mt-1'>
            Browse host institutions and their upcoming programs.
          </p>
        </div>

        {!loading && colleges.length === 0 ? (
          <div className='rounded-2xl border-2 border-[#101010]/20 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
            No verified colleges listed yet.
          </div>
        ) : (
          <div
            className={`grid gap-5 ${
              colleges.length === 1
                ? 'grid-cols-1 max-w-md'
                : colleges.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {colleges.map((col) => (
              <Link
                key={col._id}
                to={`/colleges/${col._id}`}
                className='group flex items-center justify-between gap-4 rounded-2xl border-2 border-[#101010] bg-[#FFFFFF] p-5 shadow-[4px_4px_0px_#101010] hover:bg-[#FFDF38]/20 transition-colors'
              >
                <div className='flex items-center gap-4 min-w-0'>
                  {col.logo ? (
                    <img
                      src={col.logo}
                      alt={`${col.name} logo`}
                      className='w-12 h-12 rounded-xl object-cover border-2 border-[#101010] shrink-0 bg-[#F7F7F5]'
                    />
                  ) : (
                    <span className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFDF38] border-2 border-[#101010] text-[#101010] shrink-0'>
                      <Building2 size={22} />
                    </span>
                  )}
                  <div className='min-w-0'>
                    <h3 className='text-base font-bold text-[#101010] truncate group-hover:underline'>
                      {col.name}
                    </h3>
                    {col.address && (
                      <p className='text-xs text-[#101010]/70 truncate mt-0.5 flex items-center gap-1'>
                        <MapPin size={12} className='shrink-0' />
                        <span className='truncate'>{col.address}</span>
                      </p>
                    )}
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className='shrink-0 text-[#101010]/70 group-hover:text-[#101010] transition-colors'
                />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
