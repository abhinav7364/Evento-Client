import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import NavBar from '../../components/NavBar';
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

export default function ExploreEvents() {
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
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
    <div className='explore-page'>
      <NavBar />

      {/* Straight Filter Bar Directly Under NavBar */}
      <section className='explore-bar-wrapper' aria-label='Event filters'>
        <form className='explore-bar-inner' onSubmit={handleSearch}>
          <div className='explore-straight-bar'>
            <div className='explore-search-input-wrap'>
              <Search size={16} className='explore-search-icon' />
              <input
                type='text'
                name='search'
                value={filters.search}
                placeholder='Search events...'
                onChange={handleTextChange}
              />
            </div>

            <select
              aria-label='College'
              className='explore-bar-control explore-bar-select'
              name='college'
              value={filters.college}
              onChange={(e) => handleInstantFilter('college', e.target.value)}
            >
              <option value=''>All Colleges</option>
              {colleges.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label='Participation Type'
              className='explore-bar-control explore-bar-select'
              name='participationType'
              value={filters.participationType}
              onChange={(e) => handleInstantFilter('participationType', e.target.value)}
            >
              <option value=''>All Types</option>
              <option value='individual'>Individual</option>
              <option value='team'>Team</option>
              <option value='both'>Both</option>
            </select>

            <select
              aria-label='Pricing'
              className='explore-bar-control explore-bar-select'
              name='isPaid'
              value={filters.isPaid}
              onChange={(e) => handleInstantFilter('isPaid', e.target.value)}
            >
              <option value=''>All Pricing</option>
              <option value='false'>Free</option>
              <option value='true'>Paid</option>
            </select>

            <input
              aria-label='Date'
              type='date'
              className='explore-bar-control'
              name='date'
              value={filters.date}
              onChange={(e) => handleInstantFilter('date', e.target.value)}
            />

            <button
              type='button'
              className='explore-btn-secondary'
              onClick={() => setShowMoreFilters((prev) => !prev)}
            >
              <SlidersHorizontal size={15} />
              More
              {activeChipList.length > 0 && (
                <span className='explore-filter-badge'>{activeChipList.length}</span>
              )}
              {showMoreFilters ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            <button type='submit' className='explore-btn-primary'>
              Search
            </button>

            {activeChipList.length > 0 && (
              <button type='button' className='explore-btn-secondary' onClick={handleReset}>
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>

          {showMoreFilters && (
            <div className='explore-more-row'>
              <input
                type='text'
                name='category'
                className='explore-bar-control'
                value={filters.category}
                placeholder='Category (e.g. Tech, Cultural)'
                onChange={handleTextChange}
              />
              <input
                type='text'
                name='location'
                className='explore-bar-control'
                value={filters.location}
                placeholder='Location / Venue (e.g. Main Hall)'
                onChange={handleTextChange}
              />
              <button type='submit' className='explore-btn-primary'>
                Apply
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Events List Beneath Filter Bar */}
      <main className='explore-main'>
        <div className='explore-toolbar'>
          <div className='explore-title-group'>
            <h1>Explore Events</h1>
            <p>
              {loading
                ? 'Loading published events...'
                : `Showing ${paginatedEvents.length} of ${sortedEvents.length} events`}
            </p>
          </div>

          <div className='explore-toolbar-controls'>
            <select
              aria-label='Sort events'
              className='explore-sort-select'
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value='dateAsc'>Date: Soonest</option>
              <option value='dateDesc'>Date: Latest</option>
              <option value='feeAsc'>Fee: Low to High</option>
              <option value='feeDesc'>Fee: High to Low</option>
            </select>

            <div className='explore-view-toggle' role='group' aria-label='View layout'>
              <button
                type='button'
                className={`explore-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title='Grid view'
              >
                <LayoutGrid size={16} />
              </button>--
              <button
                type='button'
                className={`explore-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title='List view'
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {activeChipList.length > 0 && (
          <div className='explore-active-chips'>
            {activeChipList.map((chip) => (
              <span key={chip.key} className='explore-chip'>
                {chip.label}
                <button
                  type='button'
                  onClick={() => removeSingleFilter(chip.key)}
                  aria-label={`Remove ${chip.label}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        )}

        {loading && <div className='explore-status'>Loading published events...</div>}
        {error && <div className='explore-status error'>{error}</div>}

        {!loading && !error && sortedEvents.length === 0 && (
          <div className='explore-status'>
            <p style={{ marginBottom: 12 }}>No published events match your current filters.</p>
            <button type='button' className='explore-btn-secondary' onClick={handleReset}>
              Clear All Filters
            </button>
          </div>
        )}

        {!loading && paginatedEvents.length > 0 && (
          <>
            <div className={viewMode === 'grid' ? 'explore-grid' : 'explore-list'}>
              {paginatedEvents.map((ev) => (
                <article key={ev._id} className='explore-card'>
                  <div>
                    <div className='explore-badges'>
                      <span className='explore-badge'>{ev.category || 'General'}</span>
                      <span className={`explore-badge ${ev.isPaid ? 'paid' : 'free'}`}>
                        {ev.isPaid ? `₹${ev.fee}` : 'Free'}
                      </span>
                      <span className='explore-badge neutral'>
                        {ev.participationType || 'individual'}
                      </span>
                    </div>

                    <h3>
                      <Link to={`/events/${ev._id}`}>{ev.title}</Link>
                    </h3>

                    {ev.description && <p className='explore-desc'>{ev.description}</p>}

                    <div className='explore-meta'>
                      <div className='explore-meta-item'>
                        <Calendar size={15} />
                        <span>
                          {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}
                          {ev.time ? ` • ${ev.time}` : ''}
                        </span>
                      </div>

                      <div className='explore-meta-item'>
                        <MapPin size={15} />
                        <span>{ev.venue}</span>
                      </div>

                      {ev.college && (
                        <div className='explore-meta-item'>
                          <Building2 size={15} />
                          <Link to={`/colleges/${ev.college._id}`}>{ev.college.name}</Link>
                        </div>
                      )}

                      {ev.maxParticipants && (
                        <div className='explore-meta-item'>
                          <Users size={15} />
                          <span>
                            {ev.reservedParticipants || 0} / {ev.maxParticipants} seats filled
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='explore-card-footer'>
                    <Link to={`/events/${ev._id}`} className='explore-details-link'>
                      View Details <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className='explore-pagination'>
                <button
                  type='button'
                  className='explore-btn-secondary'
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  type='button'
                  className='explore-btn-secondary'
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className='explore-footer'>
        <div className='explore-footer-inner'>
          <span>EVENTO — College Event Discovery &amp; Management</span>
          <div className='explore-footer-links'>
            <Link to='/'>Home</Link>
            <Link to='/explore'>Explore</Link>
            <Link to='/register-college'>Register College</Link>
            <Link to='/login'>Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
