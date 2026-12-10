import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../services/api';

export default function CollegeProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCollege = async () => {
      try {
        const res = await apiRequest(`/colleges/${id}`);
        setProfile(res.data || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadCollege();
  }, [id]);

  if (loading) return <p>Loading college profile...</p>;
  if (!profile) return <p>{error || 'College not found'}</p>;

  const { college, fests = [], events = [] } = profile;

  return (
    <div>
      <h1>{college.name}</h1>
      {college.address && <p>Address: {college.address}</p>}
      <p>College ID: {college.collegeId}</p>

      <h2>Published Fests</h2>
      {fests.length === 0 ? <p>No published fests.</p> : (
        <ul>
          {fests.map((f) => (
            <li key={f._id}>{f.title}</li>
          ))}
        </ul>
      )}

      <h2>Published Events</h2>
      {events.length === 0 ? <p>No published events.</p> : (
        <ul>
          {events.map((ev) => (
            <li key={ev._id}>
              <Link to={`/events/${ev._id}`}>{ev.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
