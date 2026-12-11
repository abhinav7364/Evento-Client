import React from 'react';
import { Building2, ClipboardList, Home, LayoutDashboard, User } from 'lucide-react';

export const PLATFORM_ADMIN_NAV_ITEMS = [
  { to: '/platform-admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
  { to: '/platform-admin/applications', label: 'Applications', icon: <ClipboardList size={17} /> },
  { to: '/platform-admin/colleges', label: 'Verified Colleges', icon: <Building2 size={17} /> },
  { to: '/platform-admin/profile', label: 'My Profile', icon: <User size={17} /> },
  { to: '/', label: 'Public Site', icon: <Home size={17} /> },
];
