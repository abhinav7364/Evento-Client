import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import './ExploreEvents.css';

const INITIAL_FILTERS = {
  search: '',
  college: '',
  category: '',
  area: '',
  date: '',
  participationType: '',
  isPaid: '',
};

const ITEMS_PER_PAGE = 9;

const BAR_CONTROL_BASE =
  'h-10 rounded-lg border px-3 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:outline-none focus:border-[#101010] focus:ring-2 focus:ring-[#101010]/15 transition-colors';

const getFilterControlClass = (isSelected) =>
  `${BAR_CONTROL_BASE} ${
    isSelected
      ? 'bg-[#FFDF38]/15 border-[#101010] font-semibold'
      : 'bg-[#FFFFFF] border-[#101010]/15'
  }`;

export default function ExploreEvents() {
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [sortBy, setSortBy] = useState('dateAsc');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = useCallback(async (activeFilters = INITIAL_FILTERS) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeFilters.search.trim()) params.set('search', activeFilters.search.trim());
      if (activeFilters.college) params.set('college', activeFilters.college);
      if (activeFilters.category.trim()) params.set('category', activeFilters.category.trim());
      if (activeFilters.area.trim()) params.set('area', activeFilters.area.trim());
      if (activeFilters.date) params.set('date', activeFilters.date);
      if (activeFilters.participationType) {
        params.set('participationType', activeFilters.participationType);
      }
      if (activeFilters.isPaid !== '') params.set('isPaid', activeFilters.isPaid);

      const qs = params.toString();
      const data = await apiRequest(`/events${qs ? `?${qs}` : ''}`);
      setEvents(data.events || []);
      setAppliedFilters(activeFilters);
      setPage(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest('/events')
      .then((data) => {
        if (!active) return;
        setEvents(data.events || []);
        setAppliedFilters(INITIAL_FILTERS);
        setPage(1);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    apiRequest('/colleges')
      .then((res) => {
        if (active) setColleges(res.data || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setSortBy('dateAsc');
    fetchEvents(INITIAL_FILTERS);
  };

  const removeSingleFilter = (key) => {
    const next = { ...appliedFilters, [key]: '' };
    setFilters(next);
    fetchEvents(next);
  };

  const sortedEvents = useMemo(() => {
    const list = [...events];
    if (sortBy === 'dateAsc') {
      return list.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
    }
    if (sortBy === 'dateDesc') {
      return list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    }
    if (sortBy === 'feeAsc') {
      return list.sort((a, b) => (Number(a.fee) || 0) - (Number(b.fee) || 0));
    }
    if (sortBy === 'feeDesc') {
      return list.sort((a, b) => (Number(b.fee) || 0) - (Number(a.fee) || 0));
    }
    return list;
  }, [events, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedEvents.length / ITEMS_PER_PAGE));
  const paginatedEvents = sortedEvents.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const activeChipList = useMemo(() => {
    const chips = [];
    if (appliedFilters.search) chips.push({ key: 'search', label: `Search: ${appliedFilters.search}` });
    if (appliedFilters.college) {
      const col = colleges.find((c) => c._id === appliedFilters.college);
      chips.push({ key: 'college', label: `College: ${col?.name || 'Selected'}` });
    }
    if (appliedFilters.category) chips.push({ key: 'category', label: `Category: ${appliedFilters.category}` });
    if (appliedFilters.area) chips.push({ key: 'area', label: `Area: ${appliedFilters.area}` });
    if (appliedFilters.date) chips.push({ key: 'date', label: `Date: ${appliedFilters.date}` });
    if (appliedFilters.participationType) {
      chips.push({ key: 'participationType', label: `Type: ${appliedFilters.participationType}` });
    }
    if (appliedFilters.isPaid !== '') {
      chips.push({ key: 'isPaid', label: appliedFilters.isPaid === 'true' ? 'Paid' : 'Free' });
    }
    return chips;
  }, [appliedFilters, colleges]);

  const hasAnyFilterOrSort =
    activeChipList.length > 0 ||
    Object.values(filters).some((val) => String(val).trim() !== '') ||
    sortBy !== 'dateAsc';

  return (
    <div className='space-y-4'>
      {/* 1. Compact Page Header */}
      <section className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-1'>
        <div>
          <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
            Discover Campus Events
          </h1>
          <p className='text-sm text-text-muted mt-0.5'>
            Find hackathons, fests, workshops and competitions across colleges.
          </p>
        </div>
        <span className='self-start sm:self-auto rounded-full border border-[#101010]/20 bg-[#FFFFFF] px-3.5 py-1 text-xs font-bold text-[#101010]'>
          {loading ? 'Loading...' : `${sortedEvents.length} Events`}
        </span>
      </section>

      {/* 2. Single Compact Horizontal Filter Bar */}
      <form
        onSubmit={handleSearch}
        aria-label='Event filters'
        className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-3.5 sm:p-4 shadow-xs space-y-3'
      >
        <div className='flex flex-col lg:flex-row lg:items-center gap-2.5'>
          {/* Search Input + Mobile Search & Filters Toggle */}
          <div className='flex items-center gap-2 flex-1 min-w-0'>
            <div className='relative flex-1 min-w-0'>
              <Search
                size={16}
                className='absolute left-3 top-1/2 -translate-y-1/2 text-[#101010]/45 pointer-events-none'
              />
              <input
                type='text'
                name='search'
                value={filters.search}
                placeholder='Search events, activities, skills, fests...'
                onChange={handleFilterChange}
                className='w-full h-10 rounded-lg border border-[#101010]/15 bg-[#F7F7F5] pl-9 pr-3 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:bg-[#FFFFFF] focus:outline-none focus:border-[#101010] focus:ring-2 focus:ring-[#101010]/15 transition-colors'
              />
            </div>

            <button
              type='submit'
              className='lg:hidden inline-flex items-center justify-center h-10 rounded-lg border border-[#101010] bg-[#101010] px-3.5 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#101010] hover:bg-[#292929] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0'
            >
              Search
            </button>

            <button
              type='button'
              onClick={() => setShowMobileFilters((prev) => !prev)}
              aria-expanded={showMobileFilters}
              className='lg:hidden inline-flex items-center gap-1.5 h-10 rounded-lg border border-[#101010]/30 bg-[#FFFFFF] px-3 text-sm font-semibold text-[#101010] hover:bg-[#101010] hover:text-[#FFFFFF] hover:border-[#101010] transition-colors shrink-0'
            >
              <SlidersHorizontal size={15} />
              <span>Filters</span>
              {activeChipList.length > 0 && (
                <span className='inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[#101010] text-[#FFFFFF] text-xs font-bold'>
                  {activeChipList.length}
                </span>
              )}
              {showMobileFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {/* Inline Main Filters (Horizontal on Desktop, Collapsible on Mobile) */}
          <div
            className={`${
              showMobileFilters ? 'grid' : 'hidden'
            } lg:flex lg:flex-wrap xl:flex-nowrap grid-cols-1 sm:grid-cols-2 items-center gap-2`}
          >
            <input
              aria-label='Date'
              type='date'
              name='date'
              value={filters.date}
              onChange={handleFilterChange}
              className={getFilterControlClass(Boolean(filters.date))}
            />

            <input
              aria-label='Area'
              type='text'
              name='area'
              value={filters.area}
              placeholder='Enter college area'
              onChange={handleFilterChange}
              className={`${getFilterControlClass(Boolean(filters.area.trim()))} lg:w-44`}
            />

            <select
              aria-label='Participation Type'
              name='participationType'
              value={filters.participationType}
              onChange={handleFilterChange}
              className={getFilterControlClass(Boolean(filters.participationType))}
            >
              <option value=''>Type</option>
              <option value='individual'>Individual</option>
              <option value='team'>Team</option>
              <option value='both'>Both</option>
            </select>

            <button
              type='button'
              onClick={() => setShowMoreFilters((prev) => !prev)}
              aria-expanded={showMoreFilters}
              className='inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-[#101010]/20 bg-[#F7F7F5] px-3 text-sm font-semibold text-[#101010] hover:bg-[#101010]/5 transition-colors whitespace-nowrap'
            >
              <SlidersHorizontal size={14} />
              <span>More</span>
              {(filters.college || filters.category || filters.isPaid !== '') && (
                <span className='w-2 h-2 rounded-full bg-[#FFDF38] border border-[#101010]' />
              )}
              {showMoreFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            <button
              type='submit'
              className='hidden lg:inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-[#101010] bg-[#101010] px-4 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#101010] hover:bg-[#292929] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap'
            >
              <span>Search</span>
            </button>

            {hasAnyFilterOrSort && (
              <button
                type='button'
                onClick={handleReset}
                className='inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-[#101010]/30 bg-[#FFFFFF] px-3 text-sm font-semibold text-[#101010] hover:bg-[#101010] hover:text-[#FFFFFF] hover:border-[#101010] transition-colors whitespace-nowrap'
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Additional Filters (College, Category & Pricing) */}
        {showMoreFilters && (
          <div
            className={`pt-3.5 px-3 pb-3 rounded-xl border border-[#101010]/10 bg-[#F7F7F5]/60 ${
              showMobileFilters ? 'grid' : 'hidden'
            } lg:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end`}
          >
            <div>
              <label
                htmlFor='filter-college'
                className='block text-xs font-semibold text-text-muted mb-1'
              >
                College
              </label>
              <select
                id='filter-college'
                name='college'
                value={filters.college}
                onChange={handleFilterChange}
                className={`w-full ${getFilterControlClass(Boolean(filters.college))}`}
              >
                <option value=''>All Colleges</option>
                {colleges.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor='filter-category'
                className='block text-xs font-semibold text-text-muted mb-1'
              >
                Category
              </label>
              <input
                id='filter-category'
                type='text'
                name='category'
                value={filters.category}
                placeholder='e.g. Tech, Cultural'
                onChange={handleFilterChange}
                className={`w-full ${getFilterControlClass(Boolean(filters.category.trim()))}`}
              />
            </div>

            <div>
              <label
                htmlFor='filter-pricing'
                className='block text-xs font-semibold text-text-muted mb-1'
              >
                Pricing
              </label>
              <select
                id='filter-pricing'
                name='isPaid'
                value={filters.isPaid}
                onChange={handleFilterChange}
                className={`w-full ${getFilterControlClass(filters.isPaid !== '')}`}
              >
                <option value=''>All Pricing</option>
                <option value='false'>Free</option>
                <option value='true'>Paid</option>
              </select>
            </div>

            <div className='flex items-center'>
              <button
                type='submit'
                className='inline-flex items-center justify-center h-10 rounded-lg border border-[#101010] bg-[#101010] px-4 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#101010] hover:bg-[#292929] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Active Filter Chips */}
        {activeChipList.length > 0 && (
          <div className='pt-2.5 border-t border-[#101010]/10 flex flex-wrap items-center gap-2'>
            <span className='text-xs font-semibold text-[#101010]/70'>Active:</span>
            {activeChipList.map((chip) => (
              <span
                key={chip.key}
                className='inline-flex items-center gap-1.5 rounded-full bg-[#FFDF38]/20 border border-[#101010]/20 px-2.5 py-0.5 text-xs font-semibold text-[#101010]'
              >
                <span>{chip.label}</span>
                <button
                  type='button'
                  onClick={() => removeSingleFilter(chip.key)}
                  aria-label={`Remove ${chip.label}`}
                  className='hover:text-[#101010]/70 transition-colors'
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </form>

      {/* 3. Event Listing Immediately Below Filters */}
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1'>
        <div className='flex items-center gap-3'>
          <h2 className='text-lg font-bold text-text'>Discover Events</h2>
          <span className='text-xs sm:text-sm text-text-muted'>
            {loading
              ? 'Searching...'
              : `Showing ${paginatedEvents.length} of ${sortedEvents.length}`}
          </span>
        </div>

        <div className='flex items-center gap-2.5'>
          <select
            aria-label='Sort events'
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className='h-9 rounded-lg border border-border-strong bg-surface px-3 text-sm text-text focus:outline-none focus:border-[#101010] focus:ring-2 focus:ring-[#101010]/15'
          >
            <option value='dateAsc'>Date: Soonest</option>
            <option value='dateDesc'>Date: Latest</option>
            <option value='feeAsc'>Fee: Low to High</option>
            <option value='feeDesc'>Fee: High to Low</option>
          </select>

          <div
            className='inline-flex h-9 rounded-lg border border-[#101010]/25 overflow-hidden'
            role='group'
            aria-label='View layout'
          >
            <button
              type='button'
              onClick={() => setViewMode('grid')}
              title='Grid view'
              aria-label='Grid view'
              className={`px-2.5 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#101010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#101010]/65 hover:text-[#101010]'
              }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type='button'
              onClick={() => setViewMode('list')}
              title='List view'
              aria-label='List view'
              className={`px-2.5 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#101010] text-[#FFFFFF]'
                  : 'bg-[#FFFFFF] text-[#101010]/65 hover:text-[#101010]'
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Loading / Error / Empty States */}
      {loading && (
        <div className='rounded-2xl border border-border bg-surface p-8 text-center text-sm text-text-muted'>
          Loading published events...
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

      {!loading && !error && sortedEvents.length === 0 && (
        <div className='rounded-2xl border border-border bg-surface p-10 text-center space-y-3'>
          <p className='text-sm text-text-muted'>
            No published events match your current filters.
          </p>
          <button
            type='button'
            onClick={handleReset}
            className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010]/30 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#101010] hover:bg-[#101010] hover:text-[#FFFFFF] hover:border-[#101010] transition-colors'
          >
            <RotateCcw size={15} />
            <span>Clear All Filters</span>
          </button>
        </div>
      )}

      {/* Three-Column Event Grid / List */}
      {!loading && paginatedEvents.length > 0 && (
        <>
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
                : 'flex flex-col gap-4'
            }
          >
            {paginatedEvents.map((ev) => (
              <article
                key={ev._id}
                className={`rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden hover:border-[#101010]/35 hover:shadow-md transition-all flex ${
                  viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
                }`}
              >
                {/* Prominent Event Banner */}
                <Link
                  to={`/events/${ev._id}`}
                  className={`block shrink-0 bg-gradient-to-br from-[#101010] via-[#262626] to-[#3a3a3a] relative overflow-hidden ${
                    viewMode === 'list' ? 'h-44 sm:h-auto sm:w-64' : 'h-44 w-full'
                  }`}
                >
                  {ev.banner ? (
                    <img
                      src={ev.banner}
                      alt={ev.title}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-full h-full flex flex-col justify-between p-4 text-white'>
                      <div className='flex items-center justify-between gap-2'>
                        <span className='inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-semibold'>
                          <Sparkles size={11} />
                          <span>{ev.category || 'Campus Event'}</span>
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            ev.isPaid
                              ? 'bg-amber-400/90 text-[#211A2D]'
                              : 'bg-emerald-400/90 text-[#211A2D]'
                          }`}
                        >
                          {ev.isPaid ? `₹${ev.fee}` : 'Free'}
                        </span>
                      </div>

                      <div className='space-y-1'>
                        <div className='inline-flex items-center gap-1.5 text-xs font-semibold text-white/90'>
                          <Calendar size={14} />
                          <span>
                            {ev.date ? new Date(ev.date).toLocaleDateString() : 'Date TBA'}
                            {ev.time ? ` • ${ev.time}` : ''}
                          </span>
                        </div>
                        <div className='inline-flex items-center gap-1.5 text-xs text-white/75 ml-0 sm:block truncate'>
                          <MapPin size={13} className='inline mr-1' />
                          <span>{ev.venue}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </Link>

                {/* Card Body */}
                <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                  <div className='space-y-2.5'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='inline-block rounded-full bg-[#FFDF38]/40 border border-[#101010]/15 px-2.5 py-0.5 text-xs font-semibold text-[#101010]'>
                        {ev.category || 'General'}
                      </span>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ev.isPaid
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-[#27C77B]/20 text-[#101010] border border-[#101010]/15'
                        }`}
                      >
                        {ev.isPaid ? `₹${ev.fee}` : 'Free'}
                      </span>
                      <span className='inline-block rounded-full bg-surface-muted border border-border px-2.5 py-0.5 text-xs font-medium text-text-muted capitalize'>
                        {ev.participationType || 'individual'}
                      </span>
                    </div>

                    <h3 className='text-xl font-bold text-text leading-snug'>
                      <Link
                        to={`/events/${ev._id}`}
                        className='hover:underline transition-colors'
                      >
                        {ev.title}
                      </Link>
                    </h3>

                    {ev.description && (
                      <p className='text-sm text-text-muted line-clamp-2'>{ev.description}</p>
                    )}

                    <div className='space-y-1.5 text-sm pt-1'>
                      <div className='flex items-center gap-2 font-medium text-text'>
                        <Calendar size={15} className='shrink-0 text-[#101010]/70' />
                        <span>
                          {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}
                          {ev.time ? ` • ${ev.time}` : ''}
                        </span>
                      </div>

                      <div className='flex items-center gap-2 font-medium text-text'>
                        <MapPin size={15} className='shrink-0 text-[#101010]/70' />
                        <span>{ev.venue}</span>
                      </div>

                      {ev.college && (
                        <div className='flex items-center gap-2 text-text-muted'>
                          <Building2 size={14} className='shrink-0 text-[#101010]/70' />
                          <Link
                            to={`/colleges/${ev.college._id}`}
                            className='font-medium text-[#101010] hover:underline truncate'
                          >
                            {ev.college.name}
                          </Link>
                        </div>
                      )}

                      {ev.maxParticipants && (
                        <div className='flex items-center gap-2 text-text-muted'>
                          <Users size={14} className='shrink-0 text-[#101010]/70' />
                          <span>
                            {ev.reservedParticipants || 0} / {ev.maxParticipants} seats filled
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='pt-3 border-t border-border flex justify-end'>
                    <Link
                      to={`/events/${ev._id}`}
                      className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#101010] shadow-[2px_2px_0px_#101010] hover:text-[#27C77B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#101010] focus-visible:ring-offset-1 transition-colors'
                    >
                      <span>View Details</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className='flex items-center justify-center gap-3 pt-2'>
              <button
                type='button'
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010]/30 bg-[#FFFFFF] px-3.5 py-2 text-sm font-semibold text-[#101010] hover:bg-[#101010] hover:text-[#FFFFFF] hover:border-[#101010] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#FFFFFF] disabled:hover:text-[#101010] transition-colors'
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <span className='text-sm font-medium text-text-muted px-2'>
                Page <span className='font-bold text-text'>{page}</span> of{' '}
                <span className='font-bold text-text'>{totalPages}</span>
              </span>

              <button
                type='button'
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010]/30 bg-[#FFFFFF] px-3.5 py-2 text-sm font-semibold text-[#101010] hover:bg-[#101010] hover:text-[#FFFFFF] hover:border-[#101010] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#FFFFFF] disabled:hover:text-[#101010] transition-colors'
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
