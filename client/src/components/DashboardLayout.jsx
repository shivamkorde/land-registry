import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu, X, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationPanel from './NotificationPanel';

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar closeMobile={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1 w-full overflow-hidden">
        {/* Top Navbar */}
        <header className="flex items-center justify-between h-20 px-4 bg-white border-b border-gray-100 shadow-sm lg:px-8 shrink-0">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-gray-500 rounded-lg lg:hidden hover:bg-gray-100"
            >
              <Menu size={24} />
            </button>
            <div className="hidden ml-4 lg:block">
              <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">
                LAND<span className="text-blue-600">REGISTRY</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 lg:gap-6">
            <NotificationPanel />
            
            <div className="h-8 w-px bg-gray-100 hidden sm:block"></div>
            
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-none">{user?.fullname}</p>
                <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">{user?.role}</p>
              </div>
              <div className="p-2 bg-blue-50 rounded-full text-blue-600">
                <UserIcon size={20} />
              </div>
            </div>

            <button 
              onClick={logout}
              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
              title="Logout"
            >
              <LogOut size={22} />
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
