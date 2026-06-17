import React, { useState, useEffect } from 'react';

const OfficerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5001/api/officer/stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setStats(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Officer Dashboard</h2>
        <p className="text-gray-500">Revenue and Land Records Oversight</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-amber-500">
          <p className="text-sm font-medium text-gray-500 uppercase">Pending Reviews</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.pending}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
          <p className="text-sm font-medium text-gray-500 uppercase">Approved Today</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.approvedToday}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
          <p className="text-sm font-medium text-gray-500 uppercase">Open Disputes</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.disputes}</p>
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-blue-800 text-lg">Awaiting Action</h4>
          <p className="text-blue-600 text-sm">There are {stats?.pending} land registration requests waiting for your verification.</p>
        </div>
        <button className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg hover:bg-blue-700">
          Review Now
        </button>
      </div>
    </div>
  );
};

export default OfficerDashboard;
