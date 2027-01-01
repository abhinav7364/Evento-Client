import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { COLLEGE_ADMIN_NAV_ITEMS } from './collegeAdminNav';
import { apiRequest } from '../../services/api';

const QUICK_LINKS = [
  {
    to: '/college-admin/profile',
    title: 'Manage College Profile',
    description: 'Update institution name, email, and address.',
    icon: Building2,
  },
  {
    to: '/college-admin/fests',
    title: 'Manage Fests',
    description: 'Create fests and toggle draft or published status.',
    icon: Sparkles,
  },
  {
    to: '/college-admin/coordinators',
    title: 'Manage Coordinators',
    description: 'Create coordinator accounts and manage active status.',
    icon: Users,
  },
  {
    to: '/college-admin/assignments',
    title: 'Coordinator Assignments',
    description: 'Assign or unassign coordinators to fests and events.',
    icon: UserCheck,
  },
  {
    to: '/college-admin/events',
    title: 'College Events',
    description: 'View all college events and inspect registrations.',
    icon: Calendar,
  },
];

export default function CollegeAdminDashboard() {
  const [college, setCollege] = useState(null);
  const [fests, setFests] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [meRes, festsRes, coordsRes, eventsRes] = await Promise.all([
          apiRequest('/auth/me'),
          apiRequest('/fests/manage'),
          apiRequest('/auth/coordinators'),
          apiRequest('/events/college'),
        ]);
        setCollege(meRes.data?.college || null);
        setFests(festsRes.data || []);
        setCoordinators(coordsRes.data || coordsRes.coordinators || []);
        setEvents(eventsRes.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const publishedFestsCount = fests.filter((f) => f.status === 'published').length;
  const activeCoordinatorsCount = coordinators.filter((c) => c.isActive).length;
  const publishedEventsCount = events.filter((ev) => ev.status === 'published').length;

  return (
    <DashboardLayout title='College Admin' roleLabel='College Admin' navItems={COLLEGE_ADMIN_NAV_ITEMS}>
      <div className='space-y-8'>
        {/* Page Header */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
              {college?.name ? `${college.name} Dashboard` : 'College Admin Dashboard'}
            </h1>
            <p className='text-sm text-text-muted mt-1'>
              Manage your college profile, fests, coordinators, assignments, and events.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2.5'>
            <Link
              to='/college-admin/fests'
              className='inline-flex items-center gap-2 rounded-lg bg-[#101010] border border-[#101010] px-4 py-2 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#27C77B] hover:bg-[#292929] transition-colors'
            >
              <Sparkles size={16} />
              <span>Manage Fests</span>
            </Link>
            <Link
              to='/college-admin/coordinators'
              className='inline-flex items-center gap-2 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
            >
              <span>Manage Coordinators</span>
            </Link>
          </div>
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

        {/* Overview Statistics */}
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'>
          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Building2 size={16} className='text-[#27C77B]' />
              <span>College ID</span>
            </div>
            <div className='mt-2 text-2xl sm:text-3xl font-bold text-text truncate'>
              {loading ? '...' : college?.collegeId || '-'}
            </div>
            <div className='mt-1 text-xs text-text-muted truncate'>
              {loading ? 'Loading...' : college?.name || 'Institution'}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Sparkles size={16} className='text-[#27C77B]' />
              <span>Fests</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : fests.length}
            </div>
            <div className='mt-1 text-xs text-text-muted'>
              {loading ? '...' : `${publishedFestsCount} published`}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Users size={16} className='text-[#27C77B]' />
              <span>Coordinators</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : coordinators.length}
            </div>
            <div className='mt-1 text-xs text-text-muted'>
              {loading ? '...' : `${activeCoordinatorsCount} active`}
            </div>
          </div>

          <div className='rounded-xl border border-border bg-surface p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-muted'>
              <Calendar size={16} className='text-[#27C77B]' />
              <span>College Events</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-text'>
              {loading ? '...' : events.length}
            </div>
            <div className='mt-1 text-xs text-text-muted'>
              {loading ? '...' : `${publishedEventsCount} published`}
            </div>
          </div>
        </div>

        {/* Management Quick Links */}
        <section className='space-y-4'>
          <h2 className='text-lg sm:text-xl font-bold text-text'>Quick Management</h2>
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className='group rounded-xl border border-border bg-surface p-5 shadow-xs flex items-start justify-between gap-4 hover:border-[#101010] transition-colors'
                >
                  <div className='space-y-1.5'>
                    <div className='inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#FFDF38] border border-[#101010]/15 text-[#101010]'>
                      <Icon size={18} />
                    </div>
                    <h3 className='text-base font-bold text-[#101010] group-hover:text-[#27C77B] transition-colors'>
                      {item.title}
                    </h3>
                    <p className='text-sm text-text-muted'>{item.description}</p>
                  </div>
                  <ArrowRight
                    size={16}
                    className='shrink-0 mt-1 text-[#101010]/45 group-hover:text-[#27C77B] transition-colors'
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent Fests */}
        <section className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-lg sm:text-xl font-bold text-text'>Recent Fests</h2>
            <Link
              to='/college-admin/fests'
              className='inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#27C77B] hover:underline transition-colors'
            >
              <span>View All Fests</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              Loading fests...
            </div>
          ) : fests.length === 0 ? (
            <div className='rounded-xl border border-border bg-surface p-6 text-sm text-text-muted'>
              No fests created yet.
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
              {fests.slice(0, 3).map((fest) => {
                const isPublished = fest.status === 'published';
                return (
                  <article
                    key={fest._id}
                    className='rounded-xl border border-border bg-surface p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-border-strong transition-colors'
                  >
                    <div className='space-y-2.5'>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          isPublished
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {fest.status || 'draft'}
                      </span>
                      <h3 className='text-base font-bold text-text'>{fest.title}</h3>
                      <div className='space-y-1 text-sm text-text-muted'>
                        {fest.venue && <div>Venue: {fest.venue}</div>}
                        {fest.startDate && (
                          <div>Start: {new Date(fest.startDate).toLocaleDateString()}</div>
                        )}
                      </div>
                    </div>

                    <div className='pt-3 border-t border-border flex flex-wrap gap-2'>
                      <Link
                        to='/college-admin/assignments'
                        className='inline-flex items-center rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        Assign Coordinators
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
