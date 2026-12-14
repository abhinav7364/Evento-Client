import React, { useEffect, useMemo, useState } from 'react';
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
  location: '',
  date: '',
  participationType: '',
  isPaid: '',
};

const ITEMS_PER_PAGE = 9;

const CONTROL_CLASS =
  'w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors';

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

  const fetchEvents = async (activeFilters = INITIAL_FILTERS) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (activeFilters.search.trim()) params.set('search', activeFilters.search.trim());
      if (activeFilters.college) params.set('college', activeFilters.college);
      if (activeFilters.category.trim()) params.set('category', activeFilters.category.trim());
      if (activeFilters.location.trim()) params.set('location', activeFilters.location.trim());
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
  };

  useEffect(() => {
    fetchEvents(INITIAL_FILTERS);
    apiRequest('/colleges')
      .then((res) => setColleges(res.data || []))
      .catch(() => { });
  }, []);

  const handleTextChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleInstantFilter = (name, value) => {
    const next = { ...filters, [name]: value };
    setFilters(next);
    fetchEvents(next);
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
    if (appliedFilters.location) chips.push({ key: 'location', label: `Venue: ${appliedFilters.location}` });
    if (appliedFilters.date) chips.push({ key: 'date', label: `Date: ${appliedFilters.date}` });
    if (appliedFilters.participationType) {
      chips.push({ key: 'participationType', label: `Type: ${appliedFilters.participationType}` });
    }
    if (appliedFilters.isPaid !== '') {
      chips.push({ key: 'isPaid', label: appliedFilters.isPaid === 'true' ? 'Paid' : 'Free' });
    }
    return chips;
  }, [appliedFilters, colleges]);

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <section className='rounded-3xl border border-border bg-gradient-to-br from-primary-bg via-surface to-[#EDE5FB] p-6 sm:p-8 shadow-xs'>
        <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4'>
          <div className='space-y-2'>
            <span className='inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-primary'>
              <Sparkles size={13} />
              <span>Campus Discovery</span>
            </span>
            <h1 className='text-2xl sm:text-4xl font-bold text-text tracking-tight'>
              Explore Campus Events
            </h1>
            <p className='text-sm sm:text-base text-text-muted max-w-2xl'>
              Discover hackathons, cultural showcases, technical competitions, and workshops hosted
              by verified colleges.
            </p>
          </div>
          <div className='self-start sm:self-auto rounded-full border border-border bg-surface px-4 py-2 text-sm font-bold text-primary shadow-2xs'>
            {loading ? 'Loading...' : `${sortedEvents.length} Events`}
          </div>
        </div>
      </section>

      {/* Search & Filter Section */}
      <form
        onSubmit={handleSearch}
        aria-label='Event filters'
        className='rounded-2xl border border-border bg-surface p-4 sm:p-5 shadow-xs space-y-4'
      >
        {/* Top Search Row */}
        <div className='flex flex-col md:flex-row gap-2.5'>
          <div className='relative flex-1 min-w-0'>
            <Search
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              type='text'
              name='search'
              value={filters.search}
              placeholder='Search events by title...'
              onChange={handleTextChange}
              className='w-full rounded-xl border border-border-strong bg-bg/60 pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
            />
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <button
              type='button'
              onClick={() => setShowMobileFilters((prev) => !prev)}
              aria-expanded={showMobileFilters}
              className='md:hidden inline-flex items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
            >
              <SlidersHorizontal size={15} />
              <span>Filters</span>
              {activeChipList.length > 0 && (
                <span className='inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-white text-xs font-bold'>
                  {activeChipList.length}
                </span>
              )}
              {showMobileFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            <button
              type='button'
              onClick={() => setShowMoreFilters((prev) => !prev)}
              aria-expanded={showMoreFilters}
              className='hidden md:inline-flex items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
            >
              <SlidersHorizontal size={15} />
              <span>More Filters</span>
              {(filters.category || filters.location) && (
                <span className='inline-flex items-center justify-center w-2 h-2 rounded-full bg-primary' />
              )}
              {showMoreFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            <button
              type='submit'
              className='inline-flex items-center gap-1.5 justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs'
            >
              <Search size={15} />
              <span>Search</span>
            </button>

            {activeChipList.length > 0 && (
              <button
                type='button'
                onClick={handleReset}
                className='inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible on Mobile, Always Horizontal on Desktop */}
        <div className={`${showMobileFilters ? 'block' : 'hidden'} md:block space-y-4`}>
          {/* Main Filters */}
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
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
                onChange={(e) => handleInstantFilter('college', e.target.value)}
                className={CONTROL_CLASS}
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
              <label htmlFor='filter-date' className='block text-xs font-semibold text-text-muted mb-1'>
                Date
              </label>
              <input
                id='filter-date'
                type='date'
                name='date'
                value={filters.date}
                onChange={(e) => handleInstantFilter('date', e.target.value)}
                className={CONTROL_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor='filter-participation'
                className='block text-xs font-semibold text-text-muted mb-1'
              >
                Participation Type
              </label>
              <select
                id='filter-participation'
                name='participationType'
                value={filters.participationType}
                onChange={(e) => handleInstantFilter('participationType', e.target.value)}
                className={CONTROL_CLASS}
              >
                <option value=''>All Types</option>
                <option value='individual'>Individual</option>
                <option value='team'>Team</option>
                <option value='both'>Both</option>
              </select>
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
                onChange={(e) => handleInstantFilter('isPaid', e.target.value)}
                className={CONTROL_CLASS}
              >
                <option value=''>All Pricing</option>
                <option value='false'>Free</option>
                <option value='true'>Paid</option>
              </select>
            </div>
          </div>

          {/* Mobile More Filters Toggle */}
          <div className='md:hidden'>
            <button
              type='button'
              onClick={() => setShowMoreFilters((prev) => !prev)}
              aria-expanded={showMoreFilters}
              className='inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark'
            >
              <span>{showMoreFilters ? 'Hide extra filters' : 'More filters (Category & Venue)'}</span>
              {showMoreFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>

          {/* Expandable Additional Filters */}
          {showMoreFilters && (
            <div className='pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end'>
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
                  onChange={handleTextChange}
                  className={CONTROL_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor='filter-location'
                  className='block text-xs font-semibold text-text-muted mb-1'
                >
                  Location / Venue
                </label>
                <input
                  id='filter-location'
                  type='text'
                  name='location'
                  value={filters.location}
                  placeholder='e.g. Main Hall'
                  onChange={handleTextChange}
                  className={CONTROL_CLASS}
                />
              </div>

              <div className='flex gap-2'>
                <button
                  type='submit'
                  className='inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors'
                >
                  Apply Filters
                </button>
                <button
                  type='button'
                  onClick={handleReset}
                  className='inline-flex items-center justify-center rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Active Filter Chips */}
        {activeChipList.length > 0 && (
          <div className='pt-3 border-t border-border flex flex-wrap items-center gap-2'>
            <span className='text-xs font-semibold text-text-muted'>Active filters:</span>
            {activeChipList.map((chip) => (
              <span
                key={chip.key}
                className='inline-flex items-center gap-1.5 rounded-full bg-primary-bg border border-border px-3 py-1 text-xs font-semibold text-primary'
              >
                <span>{chip.label}</span>
                <button
                  type='button'
                  onClick={() => removeSingleFilter(chip.key)}
                  aria-label={`Remove ${chip.label}`}
                  className='hover:text-primary-dark transition-colors'
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </form>

      {/* Toolbar */}
      <div className='rounded-xl border border-border bg-surface px-4 py-3 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
        <div className='text-sm font-medium text-text-muted'>
          {loading
            ? 'Searching events...'
            : `Showing ${paginatedEvents.length} of ${sortedEvents.length} events`}
        </div>

        <div className='flex items-center gap-2.5'>
          <select
            aria-label='Sort events'
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className='rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-sm text-text focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
          >
            <option value='dateAsc'>Date: Soonest</option>
            <option value='dateDesc'>Date: Latest</option>
            <option value='feeAsc'>Fee: Low to High</option>
            <option value='feeDesc'>Fee: High to Low</option>
          </select>

          <div
            className='inline-flex rounded-lg border border-border-strong overflow-hidden'
            role='group'
            aria-label='View layout'
          >
            <button
              type='button'
              onClick={() => setViewMode('grid')}
              title='Grid view'
              aria-label='Grid view'
              className={`p-2 transition-colors ${viewMode === 'grid'
                  ? 'bg-primary text-white'
                  : 'bg-surface text-text-muted hover:text-primary'
                }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type='button'
              onClick={() => setViewMode('list')}
              title='List view'
              aria-label='List view'
              className={`p-2 transition-colors ${viewMode === 'list'
                  ? 'bg-primary text-white'
                  : 'bg-surface text-text-muted hover:text-primary'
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
            className='inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
          >
            <RotateCcw size={15} />
            <span>Clear All Filters</span>
          </button>
        </div>
      )}

      {/* Event Cards */}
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
                className={`rounded-2xl border border-border bg-surface shadow-xs overflow-hidden hover:border-primary/50 hover:shadow-sm transition-all flex ${viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
                  }`}
              >
                {/* Event Banner / Visual Placeholder */}
                <Link
                  to={`/events/${ev._id}`}
                  className={`block shrink-0 bg-gradient-to-br from-[#211A2D] via-[#49258C] to-[#7041C6] relative overflow-hidden ${viewMode === 'list' ? 'h-40 sm:h-auto sm:w-56' : 'h-36 w-full'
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
                      <span className='inline-flex items-center gap-1 self-start rounded-full bg-white/15 border border-white/20 px-2.5 py-0.5 text-[11px] font-semibold'>
                        <Sparkles size={11} />
                        <span>{ev.category || 'Campus Event'}</span>
                      </span>
                      <div className='flex items-center justify-between text-xs text-purple-100/85'>
                        <span>{ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</span>
                        <Calendar size={16} className='text-purple-200' />
                      </div>
                    </div>
                  )}
                </Link>

                {/* Card Body */}
                <div className='flex-1 p-5 flex flex-col justify-between gap-4'>
                  <div className='space-y-2.5'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='inline-block rounded-full bg-primary-bg px-2.5 py-0.5 text-xs font-semibold text-primary'>
                        {ev.category || 'General'}
                      </span>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${ev.isPaid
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

                    <h2 className='text-lg font-bold text-text'>
                      <Link
                        to={`/events/${ev._id}`}
                        className='hover:text-primary transition-colors'
                      >
                        {ev.title}
                      </Link>
                    </h2>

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

                      {ev.maxParticipants && (
                        <div className='flex items-center gap-2'>
                          <Users size={14} className='shrink-0 text-primary' />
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className='flex items-center justify-center gap-3 pt-2'>
              <button
                type='button'
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className='inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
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
                className='inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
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
