import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../../services/api';

export default function PublicEventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regMessage, setRegMessage] = useState('');

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const data = await apiRequest(`/events/${id}`);
        setEvent(data.event || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  const handleIndividualRegister = async () => {
    setError('');
    setRegMessage('');
    try {
      const res = await apiRequest('/registrations', {
        method: 'POST',
        body: JSON.stringify({ eventId: id, registrationType: 'individual' }),
      });
      setRegMessage(res.message || 'Registered successfully');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading event...</p>;
  if (!event) return <p>{error || 'Event not found'}</p>;

  return (
    <div>
      <h1>{event.title}</h1>
      <p>Venue: {event.venue}</p>
      <p>Date: {event.date ? new Date(event.date).toLocaleDateString() : 'TBA'}</p>
      {event.time && <p>Time: {event.time}</p>}
      {event.description && <p>{event.description}</p>}
      <p>Participation: {event.participationType}</p>
      <p>Fee: {event.isPaid ? `INR ${event.fee}` : 'Free'}</p>
      {event.college && (
        <p>
          College: <Link to={`/colleges/${event.college._id}`}>{event.college.name}</Link>
        </p>
      )}

      {error && <p>{error}</p>}
      {regMessage && <p>{regMessage}</p>}

      {localStorage.getItem('role') === 'student' &&
        (event.participationType === 'individual' || event.participationType === 'both') && (
          <button type='button' onClick={handleIndividualRegister}>
            Register Individually
          </button>
        )}
    </div>
  );
}
