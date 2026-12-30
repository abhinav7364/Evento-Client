import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function ExploreColleges() {
  const [colleges, setColleges] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedLogos, setFailedLogos] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const fetchColleges = async () => {
      try {
        const res = await apiRequest('/colleges');
        if (!cancelled) {
          setColleges(res.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load colleges.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchColleges();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  };

  const handleLogoError = (collegeId) => {
    setFailedLogos((prev) => ({ ...prev, [collegeId]: true }));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredColleges = normalizedQuery
    ? colleges.filter((col) => {
      const name = String(col.name || '').toLowerCase();
      const address = String(col.address || '').toLowerCase();
      return name.includes(normalizedQuery) || address.includes(normalizedQuery);
    })
    : colleges;

  return (
    <div className='space-y-8 pb-10 text-[#101010]'>
      {/* Page Heading & Search */}
      <header className='flex flex-col md:flex-row md:items-end md:justify-between gap-5'>
        <div className='space-y-2'>
          <h1 className='text-3xl sm:text-4xl font-extrabold text-[#101010] tracking-tight'>
            Explore Colleges
          </h1>
          <p className='text-sm sm:text-base text-[#101010]/70 max-w-2xl'>
            Discover colleges hosting events and fests on Evento.
          </p>
        </div>

        <div className='relative w-full md:w-80 shrink-0'>
          <Search
            size={16}
            className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#101010]/45'
          />
          <input
            type='search'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Search by name or location...'
            aria-label='Search colleges by name or location'
            className='w-full rounded-xl border border-[#101010]/20 bg-[#FFFFFF] pl-10 pr-10 py-2.5 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:outline-none focus:border-[#101010] transition-colors'
          />
          {searchQuery && (
            <button
              type='button'
              onClick={() => setSearchQuery('')}
              aria-label='Clear search'
              className='absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#101010]/55 hover:text-[#101010] hover:bg-[#F7F7F5] transition-colors cursor-pointer'
            >
              <X size={15} />
            </button>
          )}
        </div>
      </header>

      {/* Loading State */}
      {loading && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-5 space-y-4 animate-pulse'
            >
              <div className='flex items-center gap-3.5'>
                <div className='w-12 h-12 rounded-xl bg-[#101010]/10 shrink-0' />
                <div className='flex-1 space-y-2'>
                  <div className='h-4 w-3/4 rounded bg-[#101010]/10' />
                  <div className='h-3 w-1/2 rounded bg-[#101010]/10' />
                </div>
              </div>
              <div className='h-10 w-full rounded-xl bg-[#101010]/10' />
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
              <h2 className='text-sm font-bold'>Unable to load colleges</h2>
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

      {/* Empty State (no colleges at all) */}
      {!loading && !error && colleges.length === 0 && (
        <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-8 text-center space-y-3'>
          <div className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFDF38] border border-[#101010]/20 mx-auto'>
            <Building2 size={22} className='text-[#101010]' />
          </div>
          <h2 className='text-lg font-bold text-[#101010]'>No colleges listed yet</h2>
          <p className='text-sm text-[#101010]/70 max-w-md mx-auto'>
            Verified host institutions will appear here once approved on Evento.
          </p>
        </div>
      )}

      {/* No Search Results State */}
      {!loading && !error && colleges.length > 0 && filteredColleges.length === 0 && (
        <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-8 text-center space-y-4'>
          <div className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFDF38] border border-[#101010]/20 mx-auto'>
            <Search size={20} className='text-[#101010]' />
          </div>
          <div className='space-y-1'>
            <h2 className='text-lg font-bold text-[#101010]'>No matching colleges</h2>
            <p className='text-sm text-[#101010]/70 max-w-md mx-auto'>
              No colleges matched &ldquo;{searchQuery.trim()}&rdquo;. Try a different name or
              location.
            </p>
          </div>
          <div>
            <button
              type='button'
              onClick={() => setSearchQuery('')}
              className='inline-flex items-center gap-2 rounded-xl bg-[#27C77B] px-5 py-2.5 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all cursor-pointer'
            >
              <span>Clear Search</span>
            </button>
          </div>
        </div>
      )}

      {/* Colleges Grid */}
      {!loading && !error && filteredColleges.length > 0 && (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredColleges.map((col) => {
            const showLogo = Boolean(col.logo) && !failedLogos[col._id];
            const isVerified = Boolean(
              col.isVerified === true || col.verified === true || col.status === 'verified'
            );

            return (
              <article
                key={col._id}
                className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs flex flex-col justify-between gap-5'
              >
                <div className='flex items-start gap-4 min-w-0'>
                  {showLogo ? (
                    <img
                      src={col.logo}
                      alt={`${col.name} logo`}
                      onError={() => handleLogoError(col._id)}
                      className='w-12 h-12 rounded-xl object-cover border border-[#101010]/15 shrink-0 bg-[#F7F7F5]'
                    />
                  ) : (
                    <span className='inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFDF38] border border-[#101010]/15 text-[#101010] shrink-0'>
                      <Building2 size={22} />
                    </span>
                  )}

                  <div className='min-w-0 flex-1 space-y-1.5'>
                    <div className='flex items-start justify-between gap-2'>
                      <h2 className='text-base font-bold text-[#101010] leading-snug line-clamp-2'>
                        {col.name}
                      </h2>
                      {isVerified && (
                        <span className='inline-flex items-center gap-1 rounded-md bg-[#27C77B]/20 border border-[#101010]/15 px-2 py-0.5 text-[11px] font-bold text-[#101010] shrink-0'>
                          <BadgeCheck size={12} />
                          <span>Verified</span>
                        </span>
                      )}
                    </div>

                    <p className='text-sm text-[#101010]/70 flex items-start gap-1.5'>
                      <MapPin size={14} className='shrink-0 mt-0.5 text-[#101010]/60' />
                      <span className='line-clamp-2'>{col.address || 'Location unavailable'}</span>
                    </p>
                  </div>
                </div>

                <Link
                  to={`/colleges/${col._id}`}
                  className='inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#27C77B] px-4 py-2.5 text-sm font-bold text-[#101010] border-2 border-[#101010] shadow-[3px_3px_0px_#101010] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_#101010] transition-all'
                >
                  <span>View College</span>
                  <ArrowRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
