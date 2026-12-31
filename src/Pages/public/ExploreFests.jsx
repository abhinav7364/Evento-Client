import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, Calendar, MapPin, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../services/api';
import eventCulturalImg from '../../assets/event-cultural.jpg';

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

export default function ExploreFests() {
  const [fests, setFests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchFests = async () => {
      try {
        const res = await apiRequest('/fests');
        if (!cancelled) {
          setFests(res.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load fests.');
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

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  return (
    <div className='space-y-8 pb-10 text-[#101010]'>
      {/* Page Heading */}
      <header className='space-y-2'>
        <h1 className='text-3xl sm:text-4xl font-extrabold text-[#101010] tracking-tight'>
          Explore College Fests
        </h1>
        <p className='text-sm sm:text-base text-[#101010]/70 max-w-2xl'>
          Discover upcoming fests and celebrations hosted by colleges.
        </p>
      </header>

      {/* Loading State */}
      {loading && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] overflow-hidden animate-pulse'
            >
              <div className='h-44 w-full bg-[#101010]/10' />
              <div className='p-5 space-y-3'>
                <div className='h-5 w-2/3 rounded bg-[#101010]/10' />
                <div className='h-4 w-1/2 rounded bg-[#101010]/10' />
                <div className='h-4 w-3/4 rounded bg-[#101010]/10' />
                <div className='h-10 w-full rounded-xl bg-[#101010]/10 mt-2' />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State with Retry */}
      {!loading && error && (
        <div
          role='alert'
          className='rounded-2xl border border-red-300 bg-red-50 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'
        >
          <div className='flex items-start gap-3 text-red-800'>
            <AlertCircle size={20} className='shrink-0 mt-0.5' />
            <div>
              <h2 className='text-sm font-bold'>Unable to load fests</h2>
              <p className='text-sm text-red-700 mt-0.5'>{error}</p>
            </div>
          </div>
          <button
            type='button'
            onClick={handleRetry}
            className='inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#101010] border border-[#101010]/20 hover:bg-[#F7F7F5] transition-colors shrink-0 cursor-pointer'
          >
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && fests.length === 0 && (
        <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-8 text-center space-y-4'>
          <div className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFDF38] border border-[#101010]/20 mx-auto'>
            <Calendar size={22} className='text-[#101010]' />
          </div>
          <div className='space-y-1'>
            <h2 className='text-lg font-bold text-[#101010]'>No published fests right now</h2>
            <p className='text-sm text-[#101010]/70 max-w-md mx-auto'>
              Check back soon for upcoming college fests, or browse individual campus events.
            </p>
          </div>
          <div>
            <Link
              to='/events'
              className='inline-flex items-center gap-2 rounded-xl bg-[#27C77B] px-5 py-2.5 text-sm font-bold text-[#101010] border border-[#101010] hover:bg-[#22b56f] transition-colors'
            >
              <span>Explore Events</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}

      {/* Fest Listing */}
      {!loading && !error && fests.length > 0 && (
        <div
          className={`grid gap-6 ${
            fests.length === 1
              ? 'grid-cols-1 max-w-sm mx-auto'
              : fests.length === 2
                ? 'grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {fests.map((fest) => {
            const collegeId = fest.college?._id;
            const festImage = fest.banner || eventCulturalImg;

            return (
              <article
                key={fest._id}
                className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] overflow-hidden shadow-xs flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#101010]/30 hover:shadow-md'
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
                  <div className='space-y-2.5'>
                    <h2 className='text-lg font-bold text-[#101010] line-clamp-2'>
                      {fest.title}
                    </h2>

                    {fest.description && (
                      <p className='text-sm text-[#101010]/70 line-clamp-2'>
                        {fest.description}
                      </p>
                    )}

                    <div className='space-y-1.5 text-sm text-[#101010]/75'>
                      <div className='flex items-center gap-2'>
                        <Calendar size={14} className='shrink-0 text-[#101010]/70' />
                        <span>{formatFestDateRange(fest.startDate, fest.endDate)}</span>
                      </div>
                      {fest.venue && (
                        <div className='flex items-center gap-2'>
                          <MapPin size={14} className='shrink-0 text-[#101010]/70' />
                          <span className='truncate'>{fest.venue}</span>
                        </div>
                      )}
                      {fest.college?.name && (
                        <div className='flex items-center gap-2'>
                          <Building2 size={14} className='shrink-0 text-[#101010]/70' />
                          <span className='font-medium truncate'>{fest.college.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='pt-2 flex flex-col gap-2'>
                    <Link
                      to={`/fests/${fest._id}`}
                      className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] border border-[#101010] shadow-[2px_2px_0px_#101010] hover:bg-[#292929] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] focus-visible:ring-offset-1 transition-colors'
                    >
                      <span>View Fest Details</span>
                      <ArrowRight size={15} />
                    </Link>

                    {collegeId && (
                      <Link
                        to={`/colleges/${collegeId}`}
                        className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#101010] border border-[#101010]/20 hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        <span>View College Profile</span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
