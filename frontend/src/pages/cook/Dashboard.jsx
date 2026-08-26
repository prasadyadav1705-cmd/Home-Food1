import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cookAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner, KPICard, StatusBadge } from '../../components/common/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export default function CookDashboard() {
  const { user } = useAuth();
  const [data, setData]   = useState(null);
  const [avail, setAvail] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cookAPI.getDashboard().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const toggleAvailability = async () => {
    try {
      const res = await cookAPI.toggleAvailability();
      setAvail(res.data.isAvailable);
      toast.success(`You are now ${res.data.isAvailable ? 'available' : 'unavailable'}`);
    } catch { toast.error('Failed to update availability'); }
  };

  if (loading) return <Spinner center />;
  const stats = data?.stats || {};
  const weekly = data?.weeklyEarnings || [];
  const recent = data?.recentOrders || [];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-brown">Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 mt-1">Manage your kitchen business</p>
        </div>
        <button onClick={toggleAvailability} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm border-2 transition-all ${avail ? 'bg-hgreen-pale border-hgreen text-hgreen' : 'bg-red-50 border-red-300 text-red-600'}`}>
          <span className={`w-2 h-2 rounded-full ${avail ? 'bg-hgreen' : 'bg-red-500'}`} />
          {avail ? 'Available for Orders' : 'Unavailable'}
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard label="Total Earnings" value={`₹${(stats.totalEarnings||0).toLocaleString()}`} icon="💰" color="saffron" trend="+12%" />
        <KPICard label="Active Subscribers" value={stats.activeSubscribers||0} icon="👥" color="green" trend="+8%" />
        <KPICard label="Monthly Orders" value={stats.monthlyOrders||0} icon="📦" color="gold" />
        <KPICard label="Rating" value={`${(stats.rating||0).toFixed(1)}★`} icon="⭐" color="blue" />
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="font-serif font-bold text-brown text-lg mb-4">Weekly Earnings</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weekly.length ? weekly : [{day:'Mon',earnings:0},{day:'Tue',earnings:0},{day:'Wed',earnings:0},{day:'Thu',earnings:0},{day:'Fri',earnings:0},{day:'Sat',earnings:0},{day:'Sun',earnings:0}]} barSize={32}>
              <XAxis dataKey="day" tick={{fontSize:11,fill:'#9ca3af'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize:11,fill:'#9ca3af'}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v}`} />
              <Tooltip formatter={v=>[`₹${v}`,'Earnings']} contentStyle={{borderRadius:12,border:'none',fontSize:13}} />
              <Bar dataKey="earnings" fill="#E8560A" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-serif font-bold text-brown text-lg">Recent Orders</h3>
            <Link to="/cook/orders" className="text-saffron text-sm font-semibold hover:underline">View All</Link>
          </div>
          {recent.length === 0 ? <div className="flex items-center justify-center h-40 text-gray-300 text-sm">No orders yet. Share your profile!</div>
            : recent.map(o => (
              <div key={o._id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-saffron-pale text-saffron text-xs font-bold flex items-center justify-center">{o.customer?.name?.[0]}</div>
                  <div><div className="font-semibold text-brown text-sm">{o.customer?.name}</div><div className="text-xs text-gray-400 capitalize">{o.deliverySlot}</div></div>
                </div>
                <div className="flex items-center gap-2"><span className="font-bold text-saffron text-sm">₹{o.totalAmount}</span><StatusBadge status={o.status} /></div>
              </div>
            ))
          }
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {[{to:'/cook/menu',icon:'🍽',title:'Manage Menu',desc:'Add, edit menu items'},{to:'/cook/orders',icon:'📦',title:'View Orders',desc:'Accept and manage orders'},{to:'/cook/ai-helper',icon:'✨',title:'AI Menu Helper',desc:'Generate dish descriptions'}].map(a => (
          <Link key={a.to} to={a.to} className="card-hover p-5 flex items-center gap-4">
            <div className="text-3xl">{a.icon}</div>
            <div><div className="font-bold text-brown text-sm">{a.title}</div><div className="text-xs text-gray-400 mt-0.5">{a.desc}</div></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
