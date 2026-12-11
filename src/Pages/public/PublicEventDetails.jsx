import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import NavBar from '../../components/NavBar';
import { apiRequest } from '../../services/api';

export default function PublicEventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regMessage, setRegMessage] = useState('');

  // Team registration state
  const [teamName, setTeamName] = useState('');
  const [intendedSize, setIntendedSize] = useState(2);
  const [memberEmails, setMemberEmails] = useState('');
  const [createdTeamId, setCreatedTeamId] = useState('');
  const [submittingTeam, setSubmittingTeam] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const data = await apiRequest(`/events/${id}`);
        const loaded = data.event || null;
        setEvent(loaded);
        if (loaded?.minTeamSize) {
          setIntendedSize(loaded.minTeamSize);
        }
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

  const handleTeamRegister = async (e) => {
    e.preventDefault();
    setError('');
    setRegMessage('');
    setSubmittingTeam(true);

    try {
      const emails = memberEmails
        .split(',')
        .map((email) => email.trim())
        .filter(Boolean);

      const teamRes = await apiRequest('/teams', {
        method: 'POST',
        body: JSON.stringify({
          name: teamName,
          eventId: id,
          intendedSize: Number(intendedSize),
          ...(emails.length > 0 ? { memberEmails: emails } : {}),
        }),
      });

      const teamId = teamRes.data?._id;
      if (!teamId) {
        throw new Error('Team creation did not return a team ID');
      }

      const regRes = await apiRequest('/registrations', {
        method: 'POST',
        body: JSON.stringify({
          eventId: id,
          registrationType: 'team',
          teamId,
        }),
      });

      setCreatedTeamId(teamId);
      setRegMessage(regRes.message || 'Team created and registered successfully');
      setTeamName('');
      setMemberEmails('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingTeam(false);
    }
  };

  if (loading) {
    return (
      <div>
        <NavBar />
        <p style={{ padding: '0 24px' }}>Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div>
        <NavBar />
        <p style={{ padding: '0 24px' }}>{error || 'Event not found'}</p>
      </div>
    );
  }

  const isStudent = localStorage.getItem('role') === 'student';
  const allowsIndividual =
    event.participationType === 'individual' || event.participationType === 'both';
  const allowsTeam =
    event.participationType === 'team' || event.participationType === 'both';

  return (
    <div>
      <NavBar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 24px 40px' }}>
        <h1>{event.title}</h1>
        <p>Venue: {event.venue}</p>
        <p>Date: {event.date ? new Date(event.date).toLocaleDateString() : 'TBA'}</p>
        {event.time && <p>Time: {event.time}</p>}
        {event.description && <p>{event.description}</p>}
        <p>Participation: {event.participationType}</p>
        {allowsTeam && (
          <p>
            Team Size: {event.minTeamSize || 1} - {event.maxTeamSize || 'Any'}
          </p>
        )}
        <p>Fee: {event.isPaid ? `INR ${event.fee}` : 'Free'}</p>
        {event.college && (
          <p>
            College: <Link to={`/colleges/${event.college._id}`}>{event.college.name}</Link>
          </p>
        )}

        {error && <p style={{ color: '#b91c1c', marginTop: 12 }}>{error}</p>}
        {regMessage && (
          <div style={{ color: '#15803d', marginTop: 12 }}>
            <p>{regMessage}</p>
            {createdTeamId && (
              <p>
                <Link to={`/student/teams/${createdTeamId}`}>
                  Manage Team &amp; Invitations
                </Link>
              </p>
            )}
            <p>
              <Link to='/student/registrations'>Go to My Registrations</Link>
            </p>
          </div>
        )}

        {isStudent && allowsIndividual && (
          <div style={{ marginTop: 16 }}>
            <button type='button' onClick={handleIndividualRegister}>
              Register Individually
            </button>
          </div>
        )}

        {isStudent && allowsTeam && (
          <form
            onSubmit={handleTeamRegister}
            style={{
              marginTop: 24,
              padding: 16,
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              maxWidth: 460,
            }}
          >
            <h2>Register as a Team</h2>
            <label>
              <div>Team Name</div>
              <input
                type='text'
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                required
                style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
              />
            </label>

            <label>
              <div>Intended Team Size</div>
              <input
                type='number'
                min={event.minTeamSize || 1}
                max={event.maxTeamSize || undefined}
                value={intendedSize}
                onChange={(e) => setIntendedSize(e.target.value)}
                required
                style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
              />
            </label>

            <label>
              <div>Member Emails (optional, comma-separated)</div>
              <input
                type='text'
                placeholder='teammate1@example.com, teammate2@example.com'
                value={memberEmails}
                onChange={(e) => setMemberEmails(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
              />
            </label>

            <button type='submit' disabled={submittingTeam}>
              {submittingTeam ? 'Creating Team & Registering...' : 'Create Team & Register'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
