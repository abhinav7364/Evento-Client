import React from 'react';
import { ClipboardList, Compass, Home, LayoutDashboard, User } from 'lucide-react';

export const STUDENT_NAV_ITEMS = [
  { to: '/student/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
  { to: '/student/registrations', label: 'My Registrations', icon: <ClipboardList size={17} /> },
  { to: '/student/profile', label: 'My Profile', icon: <User size={17} /> },
  { to: '/events', label: 'Explore Events', icon: <Compass size={17} /> },
  { to: '/', label: 'Public Site', icon: <Home size={17} /> },
];
