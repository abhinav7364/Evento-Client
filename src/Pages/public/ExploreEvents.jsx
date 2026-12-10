import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';

export default function ExploreEvents() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('search', query.trim());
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
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(search);
  };

  return (
    <div>
      <h1>Explore Events</h1>

      <form onSubmit={handleSearch}>
        <input
          type='text'
          value={search}
          placeholder='Search events by title...'
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type='submit'>Search</button>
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
            <p>Category: {ev.category || 'General'}</p>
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
