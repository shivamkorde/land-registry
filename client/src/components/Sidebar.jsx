import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Map, 
  FilePlus, 
  ArrowLeftRight, 
  ShieldAlert, 
  Users, 
  FileText,
  X,
  Landmark
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ closeMobile }) => {
  const { user } = useAuth();

  const citizenLinks = [
    { name: 'Dashboard', path: '/dashboard/citizen', icon: <LayoutDashboard size={20} /> },
    { name: 'My Lands', path: '/dashboard/citizen/my-lands', icon: <Map size={20} /> },
    { name: 'Register Land', path: '/dashboard/citizen/register-land', icon: <FilePlus size={20} /> },
    { name: 'Transfers', path: '/dashboard/citizen/transfers', icon: <ArrowLeftRight size={20} /> },
    { name: 'Disputes', path: '/dashboard/citizen/disputes', icon: <ShieldAlert size={20} /> },
  ];

  const officerLinks = [
    { name: 'Overview', path: '/dashboard/officer', icon: <LayoutDashboard size={20} /> },
    { name: 'Pending Reviews', path: '/dashboard/officer/pending', icon: <FileText size={20} /> },
    { name: 'Transfers', path: '/dashboard/officer/transfers', icon: <ArrowLeftRight size={20} /> },
    { name: 'Disputes', path: '/dashboard/officer/disputes', icon: <ShieldAlert size={20} /> },
  ];

  const adminLinks = [
    { name: 'Control Panel', path: '/dashboard/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Users', path: '/dashboard/admin/users', icon: <Users size={20} /> },
    { name: 'Fraud Alerts', path: '/dashboard/admin/fraud', icon: <ShieldAlert size={20} /> },
    { name: 'System Reports', path: '/dashboard/admin/reports', icon: <FileText size={20} /> },
    { name: 'Activity Logs', path: '/dashboard/admin/activity', icon: <FileText size={20} /> },
  ];

  const links = user?.role === 'admin' ? adminLinks : (user?.role === 'officer' ? officerLinks : citizenLinks);

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-100">
      <div className="flex items-center justify-between h-20 px-6 border-b border-gray-50">
        <div className="flex items-center gap-2">
          <Landmark className="text-blue-600" size={28} />
          <span className="font-extrabold text-gray-900 tracking-tighter">GOV<span className="text-blue-600 font-bold">PORTAL</span></span>
        </div>
        <button onClick={closeMobile} className="lg:hidden p-1 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <p className="px-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Main Menu</p>
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            onClick={closeMobile}
            end={link.path.endsWith('dashboard/citizen') || link.path.endsWith('dashboard/officer') || link.path.endsWith('dashboard/admin')}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200
              ${isActive 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 translate-x-1' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
            `}
          >
            {link.icon}
            {link.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 bg-gray-50 m-4 rounded-2xl border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">System Status: Online</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
