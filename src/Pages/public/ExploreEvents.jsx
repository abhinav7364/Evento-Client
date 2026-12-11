import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calendar,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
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

export default function ExploreEvents() {
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('dateAsc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async (activeFilters = filters) => {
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
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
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

  return (
    <div className='explore-page'>
      <NavBar />

      <header className='explore-header'>
        <div className='explore-header-inner'>
          <div>
            <h1>Explore Events</h1>
            <p>Discover upcoming fests, competitions, hackathons, and workshops across colleges.</p>
          </div>
          <div className='explore-count-pill'>
            {loading ? 'Loading...' : `${sortedEvents.length} Events`}
          </div>
        </div>
      </header>

      <main className='explore-container'>
        <form className='explore-filter-card' onSubmit={handleSearch}>
          <div className='explore-search-row'>
            <div className='explore-search-input-wrap'>
              <Search size={17} className='explore-search-icon' />
              <input
                type='text'
                name='search'
                value={filters.search}
                placeholder='Search events by title...'
                onChange={handleChange}
              />
            </div>

            <button type='submit' className='explore-btn-primary'>
              <SlidersHorizontal size={16} />
              Apply Filters
            </button>
            <button type='button' className='explore-btn-secondary' onClick={handleReset}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className='explore-filter-grid'>
            <div className='explore-filter-field'>
              <label htmlFor='filter-college'>College</label>
              <select
                id='filter-college'
                name='college'
                value={filters.college}
                onChange={handleChange}
              >
                <option value=''>All Colleges</option>
                {colleges.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className='explore-filter-field'>
              <label htmlFor='filter-category'>Category</label>
              <input
                id='filter-category'
                type='text'
                name='category'
                value={filters.category}
                placeholder='e.g. Tech, Cultural'
                onChange={handleChange}
              />
            </div>

            <div className='explore-filter-field'>
              <label htmlFor='filter-location'>Location / Venue</label>
              <input
                id='filter-location'
                type='text'
                name='location'
                value={filters.location}
                placeholder='e.g. Main Hall'
                onChange={handleChange}
              />
            </div>

            <div className='explore-filter-field'>
              <label htmlFor='filter-date'>Date</label>
              <input
                id='filter-date'
                type='date'
                name='date'
                value={filters.date}
                onChange={handleChange}
              />
            </div>

            <div className='explore-filter-field'>
              <label htmlFor='filter-participation'>Participation</label>
              <select
                id='filter-participation'
                name='participationType'
                value={filters.participationType}
                onChange={handleChange}
              >
                <option value=''>All Types</option>
                <option value='individual'>Individual</option>
                <option value='team'>Team</option>
                <option value='both'>Both</option>
              </select>
            </div>

            <div className='explore-filter-field'>
              <label htmlFor='filter-pricing'>Pricing</label>
              <select
                id='filter-pricing'
                name='isPaid'
                value={filters.isPaid}
                onChange={handleChange}
              >
                <option value=''>All</option>
                <option value='false'>Free</option>
                <option value='true'>Paid</option>
              </select>
            </div>

            <div className='explore-filter-field'>
              <label htmlFor='filter-sort'>Sort By</label>
              <select
                id='filter-sort'
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value='dateAsc'>Date: Soonest</option>
                <option value='dateDesc'>Date: Latest</option>
                <option value='feeAsc'>Fee: Low to High</option>
                <option value='feeDesc'>Fee: High to Low</option>
              </select>
            </div>
          </div>
        </form>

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

        {!loading && sortedEvents.length > 0 && (
          <div className='explore-grid'>
            {sortedEvents.map((ev) => (
              <article key={ev._id} className='explore-card'>
                <div>
                  <div className='explore-badges'>
                    <span className='explore-badge'>{ev.category || 'General'}</span>
                    <span className={`explore-badge ${ev.isPaid ? 'paid' : 'free'}`}>
                      {ev.isPaid ? `₹${ev.fee}` : 'Free'}
                    </span>
                    <span className='explore-badge neutral'>{ev.participationType || 'individual'}</span>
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
        )}
      </main>
    </div>
  );
}
