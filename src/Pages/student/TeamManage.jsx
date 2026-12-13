import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { STUDENT_NAV_ITEMS } from './studentNav';
import { apiRequest } from '../../services/api';

const INVITATION_BADGE_CLASSES = {
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  revoked: 'bg-red-50 text-red-700 border-red-200',
  expired: 'bg-red-50 text-red-700 border-red-200',
};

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
      <div className='space-y-6'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              {team ? `Team: ${team.name}` : 'Team Management'}
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              {team?.event?.title
                ? `Event: ${team.event.title}`
                : 'Manage team members and invitations.'}
            </p>
          </div>
          <Link
            to='/student/registrations'
            className='inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
          >
            <ArrowLeft size={16} />
            <span>Back to Registrations</span>
          </Link>
        </div>

        {loading && (
          <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
            Loading team...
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

        {message && (
          <div
            role='status'
            className='flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
          >
            <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
            <span>{message}</span>
          </div>
        )}

        {latestInviteLink && (
          <div className='rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800'>
            <strong className='font-semibold'>Share Invitation Link:</strong>{' '}
            <span className='break-all'>{latestInviteLink}</span>
          </div>
        )}

        {team && (
          <div className='space-y-8'>
            {isLeader && (
              <form
                onSubmit={handleUpdateTeam}
                className='max-w-lg rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4'
              >
                <h2 className='text-lg font-bold text-text'>Team Settings</h2>
                <div>
                  <label htmlFor='team-name' className='block text-sm font-medium text-text mb-1.5'>
                    Team Name
                  </label>
                  <input
                    id='team-name'
                    type='text'
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    required
                    className='w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
                  />
                </div>
                <div>
                  <label htmlFor='team-size' className='block text-sm font-medium text-text mb-1.5'>
                    Intended Size
                  </label>
                  <input
                    id='team-size'
                    type='number'
                    min={1}
                    value={intendedSize}
                    onChange={(e) => setIntendedSize(e.target.value)}
                    required
                    className='w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
                  />
                </div>
                <button
                  type='submit'
                  className='inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs'
                >
                  Update Team
                </button>
              </form>
            )}

            {/* Members */}
            <section className='space-y-4'>
              <h2 className='text-lg sm:text-xl font-bold text-text'>
                Members ({(team.members || []).length} / {team.intendedSize})
              </h2>

              <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
                {(team.members || []).map((member) => {
                  const isTeamLeader = String(member._id) === String(leaderId);
                  return (
                    <article
                      key={member._id}
                      className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4'
                    >
                      <div className='space-y-2'>
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            isTeamLeader
                              ? 'bg-primary-bg text-primary border-border'
                              : 'bg-surface-muted text-text-muted border-border'
                          }`}
                        >
                          {isTeamLeader ? 'leader' : 'member'}
                        </span>
                        <h3 className='text-base font-bold text-text'>
                          {member.username || member.email}
                        </h3>
                        {member.email && <p className='text-sm text-text-muted'>{member.email}</p>}
                      </div>

                      {isLeader && !isTeamLeader && (
                        <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                          <button
                            type='button'
                            onClick={() => setReplaceTargetId(member._id)}
                            className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                          >
                            Replace
                          </button>
                          <button
                            type='button'
                            onClick={() => handleRemoveMember(member._id)}
                            className='inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors'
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
                  onSubmit={handleReplaceMember}
                  className='max-w-lg rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4'
                >
                  <h3 className='text-base font-bold text-text'>Replace Selected Member</h3>
                  <div>
                    <label
                      htmlFor='replace-email'
                      className='block text-sm font-medium text-text mb-1.5'
                    >
                      New Member Email
                    </label>
                    <input
                      id='replace-email'
                      type='email'
                      value={replaceEmail}
                      onChange={(e) => setReplaceEmail(e.target.value)}
                      required
                      className='w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-text focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
                    />
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    <button
                      type='submit'
                      className='inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors'
                    >
                      Confirm Replace
                    </button>
                    <button
                      type='button'
                      onClick={() => {
                        setReplaceTargetId('');
                        setReplaceEmail('');
                      }}
                      className='inline-flex items-center rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text hover:border-primary hover:text-primary transition-colors'
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Invitations */}
            {isLeader && (
              <section className='space-y-4'>
                <h2 className='text-lg sm:text-xl font-bold text-text'>Invitations</h2>

                <form
                  onSubmit={handleCreateInvitation}
                  className='max-w-lg rounded-xl border border-border bg-surface p-5 shadow-xs space-y-3'
                >
                  <h3 className='text-base font-bold text-text'>Invite Student</h3>
                  <div className='flex flex-col sm:flex-row gap-2.5'>
                    <input
                      type='email'
                      placeholder='Student email'
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                      className='flex-1 rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm text-text placeholder:text-text-subtle focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15'
                    />
                    <button
                      type='submit'
                      className='inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark transition-colors whitespace-nowrap'
                    >
                      Send Invite
                    </button>
                  </div>
                </form>

                {invitations.length === 0 ? (
                  <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
                    No invitations created yet.
                  </div>
                ) : (
                  <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
                    {invitations.map((inv) => {
                      const invBadgeClass =
                        INVITATION_BADGE_CLASSES[inv.status] ||
                        'bg-primary-bg text-primary border-border';
                      return (
                        <article
                          key={inv._id}
                          className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4'
                        >
                          <div className='space-y-2'>
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${invBadgeClass}`}
                            >
                              {inv.status}
                            </span>
                            <h3 className='text-base font-bold text-text'>
                              {inv.invitedStudent?.username ||
                                inv.invitedStudent?.email ||
                                'Student'}
                            </h3>
                            <div className='space-y-1 text-sm text-text-muted'>
                              {inv.invitedStudent?.email && <div>{inv.invitedStudent.email}</div>}
                              {inv.expiresAt && (
                                <div>Expires: {new Date(inv.expiresAt).toLocaleString()}</div>
                              )}
                            </div>
                          </div>

                          {inv.status === 'pending' && (
                            <div className='pt-3 border-t border-border'>
                              <button
                                type='button'
                                onClick={() => handleRevokeInvitation(inv._id)}
                                className='inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors'
                              >
                                Revoke
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
