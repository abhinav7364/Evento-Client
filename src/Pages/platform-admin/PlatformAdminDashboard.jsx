import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  ClipboardList,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { PLATFORM_ADMIN_NAV_ITEMS } from './platformAdminNav';
import { apiRequest } from '../../services/api';

const STATUS_BADGE_CLASSES = {
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

export default function PlatformAdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [festsCount, setFestsCount] = useState(0);
  const [eventsCount, setEventsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appsRes, colsRes, festsRes, eventsRes] = await Promise.all([
          apiRequest('/admin/college-applications'),
          apiRequest('/colleges'),
          apiRequest('/fests'),
          apiRequest('/events'),
        ]);

        setApplications(appsRes.data || []);
        setColleges(colsRes.data || []);
        setFestsCount((festsRes.data || []).length);
        setEventsCount((eventsRes.events || []).length);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout title='Platform Admin' roleLabel='Platform Admin' navItems={PLATFORM_ADMIN_NAV_ITEMS}>
      <div className='space-y-8'>
        {/* Page Header */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-2xl sm:text-3xl font-bold text-[#101010] tracking-tight'>
              Platform Admin Dashboard
            </h1>
            <p className='text-sm text-[#101010]/70 mt-1'>
              Overview of college onboarding applications, verified colleges, fests, and events.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2.5'>
            <Link
              to='/platform-admin/applications'
              className='inline-flex items-center gap-2 rounded-lg bg-[#101010] border border-[#101010] px-4 py-2 text-sm font-semibold text-[#FFFFFF] shadow-[2px_2px_0px_#27C77B] hover:bg-[#292929] transition-colors'
            >
              <ClipboardList size={16} />
              <span>Review Applications</span>
            </Link>
            <Link
              to='/platform-admin/colleges'
              className='inline-flex items-center gap-2 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
            >
              <span>All Colleges</span>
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

        {/* Stats Grid */}
        <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4'>
          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#101010]/65'>
              <ClipboardList size={16} className='text-[#27C77B]' />
              <span>Pending Applications</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-[#101010]'>
              {loading ? '...' : applications.length}
            </div>
          </div>

          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#101010]/65'>
              <Building2 size={16} className='text-[#27C77B]' />
              <span>Verified Colleges</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-[#101010]'>
              {loading ? '...' : colleges.length}
            </div>
          </div>

          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#101010]/65'>
              <Sparkles size={16} className='text-[#27C77B]' />
              <span>Published Fests</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-[#101010]'>
              {loading ? '...' : festsCount}
            </div>
          </div>

          <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs'>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#101010]/65'>
              <Calendar size={16} className='text-[#27C77B]' />
              <span>Published Events</span>
            </div>
            <div className='mt-2 text-3xl font-bold text-[#101010]'>
              {loading ? '...' : eventsCount}
            </div>
          </div>
        </div>

        {/* Recent Pending Applications */}
        <section className='space-y-4'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-lg sm:text-xl font-bold text-[#101010]'>
              Recent Pending Applications
            </h2>
            <Link
              to='/platform-admin/applications'
              className='inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#27C77B] hover:underline transition-colors'
            >
              <span>View All</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-6 text-sm text-[#101010]/70'>
              No pending college applications.
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'>
              {applications.slice(0, 3).map((app) => {
                const badgeClass =
                  STATUS_BADGE_CLASSES[app.status] ||
                  'bg-amber-50 text-amber-700 border-amber-200';
                return (
                  <article
                    key={app._id}
                    className='rounded-xl border border-[#101010]/12 bg-[#FFFFFF] p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-[#101010]/30 transition-colors'
                  >
                    <div className='space-y-2.5'>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
                      >
                        {app.status || 'pending'}
                      </span>
                      <h3 className='text-base font-bold text-[#101010]'>
                        {app.collegeName}
                      </h3>
                      <div className='space-y-1.5 text-sm text-[#101010]/75'>
                        <div className='flex items-center gap-2'>
                          <Mail size={14} className='shrink-0 text-[#27C77B]' />
                          <span className='truncate'>{app.officialEmail}</span>
                        </div>
                        <div className='flex items-center gap-2'>
                          <User size={14} className='shrink-0 text-[#27C77B]' />
                          <span>{app.contactPerson}</span>
                        </div>
                      </div>
                    </div>

                    <div className='pt-3 border-t border-[#101010]/10 flex flex-wrap gap-2'>
                      <Link
                        to={`/platform-admin/applications/${app._id}`}
                        className='inline-flex items-center gap-1.5 rounded-lg border border-[#101010]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F7F7F5] transition-colors'
                      >
                        <span>Review</span>
                        <ArrowRight size={13} />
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
