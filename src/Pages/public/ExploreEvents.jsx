import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';

export default function ExploreEvents() {
  const [events, setEvents] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    college: '',
    category: '',
    location: '',
    date: '',
    participationType: '',
    isPaid: '',
  });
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
      if (activeFilters.participationType) params.set('participationType', activeFilters.participationType);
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
    fetchEvents();
    apiRequest('/colleges')
      .then((res) => setColleges(res.data || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleReset = () => {
    const empty = {
      search: '',
      college: '',
      category: '',
      location: '',
      date: '',
      participationType: '',
      isPaid: '',
    };
    setFilters(empty);
    fetchEvents(empty);
  };

  return (
    <div>
      <NavBar />
      <h1>Explore Events</h1>

      <form onSubmit={handleSearch}>
        <div>
          <label>Search</label>
          <input
            type='text'
            name='search'
            value={filters.search}
            placeholder='Search events by title...'
            onChange={handleChange}
          />
        </div>

        <div>
          <label>College</label>
          <select name='college' value={filters.college} onChange={handleChange}>
            <option value=''>All Colleges</option>
            {colleges.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Category</label>
          <input
            type='text'
            name='category'
            value={filters.category}
            placeholder='e.g. Tech, Cultural'
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Location / Venue</label>
          <input
            type='text'
            name='location'
            value={filters.location}
            placeholder='e.g. Main Hall'
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Date</label>
          <input type='date' name='date' value={filters.date} onChange={handleChange} />
        </div>

        <div>
          <label>Participation Type</label>
          <select name='participationType' value={filters.participationType} onChange={handleChange}>
            <option value=''>All</option>
            <option value='individual'>Individual</option>
            <option value='team'>Team</option>
            <option value='both'>Both</option>
          </select>
        </div>

        <div>
          <label>Pricing</label>
          <select name='isPaid' value={filters.isPaid} onChange={handleChange}>
            <option value=''>All</option>
            <option value='false'>Free</option>
            <option value='true'>Paid</option>
          </select>
        </div>

        <button type='submit'>Apply Filters</button>
        <button type='button' onClick={handleReset}>
          Reset
        </button>
      </form>

      {loading && <p>Loading events...</p>}
      {error && <p>{error}</p>}
      {!loading && events.length === 0 && <p>No published events found.</p>}

      <ul>
        {events.map((ev) => (
          <li key={ev._id}>
            <h3>
              <Link to={`/events/${ev._id}`}>{ev.title}</Link>
            </h3>
            <p>Venue: {ev.venue}</p>
            <p>Date: {ev.date ? new Date(ev.date).toLocaleDateString() : 'TBA'}</p>
            <p>
              Category: {ev.category || 'General'} | {ev.participationType} |{' '}
              {ev.isPaid ? `INR ${ev.fee}` : 'Free'}
            </p>
            {ev.college && (
              <p>
                College: <Link to={`/colleges/${ev.college._id}`}>{ev.college.name}</Link>
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
