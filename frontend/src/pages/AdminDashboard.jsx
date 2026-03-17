import { useState, useEffect } from 'react';
import API from '../api/axios';
import { toast } from 'react-toastify';
import { MdPeople, MdHotel, MdBookOnline, MdAttachMoney, MdPersonAdd } from 'react-icons/md';
import { HiOutlineTrash, HiOutlineBan, HiOutlineCheck, HiOutlineSearch } from 'react-icons/hi';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('');

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    try { const { data } = await API.get('/admin/stats'); setStats(data.stats); } catch {}
    setLoading(false);
  };

  const loadUsers = async () => {
    try { const params = {}; if (userSearch) params.search = userSearch; if (userFilter) params.role = userFilter; const { data } = await API.get('/admin/users', { params }); setUsers(data.users || []); } catch {}
  };

  const loadHotels = async () => { try { const { data } = await API.get('/admin/hotels'); setHotels(data.hotels || []); } catch {} };
  const loadBookings = async () => { try { const { data } = await API.get('/admin/bookings'); setBookings(data.bookings || []); } catch {} };

  useEffect(() => { if (tab === 'users') loadUsers(); if (tab === 'hotels') loadHotels(); if (tab === 'bookings') loadBookings(); }, [tab]);

  const toggleBlock = async (id) => { try { await API.put(`/admin/users/${id}/block`); toast.success('Updated'); loadUsers(); } catch {} };
  const approveHost = async (id) => { try { await API.put(`/admin/hosts/${id}/approve`); toast.success('Host approved'); loadUsers(); } catch {} };
  const deleteHotel = async (id) => { if (!window.confirm('Delete?')) return; try { await API.delete(`/admin/hotels/${id}`); toast.success('Deleted'); loadHotels(); } catch {} };
  const deleteUser = async (id) => { if (!window.confirm('Delete user?')) return; try { await API.delete(`/admin/users/${id}`); toast.success('Deleted'); loadUsers(); } catch {} };

  const statusColors = { pending: 'text-yellow-400 bg-yellow-500/10', confirmed: 'text-green-400 bg-green-500/10', cancelled: 'text-red-400 bg-red-500/10', completed: 'text-blue-400 bg-blue-500/10' };
  const tabs = ['overview', 'users', 'hotels', 'bookings'];

  if (loading) return <div className="min-h-screen bg-dark flex items-center justify-center pt-20"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const chartData = stats?.monthlyBookings ? {
    labels: stats.monthlyBookings.map(m => m._id),
    datasets: [{ label: 'Bookings', data: stats.monthlyBookings.map(m => m.count), backgroundColor: 'rgba(99, 102, 241, 0.7)', borderRadius: 6 },
      { label: 'Revenue (₹K)', data: stats.monthlyBookings.map(m => Math.round(m.revenue / 1000)), backgroundColor: 'rgba(245, 158, 11, 0.7)', borderRadius: 6 }]
  } : null;

  const chartOptions = { responsive: true, plugins: { legend: { labels: { color: '#94a3b8' } } }, scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } } } };

  return (
    <div className="min-h-screen bg-dark pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-6">Admin Dashboard</h1>

        <div className="flex gap-2 mb-6 border-b border-slate-800 pb-2">
          {tabs.map(t => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${tab === t ? 'gradient-primary text-white' : 'text-slate-400 hover:text-white'}`}>{t}</button>)}
        </div>

        {tab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[{ icon: <MdPeople />, label: 'Users', val: stats.totalUsers, c: 'from-blue-500 to-cyan-500' },
                { icon: <MdPersonAdd />, label: 'Hosts', val: stats.totalHosts, c: 'from-violet-500 to-purple-500' },
                { icon: <MdHotel />, label: 'Hotels', val: stats.totalHotels, c: 'from-emerald-500 to-green-500' },
                { icon: <MdHotel />, label: 'Rooms', val: stats.totalRooms, c: 'from-teal-500 to-cyan-500' },
                { icon: <MdBookOnline />, label: 'Bookings', val: stats.totalBookings, c: 'from-amber-500 to-orange-500' },
                { icon: <MdAttachMoney />, label: 'Revenue', val: `₹${stats.totalRevenue?.toLocaleString()}`, c: 'from-pink-500 to-rose-500' }
              ].map((s, i) => (
                <div key={i} className="glass rounded-xl p-4">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${s.c} flex items-center justify-center text-white text-lg mb-2`}>{s.icon}</div>
                  <p className="text-xs text-slate-400">{s.label}</p>
                  <p className="text-xl font-bold text-white">{s.val}</p>
                </div>
              ))}
            </div>
            {chartData && <div className="glass rounded-xl p-6"><h3 className="text-white font-semibold mb-4">Monthly Analytics</h3><Bar data={chartData} options={chartOptions} /></div>}
            {stats.recentBookings?.length > 0 && (
              <div className="glass rounded-xl p-6">
                <h3 className="text-white font-semibold mb-4">Recent Bookings</h3>
                <div className="overflow-x-auto"><table className="w-full text-sm">
                  <thead><tr className="text-slate-400 border-b border-slate-700"><th className="text-left pb-3">Guest</th><th className="text-left pb-3">Hotel</th><th className="text-left pb-3">Room</th><th className="text-left pb-3">Status</th></tr></thead>
                  <tbody>{stats.recentBookings.map(b => (
                    <tr key={b._id} className="border-b border-slate-800"><td className="py-3 text-white">{b.guest?.name}</td><td className="py-3 text-slate-300">{b.hotel?.name}</td><td className="py-3 text-slate-400">{b.room?.title}</td><td className="py-3"><span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusColors[b.status]}`}>{b.status}</span></td></tr>
                  ))}</tbody>
                </table></div>
              </div>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div>
            <div className="flex gap-3 mb-4">
              <div className="flex-1 relative"><HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="text" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadUsers()} placeholder="Search users..." className="w-full pl-10 pr-4 py-2 bg-dark-light rounded-lg border border-slate-700 text-white text-sm focus:border-primary focus:outline-none" /></div>
              <select value={userFilter} onChange={(e) => { setUserFilter(e.target.value); }} className="px-4 py-2 bg-dark-light rounded-lg border border-slate-700 text-white text-sm">
                <option value="">All Roles</option><option value="guest">Guests</option><option value="host">Hosts</option><option value="admin">Admins</option>
              </select>
              <button onClick={loadUsers} className="px-4 py-2 rounded-lg gradient-primary text-white text-sm">Search</button>
            </div>
            <div className="glass rounded-xl overflow-hidden">
              <table className="w-full text-sm"><thead><tr className="text-slate-400 border-b border-slate-700"><th className="text-left p-4">Name</th><th className="text-left p-4">Email</th><th className="text-left p-4">Role</th><th className="text-left p-4">Status</th><th className="text-right p-4">Actions</th></tr></thead>
              <tbody>{users.map(u => (
                <tr key={u._id} className="border-b border-slate-800 hover:bg-slate-800/30">
                  <td className="p-4 text-white">{u.name}</td><td className="p-4 text-slate-400">{u.email}</td>
                  <td className="p-4"><span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary-light capitalize">{u.role}</span></td>
                  <td className="p-4">{u.isBlocked ? <span className="text-xs text-red-400">Blocked</span> : u.role === 'host' && !u.isApproved ? <span className="text-xs text-yellow-400">Pending</span> : <span className="text-xs text-green-400">Active</span>}</td>
                  <td className="p-4 text-right">
                    <div className="flex gap-1 justify-end">
                      {u.role === 'host' && !u.isApproved && <button onClick={() => approveHost(u._id)} className="p-1.5 rounded-lg hover:bg-green-500/10 text-green-400" title="Approve"><HiOutlineCheck /></button>}
                      <button onClick={() => toggleBlock(u._id)} className={`p-1.5 rounded-lg ${u.isBlocked ? 'hover:bg-green-500/10 text-green-400' : 'hover:bg-red-500/10 text-red-400'}`} title={u.isBlocked ? 'Unblock' : 'Block'}><HiOutlineBan /></button>
                      {u.role !== 'admin' && <button onClick={() => deleteUser(u._id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400" title="Delete"><HiOutlineTrash /></button>}
                    </div>
                  </td>
                </tr>
              ))}</tbody></table>
              {users.length === 0 && <p className="text-slate-400 text-center py-8">No users found.</p>}
            </div>
          </div>
        )}

        {tab === 'hotels' && (
          <div className="glass rounded-xl overflow-hidden">
            <table className="w-full text-sm"><thead><tr className="text-slate-400 border-b border-slate-700"><th className="text-left p-4">Hotel</th><th className="text-left p-4">Host</th><th className="text-left p-4">Location</th><th className="text-left p-4">Rating</th><th className="text-right p-4">Actions</th></tr></thead>
            <tbody>{hotels.map(h => (
              <tr key={h._id} className="border-b border-slate-800 hover:bg-slate-800/30">
                <td className="p-4 text-white font-medium">{h.name}</td><td className="p-4 text-slate-400">{h.host?.name}</td>
                <td className="p-4 text-slate-400">{h.location?.city}</td><td className="p-4 text-yellow-400">⭐ {h.rating?.toFixed(1)}</td>
                <td className="p-4 text-right"><button onClick={() => deleteHotel(h._id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"><HiOutlineTrash /></button></td>
              </tr>
            ))}</tbody></table>
            {hotels.length === 0 && <p className="text-slate-400 text-center py-8">No hotels.</p>}
          </div>
        )}

        {tab === 'bookings' && (
          <div className="glass rounded-xl overflow-hidden">
            <table className="w-full text-sm"><thead><tr className="text-slate-400 border-b border-slate-700"><th className="text-left p-4">Guest</th><th className="text-left p-4">Hotel</th><th className="text-left p-4">Room</th><th className="text-left p-4">Dates</th><th className="text-left p-4">Amount</th><th className="text-left p-4">Status</th></tr></thead>
            <tbody>{bookings.map(b => (
              <tr key={b._id} className="border-b border-slate-800 hover:bg-slate-800/30">
                <td className="p-4 text-white">{b.guest?.name}</td><td className="p-4 text-slate-300">{b.hotel?.name}</td><td className="p-4 text-slate-400">{b.room?.title}</td>
                <td className="p-4 text-slate-400 text-xs">{new Date(b.checkIn).toLocaleDateString()} - {new Date(b.checkOut).toLocaleDateString()}</td>
                <td className="p-4 text-primary font-medium">₹{b.totalPrice?.toLocaleString()}</td>
                <td className="p-4"><span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusColors[b.status]}`}>{b.status}</span></td>
              </tr>
            ))}</tbody></table>
            {bookings.length === 0 && <p className="text-slate-400 text-center py-8">No bookings.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
