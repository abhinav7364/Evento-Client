import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';
import '../platform-admin/AdminPages.css';

export default function CoordinatorAssignments() {
  const [fests, setFests] = useState([]);
  const [events, setEvents] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [targetType, setTargetType] = useState('fest');
  const [targetId, setTargetId] = useState('');
  const [coordinatorId, setCoordinatorId] = useState('');
  const [assignedList, setAssignedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [festsRes, eventsRes, coordsRes] = await Promise.all([
          apiRequest('/fests/manage'),
          apiRequest('/events/college'),
          apiRequest('/auth/coordinators'),
        ]);
        const loadedFests = festsRes.data || [];
        const loadedEvents = eventsRes.events || [];
        const loadedCoords = (coordsRes.data || coordsRes.coordinators || []).filter((c) => c.isActive);
        setFests(loadedFests);
        setEvents(loadedEvents);
        setCoordinators(loadedCoords);
        if (loadedFests.length > 0) setTargetId(loadedFests[0]._id);
        if (loadedCoords.length > 0) setCoordinatorId(loadedCoords[0]._id);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const loadTargetAssignments = async (type, id) => {
    if (!id) {
      setAssignedList([]);
      return;
    }
    try {
      const endpoint = type === 'fest' ? `/fests/${id}/coordinators` : `/events/${id}/coordinators`;
      const res = await apiRequest(endpoint);
      setAssignedList(res.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadTargetAssignments(targetType, targetId);
  }, [targetType, targetId]);

  const handleTypeChange = (nextType) => {
    setTargetType(nextType);
    const list = nextType === 'fest' ? fests : events;
    setTargetId(list[0]?._id || '');
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!targetId || !coordinatorId) return;
    setError('');
    setMessage('');
    try {
      const endpoint =
        targetType === 'fest'
          ? `/fests/${targetId}/coordinators`
          : `/events/${targetId}/coordinators`;
      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({ coordinatorIds: [coordinatorId] }),
      });
      setMessage(res.message || 'Coordinator assigned');
      await loadTargetAssignments(targetType, targetId);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnassign = async (coordId) => {
    if (!targetId || !coordId) return;
    setError('');
    setMessage('');
    try {
      const endpoint =
        targetType === 'fest'
          ? `/fests/${targetId}/coordinators/${coordId}`
          : `/events/${targetId}/coordinators/${coordId}`;
      const res = await apiRequest(endpoint, { method: 'DELETE' });
      setMessage(res.message || 'Coordinator unassigned');
      await loadTargetAssignments(targetType, targetId);
    } catch (err) {
      setError(err.message);
    }
  };

  const targets = targetType === 'fest' ? fests : events;

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='admin-header'>
        <div>
          <h1>Coordinator Assignments</h1>
          <p>Assign or unassign coordinators for fests and events.</p>
        </div>
      </div>

      {loading && <p className='admin-alert'>Loading data...</p>}
      {error && <p className='admin-alert error'>{error}</p>}
      {message && <p className='admin-alert success'>{message}</p>}

      {!loading && (
        <>
          <form className='admin-card' onSubmit={handleAssign} style={{ maxWidth: 540, marginBottom: 24 }}>
            <h3>Assign Coordinator</h3>
            <label>
              <div>Assignment Type</div>
              <select
                value={targetType}
                onChange={(e) => handleTypeChange(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
              >
                <option value='fest'>Fest</option>
                <option value='event'>Event</option>
              </select>
            </label>

            <label>
              <div>{targetType === 'fest' ? 'Select Fest' : 'Select Event'}</div>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
              >
                {targets.length === 0 ? (
                  <option value=''>No {targetType}s available</option>
                ) : (
                  targets.map((item) => (
                    <option key={item._id} value={item._id}>{item.title}</option>
                  ))
                )}
              </select>
            </label>

            <label>
              <div>Select Active Coordinator</div>
              <select
                value={coordinatorId}
                onChange={(e) => setCoordinatorId(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
              >
                {coordinators.length === 0 ? (
                  <option value=''>No active coordinators</option>
                ) : (
                  coordinators.map((c) => (
                    <option key={c._id} value={c._id}>{c.name} ({c.username})</option>
                  ))
                )}
              </select>
            </label>

            <div className='admin-actions'>
              <button
                type='submit'
                className='btn-approve'
                disabled={!targetId || !coordinatorId}
              >
                Assign Coordinator
              </button>
            </div>
          </form>

          <section>
            <h2>Currently Assigned Coordinators</h2>
            {assignedList.length === 0 ? (
              <p className='admin-alert'>No coordinators assigned to this {targetType}.</p>
            ) : (
              <div className='admin-grid'>
                {assignedList.map((assignment) => {
                  const coord = assignment.coordinator || {};
                  return (
                    <article key={assignment._id} className='admin-card'>
                      <div>
                        <span className='admin-badge'>active</span>
                        <h3>{coord.name || 'Coordinator'}</h3>
                        <div className='admin-meta'>
                          {coord.username && <span>Username: {coord.username}</span>}
                        </div>
                      </div>
                      <div className='admin-actions'>
                        <button
                          type='button'
                          className='btn-reject'
                          onClick={() => handleUnassign(coord._id)}
                        >
                          Unassign
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}
