import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, MapPin } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { PLATFORM_ADMIN_NAV_ITEMS } from './platformAdminNav';
import { apiRequest } from '../../services/api';
import './AdminPages.css';

export default function Colleges() {
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadColleges = async () => {
      try {
        const res = await apiRequest('/colleges');
        setColleges(res.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadColleges();
  }, []);

  return (
    <DashboardLayout title='Platform Admin' roleLabel='Platform Admin' navItems={PLATFORM_ADMIN_NAV_ITEMS}>
        <div className='admin-header'>
          <div>
            <h1>Verified Colleges</h1>
            <p>Approved institutions active on Evento.</p>
          </div>
          <div className='admin-nav-links'>
            <Link to='/platform-admin/dashboard' className='admin-link-btn'>
              Dashboard
            </Link>
            <Link to='/platform-admin/applications' className='admin-link-btn primary'>
              Pending Applications
            </Link>
          </div>
        </div>

        {loading && <p className='admin-alert'>Loading colleges...</p>}
        {error && <p className='admin-alert error'>{error}</p>}

        {!loading && colleges.length === 0 ? (
          <p className='admin-alert'>No verified colleges yet.</p>
        ) : (
          <div className='admin-grid'>
            {colleges.map((col) => (
              <article key={col._id} className='admin-card'>
                <div>
                  <span className='admin-badge'>{col.collegeId}</span>
                  <h3>{col.name}</h3>
                  <div className='admin-meta'>
                    {col.address && (
                      <span>
                        <MapPin size={14} /> {col.address}
                      </span>
                    )}
                    <span>
                      <Building2 size={14} /> Verified
                    </span>
                  </div>
                </div>
                <div className='admin-actions'>
                  <Link to={`/colleges/${col._id}`} className='admin-link-btn'>
                    View Public Profile
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
    </DashboardLayout>
  );
}
