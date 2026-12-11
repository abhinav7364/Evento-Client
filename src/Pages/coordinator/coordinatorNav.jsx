import React from 'react';
import { Calendar, Home, LayoutDashboard, PlusCircle, User } from 'lucide-react';

export const COORDINATOR_NAV_ITEMS = [
  { to: '/coordinator/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
  { to: '/coordinator/events', label: 'My Events', icon: <Calendar size={17} /> },
  { to: '/coordinator/events/create', label: 'Create Event', icon: <PlusCircle size={17} /> },
  { to: '/coordinator/profile', label: 'My Profile', icon: <User size={17} /> },
  { to: '/', label: 'Public Site', icon: <Home size={17} /> },
];
