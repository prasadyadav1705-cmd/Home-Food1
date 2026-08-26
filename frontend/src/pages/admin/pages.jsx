import { useState, useEffect } from 'react';
import { adminAPI, aiAPI } from '../../services/api';
import { Spinner, KPICard, StatusBadge, EmptyState, Modal } from '../../components/common/index.jsx';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import toast from 'react-hot-toast';

// ── ADMIN DASHBOARD ───────────────────────────────────────────
export function AdminDashboard() {
  const [data, setData]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;
  const stats   = data?.stats || {};
  const revenue = data?.weekRevenue || [];

  return (
    <div>
      <div className="mb-8"><h1 className="font-serif text-3xl font-bold text-brown">Admin Dashboard</h1><p className="text-gray-500 mt-1">Platform overview and analytics</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <KPICard label="Total Customers" value={stats.totalUsers?.toLocaleString()} icon="👥" color="saffron" />
        <KPICard label="Active Cooks" value={stats.totalCooks} icon="👨‍🍳" color="green" />
        <KPICard label="Pending Approvals" value={stats.pendingCooks} icon="⏳" color="gold" trend={stats.pendingCooks > 0 ? `${stats.pendingCooks} pending` : undefined} />
        <KPICard label="Total Orders" value={stats.totalOrders?.toLocaleString()} icon="📦" color="blue" />
        <KPICard label="Active Subscriptions" value={stats.activeSubscriptions} icon="🗓" color="green" />
        <KPICard label="Open Complaints" value={stats.openComplaints} icon="💬" color={stats.openComplaints > 0 ? 'saffron' : 'green'} />
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h3 className="font-serif font-bold text-brown text-lg mb-4">Weekly Revenue</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenue} barSize={36}>
              <XAxis dataKey="day" tick={{fontSize:11,fill:'#9ca3af'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize:11,fill:'#9ca3af'}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v}`} />
              <Tooltip formatter={v=>[`₹${v}`,'Revenue']} contentStyle={{borderRadius:12,border:'none',fontSize:13}} />
              <Bar dataKey="revenue" fill="#E8560A" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h3 className="font-serif font-bold text-brown text-lg mb-4">Recent Orders</h3>
          {(data?.recentOrders||[]).map(o => (
            <div key={o._id} className="flex justify-between items-center py-2.5 border-b border-gray-100 last:border-0">
              <div>
                <div className="font-semibold text-brown text-sm">{o.customer?.name}</div>
                <div className="text-xs text-gray-400">→ {o.cook?.kitchenName}</div>
              </div>
              <div className="flex items-center gap-2"><span className="text-saffron font-bold text-sm">₹{o.totalAmount}</span><StatusBadge status={o.status} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── ADMIN COOKS ───────────────────────────────────────────────
export function AdminCooks() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getPendingCooks().then(r => setPending(r.data.cooks||[])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const approve = async (id) => {
    try { await adminAPI.approveCook(id); setPending(p => p.filter(c => c._id !== id)); toast.success('Cook approved!'); }
    catch { toast.error('Failed to approve'); }
  };
  const reject = async (id) => {
    try { await adminAPI.rejectCook(id); setPending(p => p.filter(c => c._id !== id)); toast.success('Cook rejected.'); }
    catch { toast.error('Failed to reject'); }
  };

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-brown mb-2">Cook Approvals</h1>
      <p className="text-gray-500 mb-6">Review and approve cook registrations</p>
      {loading ? <Spinner center /> : pending.length === 0
        ? <EmptyState icon="✅" title="All caught up!" subtitle="No pending cook applications right now." />
        : <div className="space-y-4">
            {pending.map(cook => (
              <div key={cook._id} className="card p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                <div>
                  <div className="font-serif font-bold text-brown text-lg">{cook.kitchenName}</div>
                  <div className="text-sm text-gray-500">{cook.user?.name} · {cook.user?.email} · {cook.user?.phone}</div>
                  <div className="text-xs text-gray-400 mt-1">{cook.cuisine?.join(', ')} · {cook.area}, {cook.city} · {cook.experience} yrs exp</div>
                  <div className="text-xs text-gray-300 mt-0.5">Applied {new Date(cook.createdAt).toLocaleDateString('en-IN')}</div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => reject(cook._id)} className="px-4 py-2 border-2 border-red-200 text-red-600 rounded-xl text-sm font-semibold hover:bg-red-50 transition-all">Reject</button>
                  <button onClick={() => approve(cook._id)} className="btn-primary px-4 py-2 text-sm">Approve</button>
                </div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}

// ── ADMIN USERS ───────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');

  useEffect(() => {
    adminAPI.getUsers({ role }).then(r => setUsers(r.data.users||[])).catch(console.error).finally(() => setLoading(false));
  }, [role]);

  const toggle = async (id) => {
    try {
      const res = await adminAPI.toggleUser(id);
      setUsers(p => p.map(u => u._id === id ? {...u, isActive: res.data.isActive} : u));
      toast.success(res.data.message);
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-serif text-3xl font-bold text-brown">Manage Users</h1>
        <select value={role} onChange={e => setRole(e.target.value)} className="input w-40">
          <option value="">All Roles</option><option value="customer">Customers</option><option value="cook">Cooks</option>
        </select>
      </div>
      {loading ? <Spinner center /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Name','Email','Role','City','Joined','Status','Action'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-semibold text-brown">{u.name}</td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 text-gray-500">{u.city||'—'}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="px-4 py-3"><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.isActive ? 'Active' : 'Suspended'}</span></td>
                  <td className="px-4 py-3"><button onClick={() => toggle(u._id)} className={`text-xs font-semibold hover:underline ${u.isActive ? 'text-red-500' : 'text-green-600'}`}>{u.isActive ? 'Suspend' : 'Activate'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── ADMIN ORDERS ──────────────────────────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(r => setOrders(r.data.recentOrders||[])).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-brown mb-6">All Orders</h1>
      {loading ? <Spinner center /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>{['Customer','Cook','Amount','Slot','Status','Date'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-semibold text-brown">{o.customer?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{o.cook?.kitchenName}</td>
                  <td className="px-4 py-3 text-saffron font-bold">₹{o.totalAmount}</td>
                  <td className="px-4 py-3 capitalize text-gray-500">{o.deliverySlot}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-gray-400">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── ADMIN COMPLAINTS ──────────────────────────────────────────
export function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);
  const [summary, setSummary]       = useState('');
  const [aiLoading, setAiLoading]   = useState(false);

  useEffect(() => {
    adminAPI.getComplaints().then(r => setComplaints(r.data.complaints||[])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const summarize = async (c) => {
    setSelected(c); setSummary('');
    setAiLoading(true);
    try {
      const res = await aiAPI.summarize({ complaintText: c.description, subject: c.subject, complaintId: c._id });
      setSummary(res.data.summary);
    } catch { setSummary('Failed to generate summary. Please review manually.'); } finally { setAiLoading(false); }
  };

  const resolve = async (id) => {
    try {
      await adminAPI.resolveComplaint(id, summary);
      setComplaints(p => p.map(c => c._id === id ? {...c, status: 'resolved'} : c));
      setSelected(null);
      toast.success('Complaint resolved!');
    } catch { toast.error('Failed to resolve'); }
  };

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-brown mb-2">Complaints</h1>
      <p className="text-gray-500 mb-6">Use AI to quickly summarize and resolve customer complaints</p>
      {loading ? <Spinner center /> : complaints.length === 0
        ? <EmptyState icon="✅" title="No complaints!" subtitle="All customers are happy. Keep it up!" />
        : <div className="space-y-3">
            {complaints.map(c => (
              <div key={c._id} className="card p-5 flex flex-col sm:flex-row gap-4 sm:items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={c.status} />
                    <span className="font-serif font-bold text-brown">{c.subject}</span>
                  </div>
                  <div className="text-sm text-gray-500 mb-1">{c.user?.name} · {c.user?.email}</div>
                  <p className="text-sm text-gray-600 line-clamp-2">{c.description}</p>
                  {c.aiSummary && <div className="mt-2 bg-saffron-pale border border-saffron/20 rounded-lg p-3 text-xs text-gray-600 whitespace-pre-line">{c.aiSummary}</div>}
                </div>
                {c.status !== 'resolved' && (
                  <button onClick={() => summarize(c)} className="btn-primary text-sm py-2 px-4 flex-shrink-0 flex items-center gap-2">
                    ✨ AI Summary
                  </button>
                )}
              </div>
            ))}
          </div>
      }
      <Modal open={!!selected} onClose={() => setSelected(null)} title="AI Complaint Summary" size="md">
        {selected && <>
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <div className="font-semibold text-brown text-sm mb-2">{selected.subject}</div>
            <p className="text-gray-600 text-sm">{selected.description}</p>
          </div>
          {aiLoading ? <div className="flex items-center gap-2 text-saffron text-sm py-4"><div className="w-4 h-4 border-2 border-saffron border-t-transparent rounded-full animate-spin" /> Generating AI summary...</div>
            : summary && <div className="bg-saffron-pale border border-saffron/20 rounded-xl p-4 mb-4 text-sm whitespace-pre-line text-gray-700">{summary}</div>}
          <div className="flex gap-3 justify-end mt-4">
            <button onClick={() => setSelected(null)} className="btn-ghost text-sm py-2 px-4">Cancel</button>
            <button onClick={() => resolve(selected._id)} disabled={aiLoading} className="btn-primary text-sm py-2 px-5 disabled:opacity-50">Mark as Resolved</button>
          </div>
        </>}
      </Modal>
    </div>
  );
}
