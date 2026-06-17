import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5001/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setNotifications(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:5001/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch('http://localhost:5001/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 z-20 overflow-hidden animate-in fade-in zoom-in duration-150 origin-top-right">
            <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-gray-800 text-sm">Notifications</h3>
              <button 
                onClick={markAllRead}
                className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((note) => (
                  <div 
                    key={note.id} 
                    onClick={() => markAsRead(note.id)}
                    className={`p-4 border-b border-gray-50 cursor-pointer transition-colors ${!note.isRead ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                  >
                    <p className={`text-sm ${!note.isRead ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                      {note.message}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-2 uppercase tracking-wider">
                      {new Date(note.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400 italic text-sm">
                  No notifications yet
                </div>
              )}
            </div>
            <div className="p-3 bg-gray-50 text-center border-t border-gray-100">
              <button className="text-xs text-gray-500 font-bold hover:text-gray-700">VIEW ALL ACTIVITY</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationPanel;
