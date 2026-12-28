import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  MapPin,
  RefreshCw,
  Star,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import heroCampusImg from '../../assets/hero-campus.jpg';
import eventCulturalImg from '../../assets/event-cultural.jpg';
import eventTechImg from '../../assets/event-tech.jpg';
import eventCompetitionImg from '../../assets/event-competition.jpg';
import './PublicHome.css';

const FALLBACK_EVENT_IMAGES = [eventCulturalImg, eventTechImg, eventCompetitionImg];

function formatFestDateRange(startDate, endDate) {
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;
  const validStart = start && !Number.isNaN(start.getTime());
  const validEnd = end && !Number.isNaN(end.getTime());

  if (validStart && validEnd) {
    return `${start.toLocaleDateString()} – ${end.toLocaleDateString()}`;
  }
  if (validStart) return start.toLocaleDateString();
  if (validEnd) return end.toLocaleDateString();
  return 'Dates TBA';
}

function toUtcDayTimestamp(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function getTodayUtcDayTimestamp() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function getEventStatusAndSortKey(ev, todayUtcDay) {
  if (!ev || (ev.status && ev.status !== 'published')) return null;

  const startDay = toUtcDayTimestamp(ev.startDate || ev.date);
  const endDay = toUtcDayTimestamp(ev.endDate || ev.date);
  if (startDay === null || endDay === null) return null;

  const rangeEnd = Math.max(startDay, endDay);
  if (rangeEnd < todayUtcDay) return null;

  if (todayUtcDay >= startDay && todayUtcDay <= rangeEnd) {
    return { status: 'ongoing', sortDate: startDay };
  }

  return { status: 'upcoming', sortDate: startDay };
}

function formatEventDate(ev) {
  if (ev?.startDate && ev?.endDate) {
    return formatFestDateRange(ev.startDate, ev.endDate);
  }
  const d = ev?.date ? new Date(ev.date) : null;
  if (!d || Number.isNaN(d.getTime())) return 'Date TBA';
  return d.toLocaleDateString();
}

function assignEventImages(eventList) {
  let fallbackCursor = 0;
  return eventList.map((ev) => {
    if (ev?.banner) return ev.banner;
    if (fallbackCursor < FALLBACK_EVENT_IMAGES.length) {
      const img = FALLBACK_EVENT_IMAGES[fallbackCursor];
      fallbackCursor += 1;
      return img;
    }
    return null;
  });
}

export default function PublicHome() {
  const [fests, setFests] = useState([]);
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [stats, setStats] = useState({ eventsCount: 0, collegesCount: 0, festsCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadHomeData = async () => {
      try {
        const [festsRes, eventsRes, collegesRes] = await Promise.all([
          apiRequest('/fests'),
          apiRequest('/events'),
          apiRequest('/colleges'),
        ]);

        if (cancelled) return;

        const allFests = festsRes.data || [];
        const allEvents = eventsRes.events || [];
        const allColleges = collegesRes.data || [];

        setFests(allFests.slice(0, 3));
        setEvents(allEvents);
        setColleges(allColleges.slice(0, 6));
        setStats({
          eventsCount: allEvents.length,
          collegesCount: allColleges.length,
          festsCount: allFests.length,
        });
        setError('');
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load homepage data.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadHomeData();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const todayUtcDay = getTodayUtcDayTimestamp();
  const featuredEvents = events
    .filter((ev, idx, arr) => arr.findIndex((item) => item._id === ev._id) === idx)
    .map((ev) => {
      const meta = getEventStatusAndSortKey(ev, todayUtcDay);
      return meta ? { ev, ...meta } : null;
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === 'ongoing' ? -1 : 1;
      }
      return a.sortDate - b.sortDate;
    })
    .slice(0, 6);
  const featuredEventImages = assignEventImages(featuredEvents.map((item) => item.ev));
  const hasVerifiedStats =
    !loading && (stats.eventsCount > 0 || stats.collegesCount > 0 || stats.festsCount > 0);

  return (
    <div className='space-y-12 sm:space-y-24 pb-10 sm:pb-12 text-[#101010]'>
      {/* Hero Section */}
      <section className='relative overflow-hidden rounded-3xl bg-[#F7F7F5] px-4 py-6 sm:px-8 sm:py-14 lg:px-10 lg:py-16'>
        {/* Subtle decorative background blobs */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -top-12 -left-16 w-48 h-48 rounded-full bg-[#27C77B]/15'
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -bottom-16 -right-12 w-72 h-56 sm:w-96 sm:h-72 rounded-[55%_45%_35%_65%/60%_40%_60%_40%] bg-[#27C77B]'
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute bottom-0 left-[38%] w-36 h-16 rounded-t-full bg-[#27C77B]/15'
        />

        <div className='relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-6 items-center'>
          {/* Left Copy & CTA */}
          <div className='lg:col-span-5 space-y-4 sm:space-y-6'>
            <h1 className='text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold text-[#101010] tracking-tight leading-[1.04]'>
              <span className='block'>Discover.</span>
              <span className='block'>Participate.</span>
              <span className='relative inline-block text-[#27C77B]'>
                {/* Yellow burst rays on left of "Belong." */}
                <svg
                  aria-hidden='true'
                  viewBox='0 0 28 36'
                  className='hidden sm:block absolute -left-7 top-1/2 -translate-y-1/2 w-5 h-7 text-[#FFDF38]'
                  fill='none'
                >
                  <path
                    d='M24 8L10 3M22 18H4M24 28L10 33'
                    stroke='currentColor'
                    strokeWidth='4'
                    strokeLinecap='round'
                  />
                </svg>
                Belong.
              </span>
            </h1>

            <p className='text-base sm:text-lg text-[#101010]/75 max-w-md leading-relaxed'>
              Your one-stop platform for college events, fests and more.
            </p>

            <div className='pt-1'>
              <Link
                to='/events'
                className='group inline-flex items-center gap-2.5 rounded-full bg-[#27C77B] px-7 py-3.5 text-sm sm:text-base font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:scale-[1.03] transition-transform duration-200'
              >
                <span>Explore Events</span>
                <ArrowRight
                  size={18}
                  className='transition-transform duration-200 group-hover:translate-x-1'
                />
              </Link>
            </div>
          </div>

          {/* Right Decorative College Life Collage */}
          <div
            aria-hidden='true'
            className='lg:col-span-7 relative select-none pointer-events-none'
          >
            <div className='relative mx-auto max-w-xl h-[235px] sm:h-[370px] lg:h-[400px]'>
              {/* Yellow starburst behind top-left card */}
              <svg
                viewBox='0 0 140 80'
                className='absolute top-0 sm:top-1 left-[14%] sm:left-[18%] w-24 sm:w-36 h-auto text-[#FFDF38] z-0'
                fill='currentColor'
              >
                <polygon points='10,75 0,25 30,45 48,5 70,38 98,8 110,48 140,30 125,75' />
              </svg>

              {/* Playful Megaphone Doodle (top right) */}
              <svg
                viewBox='0 0 64 64'
                className='absolute top-0 sm:-top-2 right-1 sm:right-6 w-10 h-10 sm:w-14 sm:h-14 z-30 -rotate-12'
                fill='none'
              >
                <path
                  d='M12 28L38 14V44L12 34V28Z'
                  fill='#FFFFFF'
                  stroke='#101010'
                  strokeWidth='3'
                  strokeLinejoin='round'
                />
                <path
                  d='M20 36L24 49L30 47L26 38'
                  fill='#FFDF38'
                  stroke='#101010'
                  strokeWidth='3'
                  strokeLinejoin='round'
                />
                <path
                  d='M45 20L54 15M47 29H57M45 38L54 43'
                  stroke='#101010'
                  strokeWidth='3'
                  strokeLinecap='round'
                />
              </svg>

              {/* Collage Photo 1: Cultural / Stage Crowd (left tilted) */}
              <div className='absolute top-7 sm:top-12 left-0 sm:left-2 w-[47%] sm:w-[46%] aspect-[4/3] -rotate-6 rounded-2xl overflow-hidden border-4 border-[#FFFFFF] ring-1 ring-[#101010]/15 shadow-lg z-10 bg-[#101010]'>
                <img
                  src={eventCulturalImg}
                  alt=''
                  className='w-full h-full object-cover'
                />
              </div>

              {/* Collage Photo 2: Achievement / Competition (top-right tilted) */}
              <div className='absolute top-1 sm:top-3 right-[12%] sm:right-[15%] w-[38%] sm:w-[37%] aspect-[3/4] rotate-3 rounded-2xl overflow-hidden border-4 border-[#FFFFFF] ring-1 ring-[#101010]/15 shadow-lg z-20 bg-[#101010]'>
                <img
                  src={eventCompetitionImg}
                  alt=''
                  className='w-full h-full object-cover'
                />
              </div>

              {/* Collage Photo 3: Campus Activities & Collaboration (bottom-right overlapping) */}
              <div className='absolute bottom-2 sm:bottom-5 right-0 sm:right-2 w-[49%] sm:w-[47%] aspect-[16/10] -rotate-2 rounded-2xl overflow-hidden border-4 border-[#FFFFFF] ring-1 ring-[#101010]/15 shadow-xl z-30 bg-[#101010]'>
                <img
                  src={heroCampusImg}
                  alt=''
                  className='w-full h-full object-cover'
                />
              </div>

              {/* Loop-de-loop doodle (bottom left) */}
              <svg
                viewBox='0 0 60 50'
                className='absolute bottom-5 sm:bottom-8 left-[4%] sm:left-[6%] w-8 h-8 sm:w-10 sm:h-10 text-[#101010] z-20'
                fill='none'
              >
                <path
                  d='M4 8C14 26 30 34 36 22C40 14 28 10 25 20C22 30 36 42 54 38'
                  stroke='currentColor'
                  strokeWidth='2.8'
                  strokeLinecap='round'
                />
              </svg>

              {/* Calendar doodle (bottom center-left) */}
              <svg
                viewBox='0 0 56 56'
                className='absolute bottom-0 left-[30%] sm:left-[32%] w-9 h-9 sm:w-12 sm:h-12 z-30 rotate-6'
                fill='none'
              >
                <rect
                  x='6'
                  y='12'
                  width='44'
                  height='38'
                  rx='7'
                  fill='#FFFFFF'
                  stroke='#101010'
                  strokeWidth='3'
                />
                <path
                  d='M6 22H50'
                  stroke='#101010'
                  strokeWidth='3'
                />
                <path
                  d='M18 7V15M38 7V15'
                  stroke='#27C77B'
                  strokeWidth='3.5'
                  strokeLinecap='round'
                />
                <circle cx='18' cy='31' r='2.5' fill='#101010' />
                <circle cx='28' cy='31' r='2.5' fill='#101010' />
                <circle cx='38' cy='31' r='2.5' fill='#101010' />
                <circle cx='18' cy='40' r='2.5' fill='#101010' />
                <circle cx='28' cy='40' r='2.5' fill='#FFDF38' stroke='#101010' strokeWidth='1.5' />
              </svg>

              {/* Small burst lines (bottom right) */}
              <svg
                viewBox='0 0 32 36'
                className='hidden sm:block absolute bottom-10 -right-3 w-6 h-7 text-[#101010] z-30'
                fill='none'
              >
                <path
                  d='M4 10L18 4M4 18H22M4 26L18 32'
                  stroke='currentColor'
                  strokeWidth='3'
                  strokeLinecap='round'
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Statistics Section (only shown when real backend counts exist) */}
      {hasVerifiedStats && (
        <section aria-label='Platform statistics'>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5'>
            <div className='rounded-2xl bg-[#27C77B]/15 border border-[#101010]/10 px-5 py-4 flex items-center gap-4'>
              <span className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FFFFFF] border border-[#101010]/15 shrink-0'>
                <Calendar size={20} className='text-[#101010]' />
              </span>
              <div>
                <p className='text-2xl font-extrabold text-[#101010] leading-tight'>
                  {stats.eventsCount}
                </p>
                <p className='text-xs font-semibold text-[#101010]/70'>Events</p>
              </div>
            </div>

            <div className='rounded-2xl bg-[#FFDF38]/25 border border-[#101010]/10 px-5 py-4 flex items-center gap-4'>
              <span className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FFFFFF] border border-[#101010]/15 shrink-0'>
                <Building2 size={20} className='text-[#101010]' />
              </span>
              <div>
                <p className='text-2xl font-extrabold text-[#101010] leading-tight'>
                  {stats.collegesCount}
                </p>
                <p className='text-xs font-semibold text-[#101010]/70'>Colleges</p>
              </div>
            </div>

            <div className='rounded-2xl bg-[#27C77B]/15 border border-[#101010]/10 px-5 py-4 flex items-center gap-4'>
              <span className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FFFFFF] border border-[#101010]/15 shrink-0'>
                <Star size={20} className='text-[#101010]' />
              </span>
              <div>
                <p className='text-2xl font-extrabold text-[#101010] leading-tight'>
                  {stats.festsCount}
                </p>
                <p className='text-xs font-semibold text-[#101010]/70'>Fests</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {loading && (
        <div className='rounded-2xl border-2 border-[#101010] bg-[#FFFFFF] p-6 text-center text-sm font-medium text-[#101010]/70'>
          Loading fests and events...
        </div>
      )}

      {!loading && error && (
        <div
          role='alert'
          className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-800'
        >
          <div className='flex items-start gap-2.5'>
            <AlertCircle size={18} className='shrink-0 mt-0.5' />
            <span>{error}</span>
          </div>
          <button
            type='button'
            onClick={handleRetry}
            className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#101010] border border-[#101010]/20 hover:bg-[#F7F7F5] transition-colors shrink-0 cursor-pointer'
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Upcoming Fests */}
      <section id='upcoming-fests' className='space-y-6 scroll-mt-24'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2'>
          <div>
            <h2 className='text-2xl sm:text-3xl font-extrabold text-[#101010] tracking-tight'>
              Upcoming Fests
            </h2>
            <p className='text-sm text-[#101010]/70 mt-1'>
              Flagship multi-event fests hosted by verified colleges.
            </p>
          </div>
          {stats.festsCount > 3 && (
            <Link
              to='/fests'
              className='inline-flex items-center gap-1.5 text-sm font-bold text-[#101010] underline decoration-[#27C77B] decoration-2 underline-offset-4 hover:opacity-80'
            >
              <span>View All Fests</span>
              <ArrowRight size={15} />
            </Link>
          )}
        </div>

        {!loading && !error && fests.length === 0 ? (
          <div className='rounded-2xl border border-[#101010]/15 bg-[#FFFFFF] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
            <div className='flex items-start gap-3.5'>
              <span className='inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFDF38] border border-[#101010]/20 shrink-0'>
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
              className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#F7F7F5] hover:bg-[#27C77B]/20 px-5 py-2.5 text-sm font-semibold text-[#101010] border border-[#101010]/20 transition-colors shrink-0'
            >
              <span>Browse Events</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {fests.slice(0, 3).map((fest) => {
              const collegeId = fest.college?._id;
              const festImage = fest.banner || eventCulturalImg;

              return (
                <article
                  key={fest._id}
                  className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] overflow-hidden shadow-xs flex flex-col justify-between'
                >
                  <div className='h-44 w-full overflow-hidden border-b border-[#101010]/10 bg-[#F7F7F5] relative'>
                    <img
                      src={festImage}
                      alt={fest.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = eventCulturalImg;
                      }}
                      className='w-full h-full object-cover'
                    />
                    <span className='absolute top-3 left-3 inline-block rounded-lg bg-[#FFDF38] border border-[#101010]/20 px-2.5 py-1 text-xs font-bold text-[#101010]'>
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
                          <Calendar size={14} className='shrink-0 text-[#101010]/70' />
                          <span>{formatFestDateRange(fest.startDate, fest.endDate)}</span>
                        </div>
                        {fest.college?.name && (
                          <div className='flex items-center gap-2'>
                            <Building2 size={14} className='shrink-0 text-[#101010]/70' />
                            <span className='font-medium truncate'>{fest.college.name}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {collegeId && (
                      <div className='pt-2'>
                        <Link
                          to={`/colleges/${collegeId}`}
                          className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7F7F5] hover:bg-[#27C77B]/20 px-4 py-2.5 text-sm font-semibold text-[#101010] border border-[#101010]/15 transition-colors'
                        >
                          <span>View College</span>
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    )}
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
              Discover upcoming and ongoing college events open for registration.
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

        {loading ? (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] overflow-hidden animate-pulse'
              >
                <div className='h-48 w-full bg-[#101010]/10' />
                <div className='p-5 space-y-3'>
                  <div className='h-4 w-24 rounded bg-[#101010]/10' />
                  <div className='h-5 w-3/4 rounded bg-[#101010]/10' />
                  <div className='h-4 w-1/2 rounded bg-[#101010]/10' />
                  <div className='h-10 w-full rounded-xl bg-[#101010]/10 mt-2' />
                </div>
              </div>
            ))}
          </div>
        ) : !error && featuredEvents.length === 0 ? (
          <div className='rounded-2xl border border-[#101010]/15 bg-[#FFFFFF] p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
            <div className='flex items-start gap-3.5'>
              <span className='inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFDF38] border border-[#101010]/20 shrink-0'>
                <Calendar size={18} className='text-[#101010]' />
              </span>
              <div>
                <h3 className='text-base font-bold text-[#101010]'>
                  No upcoming or ongoing events right now
                </h3>
                <p className='text-sm text-[#101010]/70 mt-0.5'>
                  Check back soon for new college events, or browse the full archive.
                </p>
              </div>
            </div>
            <Link
              to='/events'
              className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#27C77B] px-5 py-2.5 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all shrink-0'
            >
              <span>Browse All Events</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : !error ? (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {featuredEvents.map(({ ev, status }, index) => {
              const eventImage = featuredEventImages[index];

              return (
                <article
                  key={ev._id}
                  className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden flex flex-col justify-between'
                >
                  <Link
                    to={`/events/${ev._id}`}
                    className='block h-48 w-full overflow-hidden border-b border-[#101010]/10 bg-[#F7F7F5] relative'
                  >
                    {eventImage ? (
                      <img
                        src={eventImage}
                        alt={ev.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = eventCulturalImg;
                        }}
                        className='w-full h-full object-cover hover:scale-105 transition-transform duration-300'
                      />
                    ) : (
                      <div className='w-full h-full flex flex-col items-center justify-center gap-2 text-[#101010]/45'>
                        <Calendar size={26} />
                        <span className='text-xs font-semibold uppercase tracking-wider'>
                          Campus Event
                        </span>
                      </div>
                    )}
                    {status === 'ongoing' && (
                      <span className='absolute top-3 left-3 inline-block rounded-lg bg-[#27C77B] border border-[#101010]/20 px-2.5 py-1 text-xs font-bold text-[#101010]'>
                        Ongoing
                      </span>
                    )}
                  </Link>

                  <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                    <div className='space-y-3'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <span className='inline-block rounded-lg bg-[#FFDF38] border border-[#101010]/15 px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                          {ev.category || 'General'}
                        </span>
                        <span className='inline-block rounded-lg bg-[#F7F7F5] border border-[#101010]/15 px-2.5 py-0.5 text-xs font-bold text-[#101010]'>
                          {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
                        </span>
                      </div>

                      <h3 className='text-lg font-bold text-[#101010] leading-snug line-clamp-2'>
                        <Link to={`/events/${ev._id}`} className='hover:underline'>
                          {ev.title}
                        </Link>
                      </h3>

                      <div className='space-y-1.5 text-sm text-[#101010]/75'>
                        {ev.college?.name && (
                          <div className='flex items-center gap-2'>
                            <Building2 size={14} className='shrink-0 text-[#101010]/70' />
                            <span className='font-medium truncate'>{ev.college.name}</span>
                          </div>
                        )}
                        <div className='flex items-center gap-2'>
                          <Calendar size={14} className='shrink-0 text-[#101010]/70' />
                          <span>{formatEventDate(ev)}</span>
                        </div>
                        <div className='flex items-center gap-2'>
                          <MapPin size={14} className='shrink-0 text-[#101010]/70' />
                          <span className='truncate'>{ev.venue || 'Campus Venue'}</span>
                        </div>
                      </div>
                    </div>

                    <div className='pt-1'>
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
              );
            })}
          </div>
        ) : null}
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

        {!loading && !error && colleges.length === 0 ? (
          <div className='rounded-2xl border border-[#101010]/15 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
            No verified colleges listed yet.
          </div>
        ) : (
          <div
            className={`grid gap-5 ${colleges.length === 1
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
                className='group flex items-center justify-between gap-4 rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs hover:border-[#101010]/25 transition-colors'
              >
                <div className='flex items-center gap-4 min-w-0'>
                  {col.logo ? (
                    <img
                      src={col.logo}
                      alt={`${col.name} logo`}
                      className='w-12 h-12 rounded-xl object-cover border border-[#101010]/15 shrink-0 bg-[#F7F7F5]'
                    />
                  ) : (
                    <span className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFDF38] border border-[#101010]/15 text-[#101010] shrink-0'>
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
