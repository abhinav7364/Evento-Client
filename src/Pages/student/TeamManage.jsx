import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function TeamManage() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [currentUserId, setCurrentUserId] = useState('');
  const [invitations, setInvitations] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [latestInviteLink, setLatestInviteLink] = useState('');
  const [teamName, setTeamName] = useState('');
  const [intendedSize, setIntendedSize] = useState('');
  const [replaceTargetId, setReplaceTargetId] = useState('');
  const [replaceEmail, setReplaceEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadTeamData = async () => {
    setLoading(true);
    setError('');
    try {
      const [meRes, teamRes] = await Promise.all([
        apiRequest('/auth/me'),
        apiRequest(`/teams/${id}`),
      ]);

      const me = meRes.data || {};
      const loadedTeam = teamRes.data || null;
      setCurrentUserId(me._id || '');
      setTeam(loadedTeam);

      if (loadedTeam) {
        setTeamName(loadedTeam.name || '');
        setIntendedSize(loadedTeam.intendedSize || '');
        const leaderId = loadedTeam.leader?._id || loadedTeam.leader;
        if (String(leaderId) === String(me._id)) {
          try {
            const invRes = await apiRequest(`/invitations/teams/${id}`);
            setInvitations(invRes.data || []);
          } catch {
            setInvitations([]);
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeamData();
  }, [id]);

  const leaderId = team?.leader?._id || team?.leader;
  const isLeader = Boolean(team && currentUserId && String(leaderId) === String(currentUserId));

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/teams/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: teamName,
          intendedSize: Number(intendedSize),
        }),
      });
      setMessage(res.message || 'Team updated successfully');
      await loadTeamData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveMember = async (memberId) => {
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/teams/${id}/members/${memberId}`, {
        method: 'DELETE',
      });
      setMessage(res.message || 'Member removed');
      await loadTeamData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReplaceMember = async (e) => {
    e.preventDefault();
    if (!replaceTargetId || !replaceEmail.trim()) return;
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/teams/${id}/members/${replaceTargetId}`, {
        method: 'PUT',
        body: JSON.stringify({ newMemberEmail: replaceEmail.trim() }),
      });
      setMessage(res.message || 'Member replaced');
      setReplaceTargetId('');
      setReplaceEmail('');
      await loadTeamData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateInvitation = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setError('');
    setMessage('');
    setLatestInviteLink('');
    try {
      const res = await apiRequest(`/invitations/teams/${id}`, {
        method: 'POST',
        body: JSON.stringify({ studentEmail: inviteEmail.trim() }),
      });
      setMessage(res.message || 'Invitation created');
      setLatestInviteLink(res.data?.inviteLink || '');
      setInviteEmail('');
      await loadTeamData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRevokeInvitation = async (invitationId) => {
    setError('');
    setMessage('');
    try {
      const res = await apiRequest(`/invitations/teams/${id}/${invitationId}/revoke`, {
        method: 'PATCH',
      });
      setMessage(res.message || 'Invitation revoked');
      await loadTeamData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout title='Student' roleLabel='Student' navItems={STUDENT_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>{team ? `Team: ${team.name}` : 'Team Management'}</h1>
          <p>{team?.event?.title ? `Event: ${team.event.title}` : 'Manage team members and invitations.'}</p>
        </div>
        <Link to='/student/registrations' className='admin-link-btn'>
          Back to Registrations
        </Link>
      </div>

      {loading && <p className='admin-alert'>Loading team...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}
      {latestInviteLink && (
        <div className='admin-alert success'>
          <strong>Share Invitation Link:</strong>{' '}
          <span style={{ wordBreak: 'break-all' }}>{latestInviteLink}</span>
        </div>
      )}

      {team && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {isLeader && (
            <form className='admin-card' onSubmit={handleUpdateTeam} style={{ maxWidth: 520 }}>
              <h3>Team Settings</h3>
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
                <div>Intended Size</div>
                <input
                  type='number'
                  min={1}
                  value={intendedSize}
                  onChange={(e) => setIntendedSize(e.target.value)}
                  required
                  style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                />
              </label>
              <div className='admin-actions'>
                <button type='submit' className='btn-approve'>
                  Update Team
                </button>
              </div>
            </form>
          )}

          <section>
            <h2>Members ({(team.members || []).length} / {team.intendedSize})</h2>
            <div className='admin-grid'>
              {(team.members || []).map((member) => {
                const isTeamLeader = String(member._id) === String(leaderId);
                return (
                  <article key={member._id} className='admin-card'>
                    <div>
                      <span className='admin-badge'>{isTeamLeader ? 'leader' : 'member'}</span>
                      <h3>{member.username || member.email}</h3>
                      <div className='admin-meta'>
                        {member.email && <span>{member.email}</span>}
                      </div>
                    </div>
                    {isLeader && !isTeamLeader && (
                      <div className='admin-actions'>
                        <button
                          type='button'
                          className='admin-link-btn'
                          onClick={() => setReplaceTargetId(member._id)}
                        >
                          Replace
                        </button>
                        <button
                          type='button'
                          className='btn-reject'
                          onClick={() => handleRemoveMember(member._id)}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {isLeader && replaceTargetId && (
              <form
                className='admin-card'
                onSubmit={handleReplaceMember}
                style={{ maxWidth: 480, marginTop: 16 }}
              >
                <h3>Replace Selected Member</h3>
                <label>
                  <div>New Member Email</div>
                  <input
                    type='email'
                    value={replaceEmail}
                    onChange={(e) => setReplaceEmail(e.target.value)}
                    required
                    style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                  />
                </label>
                <div className='admin-actions'>
                  <button type='submit' className='btn-approve'>
                    Confirm Replace
                  </button>
                  <button
                    type='button'
                    className='admin-link-btn'
                    onClick={() => {
                      setReplaceTargetId('');
                      setReplaceEmail('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>

          {isLeader && (
            <section>
              <h2>Invitations</h2>
              <form
                className='admin-card'
                onSubmit={handleCreateInvitation}
                style={{ maxWidth: 480, marginBottom: 16 }}
              >
                <h3>Invite Student</h3>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input
                    type='email'
                    placeholder='Student email'
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                    style={{ flex: 1, padding: '8px 10px' }}
                  />
                  <button type='submit' className='btn-approve'>
                    Send Invite
                  </button>
                </div>
              </form>

              {invitations.length === 0 ? (
                <p className='admin-alert'>No invitations created yet.</p>
              ) : (
                <div className='admin-grid'>
                  {invitations.map((inv) => (
                    <article key={inv._id} className='admin-card'>
                      <div>
                        <span className='admin-badge'>{inv.status}</span>
                        <h3>{inv.invitedStudent?.username || inv.invitedStudent?.email || 'Student'}</h3>
                        <div className='admin-meta'>
                          {inv.invitedStudent?.email && <span>{inv.invitedStudent.email}</span>}
                          {inv.expiresAt && (
                            <span>Expires: {new Date(inv.expiresAt).toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                      {inv.status === 'pending' && (
                        <div className='admin-actions'>
                          <button
                            type='button'
                            className='btn-reject'
                            onClick={() => handleRevokeInvitation(inv._id)}
                          >
                            Revoke
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
