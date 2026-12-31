import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

const INPUT_CLASS =
  'w-full rounded-xl border border-[#101010]/20 bg-[#F7F7F5]/70 px-3.5 py-2.5 text-sm text-[#101010] placeholder:text-[#101010]/45 focus:bg-[#FFFFFF] focus:outline-none focus:border-[#101010] focus:ring-2 focus:ring-[#FFDF38]/60 transition-colors';

function formatDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toLocaleDateString();
}

export default function PublicEventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [regMessage, setRegMessage] = useState('');
  const [submittingIndividual, setSubmittingIndividual] = useState(false);

  // Team registration state
  const [teamName, setTeamName] = useState('');
  const [intendedSize, setIntendedSize] = useState(2);
  const [memberEmails, setMemberEmails] = useState('');
  const [pendingTeam, setPendingTeam] = useState(null);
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
    if (submittingIndividual) return;
    setError('');
    setRegMessage('');
    setSubmittingIndividual(true);
    try {
      const res = await apiRequest('/registrations', {
        method: 'POST',
        body: JSON.stringify({ eventId: id, registrationType: 'individual' }),
      });
      setRegMessage(res.message || 'Registered successfully');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingIndividual(false);
    }
  };

  const registerTeamById = async (teamId) => {
    const regRes = await apiRequest('/registrations', {
      method: 'POST',
      body: JSON.stringify({
        eventId: id,
        registrationType: 'team',
        teamId,
      }),
    });

    setPendingTeam(null);
    setCreatedTeamId(teamId);
    setRegMessage(regRes.message || 'Team created and registered successfully');
    setTeamName('');
    setMemberEmails('');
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

      // Save created team immediately so if registration fails, the user can retry without duplicating the team
      setPendingTeam({ id: teamId, name: teamRes.data?.name || teamName });
      await registerTeamById(teamId);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingTeam(false);
    }
  };

  const handleRetryTeamRegistration = async () => {
    if (!pendingTeam?.id || submittingTeam) return;
    setError('');
    setRegMessage('');
    setSubmittingTeam(true);
    try {
      await registerTeamById(pendingTeam.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingTeam(false);
    }
  };

  if (loading) {
    return (
      <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-12 text-center shadow-xs'>
        <Loader2 size={24} className='animate-spin text-[#101010] mx-auto mb-3' />
        <p className='text-sm text-[#101010]/70'>Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-10 text-center space-y-4 shadow-xs'>
        <AlertCircle size={28} className='text-red-600 mx-auto' />
        <p className='text-base font-bold text-[#101010]'>{error || 'Event not found'}</p>
        <Link
          to='/events'
          className='inline-flex items-center gap-1.5 rounded-xl bg-[#101010] px-4 py-2 text-sm font-semibold text-[#FFFFFF] border border-[#101010] hover:bg-[#292929] transition-colors'
        >
          <span>Back to Explore Events</span>
        </Link>
      </div>
    );
  }

  const role = localStorage.getItem('role');
  const isStudent = role === 'student';
  const allowsIndividual =
    event.participationType === 'individual' || event.participationType === 'both';
  const allowsTeam =
    event.participationType === 'team' || event.participationType === 'both';

  const eventDateText = formatDate(event.date);
  const regOpenText = formatDate(event.registrationOpenDate);
  const regCloseText = formatDate(event.registrationCloseDate);
  const hasParticipantCap =
    event.maxParticipants !== null &&
    event.maxParticipants !== undefined &&
    Number(event.maxParticipants) > 0;
  const hasTeamCap =
    event.maxTeams !== null &&
    event.maxTeams !== undefined &&
    Number(event.maxTeams) > 0;

  return (
    <div className='space-y-6 pb-10 text-[#101010]'>
      {/* Breadcrumb Navigation */}
      <nav aria-label='Breadcrumb' className='flex flex-wrap items-center gap-1.5 text-sm text-[#101010]/65'>
        <Link to='/' className='hover:text-[#101010] transition-colors'>
          Home
        </Link>
        <ChevronRight size={15} className='text-[#101010]/40' />
        <Link to='/events' className='hover:text-[#101010] transition-colors'>
          Explore Events
        </Link>
        <ChevronRight size={15} className='text-[#101010]/40' />
        <span className='font-semibold text-[#101010] truncate max-w-xs sm:max-w-md'>
          {event.title}
        </span>
      </nav>

      {/* Hero / Banner Card */}
      <section className='rounded-3xl border border-[#101010]/12 bg-[#FFFFFF] shadow-xs overflow-hidden'>
        {event.banner ? (
          <div className='w-full h-56 sm:h-72 lg:h-80 bg-[#F7F7F5] overflow-hidden border-b border-[#101010]/10'>
            <img
              src={event.banner}
              alt={event.title}
              className='w-full h-full object-cover'
            />
          </div>
        ) : (
          <div className='relative overflow-hidden bg-[#101010] px-6 py-10 sm:px-10 sm:py-12 text-[#FFFFFF]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#27C77B]/20 blur-3xl'
            />
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#FFDF38]/20 blur-3xl'
            />
            <div className='relative z-10 flex flex-wrap items-center gap-2.5 mb-4'>
              <span className='inline-flex items-center gap-1.5 rounded-full bg-[#FFDF38] px-3 py-1 text-xs font-bold text-[#101010]'>
                <Sparkles size={12} />
                <span>{event.category || 'Campus Event'}</span>
              </span>
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                  event.isPaid
                    ? 'bg-amber-300 text-[#101010]'
                    : 'bg-[#27C77B] text-[#101010]'
                }`}
              >
                {event.isPaid ? `INR ${event.fee}` : 'Free'}
              </span>
              {event.fest?.title && (
                <span className='inline-block rounded-full bg-[#FFFFFF]/15 border border-[#FFFFFF]/25 px-3 py-1 text-xs font-semibold text-[#FFFFFF]'>
                  Fest: {event.fest.title}
                </span>
              )}
            </div>
            <h1 className='relative z-10 text-2xl sm:text-4xl font-extrabold text-[#FFFFFF] tracking-tight'>
              {event.title}
            </h1>
          </div>
        )}

        {/* Event Key Info Bar */}
        <div className='p-6 sm:px-8 sm:py-6 space-y-4'>
          {event.banner && (
            <div className='space-y-3'>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='inline-block rounded-full bg-[#FFDF38] border border-[#101010]/15 px-3 py-1 text-xs font-bold text-[#101010]'>
                  {event.category || 'General'}
                </span>
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    event.isPaid
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {event.isPaid ? `INR ${event.fee}` : 'Free'}
                </span>
                {event.fest?.title && (
                  <span className='inline-block rounded-full bg-[#F7F7F5] border border-[#101010]/15 px-3 py-1 text-xs font-semibold text-[#101010]'>
                    Fest: {event.fest.title}
                  </span>
                )}
              </div>
              <h1 className='text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight'>
                {event.title}
              </h1>
            </div>
          )}

          <div className='flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[#101010]/75'>
            <div className='inline-flex items-center gap-2 font-medium text-[#101010]'>
              <Calendar size={16} className='text-[#27C77B]' />
              <span>{eventDateText || 'TBA'}</span>
            </div>
            {event.time && (
              <div className='inline-flex items-center gap-2 font-medium text-[#101010]'>
                <Clock size={16} className='text-[#27C77B]' />
                <span>{event.time}</span>
              </div>
            )}
            <div className='inline-flex items-center gap-2 font-medium text-[#101010]'>
              <MapPin size={16} className='text-[#27C77B]' />
              <span>{event.venue}</span>
            </div>
            {event.college && (
              <div className='inline-flex items-center gap-2'>
                <Building2 size={16} className='text-[#27C77B]' />
                <Link
                  to={`/colleges/${event.college._id}`}
                  className='font-semibold text-[#101010] underline decoration-[#101010]/30 underline-offset-2 hover:text-[#27C77B] hover:decoration-[#27C77B] transition-colors'
                >
                  {event.college.name}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Two-Column Desktop Layout */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start'>
        {/* Main Content */}
        <div className='lg:col-span-8 space-y-6'>
          {/* About the Event */}
          <section className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs space-y-3'>
            <h2 className='text-lg font-extrabold text-[#101010]'>About This Event</h2>
            <p className='text-sm sm:text-base text-[#101010]/75 leading-relaxed whitespace-pre-line'>
              {event.description || 'No description provided for this event.'}
            </p>
          </section>

          {/* Event & Registration Details */}
          <section className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs space-y-4'>
            <h2 className='text-lg font-extrabold text-[#101010]'>Event Details</h2>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
              <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                  Participation Type
                </div>
                <div className='text-sm font-bold text-[#101010] capitalize flex items-center gap-2'>
                  <Users size={15} className='text-[#27C77B]' />
                  <span>{event.participationType}</span>
                </div>
              </div>

              {allowsTeam && (
                <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Team Size
                  </div>
                  <div className='text-sm font-bold text-[#101010]'>
                    {event.minTeamSize || 1} – {event.maxTeamSize || 'Any'} members
                  </div>
                </div>
              )}

              <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                  Date &amp; Time
                </div>
                <div className='text-sm font-bold text-[#101010]'>
                  {eventDateText || 'TBA'}
                  {event.time ? ` • ${event.time}` : ''}
                </div>
              </div>

              <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                  Venue
                </div>
                <div className='text-sm font-bold text-[#101010]'>{event.venue}</div>
              </div>

              {event.fest?.title && (
                <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Associated Fest
                  </div>
                  <div className='text-sm font-bold text-[#101010] flex items-center gap-2'>
                    <Sparkles size={15} className='text-[#27C77B] shrink-0' />
                    <span>{event.fest.title}</span>
                  </div>
                </div>
              )}

              {(regOpenText || regCloseText) && (
                <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Registration Window
                  </div>
                  <div className='text-sm font-bold text-[#101010]'>
                    {regOpenText ? `Opens ${regOpenText}` : ''}
                    {regOpenText && regCloseText ? ' • ' : ''}
                    {regCloseText ? `Closes ${regCloseText}` : ''}
                  </div>
                </div>
              )}

              {hasParticipantCap && (
                <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Participant Capacity
                  </div>
                  <div className='text-sm font-bold text-[#101010]'>
                    {event.reservedParticipants || 0} / {event.maxParticipants} participants
                  </div>
                </div>
              )}

              {hasTeamCap && (
                <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-1'>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Team Capacity
                  </div>
                  <div className='text-sm font-bold text-[#101010]'>
                    {event.reservedTeams || 0} / {event.maxTeams} teams
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Host College */}
          {event.college && (
            <section className='rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
              <div className='flex items-start gap-3.5'>
                <div className='inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#FFDF38] border border-[#101010]/15 text-[#101010] shrink-0'>
                  <Building2 size={20} />
                </div>
                <div>
                  <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                    Hosted By
                  </div>
                  <h3 className='text-base font-extrabold text-[#101010]'>{event.college.name}</h3>
                </div>
              </div>
              <Link
                to={`/colleges/${event.college._id}`}
                className='inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#101010] bg-[#FFFFFF] px-4 py-2 text-sm font-bold text-[#101010] hover:bg-[#101010] hover:text-[#FFFFFF] transition-colors'
              >
                <span>View College Profile</span>
                <ArrowRight size={15} />
              </Link>
            </section>
          )}
        </div>

        {/* Sticky Side Panel: Registration */}
        <aside className='lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-[#101010]/12 bg-[#FFFFFF] p-6 shadow-xs space-y-5'>
          <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 flex items-center justify-between gap-3'>
            <div>
              <div className='text-xs font-bold uppercase tracking-wider text-[#101010]/55'>
                Registration Fee
              </div>
              <div className='text-2xl font-extrabold text-[#101010] mt-0.5'>
                {event.isPaid ? `INR ${event.fee}` : 'Free'}
              </div>
            </div>
            <span className='rounded-full bg-[#FFDF38] border border-[#101010]/15 px-3 py-1 text-xs font-bold text-[#101010] capitalize'>
              {event.participationType}
            </span>
          </div>

          {error && (
            <div
              role='alert'
              className='flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
            >
              <AlertCircle size={17} className='shrink-0 mt-0.5' />
              <span>{error}</span>
            </div>
          )}

          {regMessage && (
            <div
              role='status'
              className='rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 space-y-2'
            >
              <div className='flex items-start gap-2 font-semibold'>
                <CheckCircle2 size={17} className='shrink-0 mt-0.5 text-emerald-600' />
                <span>{regMessage}</span>
              </div>
              <div className='flex flex-col gap-1.5 pl-6 text-xs font-semibold'>
                {createdTeamId && (
                  <Link
                    to={`/student/teams/${createdTeamId}`}
                    className='text-[#101010] hover:underline inline-flex items-center gap-1'
                  >
                    <span>Manage Team &amp; Invitations</span>
                    <ArrowRight size={13} />
                  </Link>
                )}
                <Link
                  to='/student/registrations'
                  className='text-emerald-700 hover:underline inline-flex items-center gap-1'
                >
                  <span>Go to My Registrations</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          )}

          {event.isPaid ? (
            <div className='rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 space-y-1.5'>
              <div className='font-bold'>Paid Event Registration Unavailable</div>
              <p className='text-xs leading-relaxed'>
                This event requires a fee of INR {event.fee}. Online payment checkout is currently
                unavailable on the frontend.
              </p>
            </div>
          ) : isStudent ? (
            <div className='space-y-5'>
              {allowsIndividual && (
                <button
                  type='button'
                  disabled={submittingIndividual || submittingTeam}
                  onClick={handleIndividualRegister}
                  className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 py-3 text-sm font-bold text-[#FFFFFF] border border-[#101010] shadow-[3px_3px_0px_#27C77B] hover:bg-[#292929] disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer'
                >
                  <span>{submittingIndividual ? 'Registering...' : 'Register Individually'}</span>
                  {!submittingIndividual && <ArrowRight size={16} />}
                </button>
              )}

              {allowsTeam && pendingTeam && (
                <div
                  className={`space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 ${
                    allowsIndividual ? 'mt-5' : ''
                  }`}
                >
                  <div className='font-bold'>
                    Team &ldquo;{pendingTeam.name}&rdquo; was created, but registration did not
                    complete.
                  </div>
                  <p className='text-xs text-amber-800'>
                    Retry registering this existing team below instead of creating a duplicate team.
                  </p>
                  <div className='flex flex-col gap-2 pt-1'>
                    <button
                      type='button'
                      disabled={submittingTeam}
                      onClick={handleRetryTeamRegistration}
                      className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] border border-[#101010] hover:bg-[#292929] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer'
                    >
                      <span>
                        {submittingTeam ? 'Retrying Registration...' : 'Retry Team Registration'}
                      </span>
                    </button>
                    <div className='flex items-center justify-between gap-2 text-xs font-semibold'>
                      <Link
                        to={`/student/teams/${pendingTeam.id}`}
                        className='text-[#101010] hover:underline'
                      >
                        Manage Team
                      </Link>
                      <button
                        type='button'
                        onClick={() => setPendingTeam(null)}
                        className='text-[#101010]/65 hover:text-[#101010] cursor-pointer'
                      >
                        Create Different Team
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {allowsTeam && !pendingTeam && (
                <form
                  onSubmit={handleTeamRegister}
                  className={`space-y-4 ${allowsIndividual ? 'pt-5 border-t border-[#101010]/10' : ''}`}
                >
                  <div>
                    <h2 className='text-base font-extrabold text-[#101010]'>Register as a Team</h2>
                    <p className='text-xs text-[#101010]/65 mt-0.5'>
                      Create a team and invite members now or later.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor='team-name-input'
                      className='block text-xs font-bold text-[#101010]/75 mb-1'
                    >
                      Team Name
                    </label>
                    <input
                      id='team-name-input'
                      type='text'
                      value={teamName}
                      placeholder='Enter team name'
                      onChange={(e) => setTeamName(e.target.value)}
                      required
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor='team-size-input'
                      className='block text-xs font-bold text-[#101010]/75 mb-1'
                    >
                      Intended Team Size
                    </label>
                    <input
                      id='team-size-input'
                      type='number'
                      min={event.minTeamSize || 1}
                      max={event.maxTeamSize || undefined}
                      value={intendedSize}
                      onChange={(e) => setIntendedSize(e.target.value)}
                      required
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor='team-emails-input'
                      className='block text-xs font-bold text-[#101010]/75 mb-1'
                    >
                      Member Emails (optional, comma-separated)
                    </label>
                    <input
                      id='team-emails-input'
                      type='text'
                      placeholder='teammate1@example.com, teammate2@example.com'
                      value={memberEmails}
                      onChange={(e) => setMemberEmails(e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>

                  <button
                    type='submit'
                    disabled={submittingTeam}
                    className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 py-3 text-sm font-bold text-[#FFFFFF] border border-[#101010] shadow-[3px_3px_0px_#27C77B] hover:bg-[#292929] disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer'
                  >
                    <span>
                      {submittingTeam ? 'Creating Team & Registering...' : 'Create Team & Register'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className='rounded-xl bg-[#F7F7F5] border border-[#101010]/10 p-4 space-y-3 text-sm text-[#101010]/75'>
              <p>
                {role
                  ? 'Event registration is available for Student accounts.'
                  : 'Sign in with a student account to register for this event.'}
              </p>
              {!role && (
                <Link
                  to='/login'
                  className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#101010] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] border border-[#101010] hover:bg-[#292929] transition-colors'
                >
                  <span>Sign In to Register</span>
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
