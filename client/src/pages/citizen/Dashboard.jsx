import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const CitizenDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5001/api/lands/stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="animate-pulse">Loading dashboard...</div>;

  const stats = [
    { label: 'Total Lands', value: data?.stats.total || 0, color: 'bg-blue-500' },
    { label: 'Pending', value: data?.stats.pending || 0, color: 'bg-amber-500' },
    { label: 'Approved', value: data?.stats.approved || 0, color: 'bg-green-500' },
    { label: 'Active Disputes', value: data?.stats.disputes || 0, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Welcome back, {user?.fullname}</h2>
        <p className="text-gray-500">Overview of your land holdings and applications</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-500 uppercase">{stat.label}</p>
            <div className="mt-2 flex items-baseline">
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <div className={`ml-4 w-2 h-2 rounded-full ${stat.color}`}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold text-gray-800">Recent Notifications</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {data?.recentNotifications.length > 0 ? (
            data.recentNotifications.map((note) => (
              <div key={note.id} className="p-4 hover:bg-gray-50 transition-colors">
                <p className="text-sm text-gray-700">{note.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(note.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <p className="p-8 text-center text-gray-400 italic">No new notifications</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
