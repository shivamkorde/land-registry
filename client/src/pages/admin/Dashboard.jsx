import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { ShieldAlert, Users, Landmark, Activity, Download } from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [statsRes, logsRes] = await Promise.all([
          fetch('http://localhost:5001/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('http://localhost:5001/api/admin/activity', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        
        if (statsRes.ok) setData(await statsRes.json());
        if (logsRes.ok) setLogs(await logsRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const exportReport = (type) => {
    const token = localStorage.getItem('token');
    window.open(`http://localhost:5001/api/reports/${type}?token=${token}`, '_blank');
  };

  if (loading) return <div className="p-8 text-center">Loading Administrative Control Panel...</div>;

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Administrator Command Center</h2>
          <p className="text-gray-500">System-wide monitoring and fraud prevention</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportReport('registrations')} className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-700">
            <Download size={16} /> REGISTRATIONS
          </button>
          <button onClick={() => exportReport('fraud')} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700">
            <Download size={16} /> FRAUD ALERTS
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Citizens" value={data?.stats.citizens} icon={<Users className="text-blue-600" />} />
        <StatCard title="Total Officers" value={data?.stats.officers} icon={<Landmark className="text-indigo-600" />} />
        <StatCard title="Registered Lands" value={data?.stats.lands} icon={<Activity className="text-green-600" />} />
        <StatCard title="Fraud Alerts" value={data?.stats.fraudAlerts} icon={<ShieldAlert className="text-red-600" />} color="border-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Registration Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6">Registration Velocity (30 Days)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.registrations}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="createdAt" hide />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="id" stroke="#2563eb" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* District Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6">Land Distribution by District</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.districtCounts}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="district" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="_count.id">
                  {data?.districtCounts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">System-wide Activity Log</h3>
          <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500">LAST 50 ACTIONS</span>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">User</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Activity</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{log.user.fullname}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{log.activity}</td>
                <td className="px-6 py-4 text-sm text-gray-400">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color = "border-blue-500" }) => (
  <div className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${color}`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500 uppercase">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value || 0}</p>
      </div>
      <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
    </div>
  </div>
);

export default AdminDashboard;
