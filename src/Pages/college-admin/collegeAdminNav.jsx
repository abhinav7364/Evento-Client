import React from 'react';
import { Building2, Calendar, Home, LayoutDashboard, Sparkles, User, UserCheck, Users } from 'lucide-react';

export const COLLEGE_ADMIN_NAV_ITEMS = [
  { to: '/college-admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
  { to: '/college-admin/profile', label: 'College Profile', icon: <Building2 size={17} /> },
  { to: '/college-admin/fests', label: 'Fests', icon: <Sparkles size={17} /> },
  { to: '/college-admin/coordinators', label: 'Coordinators', icon: <Users size={17} /> },
  { to: '/college-admin/assignments', label: 'Assignments', icon: <UserCheck size={17} /> },
  { to: '/college-admin/events', label: 'Events', icon: <Calendar size={17} /> },
  { to: '/college-admin/my-profile', label: 'My Profile', icon: <User size={17} /> },
  { to: '/', label: 'Public Site', icon: <Home size={17} /> },
];
