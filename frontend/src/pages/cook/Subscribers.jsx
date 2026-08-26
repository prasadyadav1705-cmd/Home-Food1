import { useState, useEffect } from 'react';
import { subAPI } from '../../services/api';
import { Spinner, EmptyState, StatusBadge } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

export default function CookSubscribers() {
  const [subs, setSubs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('active');

  useEffect(() => {
    // Cooks see their own subscribers via the dashboard data
    // For now we pull from the admin-adjacent logic
    setLoading(false);
    setSubs([]); // Populated from backend when integrated
  }, []);

  const stats = {
    active:    subs.filter(s => s.status === 'active').length,
    paused:    subs.filter(s => s.status === 'paused').length,
    cancelled: subs.filter(s => s.status === 'cancelled').length,
    revenue:   subs.filter(s => s.status === 'active').reduce((t, s) => t + (s.plan?.price || 0), 0),
  };

  const filtered = filter ? subs.filter(s => s.status === filter) : subs;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-brown">Subscribers</h1>
        <p className="text-gray-500 mt-1">Manage your tiffin subscription customers</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Active', value: stats.active, color: 'bg-hgreen-pale text-hgreen' },
          { label: 'Paused', value: stats.paused, color: 'bg-amber-50 text-amber-700' },
          { label: 'Cancelled', value: stats.cancelled, color: 'bg-red-50 text-red-600' },
          { label: 'Monthly Revenue', value: `₹${stats.revenue.toLocaleString()}`, color: 'bg-saffron-pale text-saffron' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-2xl p-4 text-center`}>
            <div className="font-serif text-2xl font-bold">{s.value}</div>
            <div className="text-xs font-semibold mt-0.5 opacity-80">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {[['all', 'All'], ['active', 'Active'], ['paused', 'Paused'], ['cancelled', 'Cancelled']].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v === 'all' ? '' : v)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${filter === (v === 'all' ? '' : v) ? 'bg-saffron-pale border-saffron text-saffron' : 'border-gray-200 text-gray-500 hover:border-saffron hover:text-saffron'}`}>
            {l}
          </button>
        ))}
      </div>

      {loading ? <Spinner center /> : filtered.length === 0 ? (
        <EmptyState icon="👥" title="No subscribers yet" subtitle="Share your cook profile link to get your first subscriber!" />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Customer', 'Plan', 'Started', 'Ends', 'Paid', 'Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-saffron-pale text-saffron text-xs font-bold flex items-center justify-center">{s.customer?.name?.[0]}</div>
                      <div>
                        <div className="font-semibold text-brown text-sm">{s.customer?.name}</div>
                        <div className="text-xs text-gray-400">{s.customer?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{s.plan?.planType || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(s.startDate).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(s.endDate).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3 font-bold text-saffron">₹{s.totalPaid}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
