import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI, subAPI, aiAPI, authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, Spinner, EmptyState, KPICard, Modal } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

// ── DASHBOARD ─────────────────────────────────────────────────
export function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([orderAPI.getMy(), subAPI.getMy()])
      .then(([o, s]) => { setOrders(o.data.orders || []); setSubs(s.data.subscriptions || []); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const activeSubs = subs.filter(s => s.status === 'active').length;
  const totalSpent = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-brown">Good morning, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's your food summary</p>
      </div>
      {loading ? <Spinner center /> : <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <KPICard label="Total Orders" value={orders.length} icon="📦" color="saffron" />
          <KPICard label="Active Subscriptions" value={activeSubs} icon="🗓" color="green" />
          <KPICard label="Total Spent" value={`₹${totalSpent.toLocaleString()}`} icon="💰" color="gold" />
          <KPICard label="Cooks Tried" value={new Set(orders.map(o => o.cook?._id)).size} icon="👨‍🍳" color="blue" />
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-brown text-lg">Recent Orders</h3>
              <Link to="/my-orders" className="text-saffron text-sm font-semibold hover:underline">View All</Link>
            </div>
            {orders.length === 0 ? <EmptyState icon="🍽" title="No orders yet" subtitle="Browse cooks and place your first order!" action={<Link to="/cooks" className="btn-primary text-sm py-2 px-4">Browse Cooks</Link>} /> :
              orders.slice(0, 4).map(o => (
                <div key={o._id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="font-semibold text-brown text-sm">{o.cook?.kitchenName}</div>
                    <div className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString('en-IN', {day:'numeric',month:'short'})}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-saffron text-sm">₹{o.totalAmount}</span>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))
            }
          </div>
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif font-bold text-brown text-lg">Active Subscriptions</h3>
              <Link to="/my-subscriptions" className="text-saffron text-sm font-semibold hover:underline">View All</Link>
            </div>
            {subs.filter(s => s.status === 'active').length === 0 ? <EmptyState icon="🗓" title="No active subscriptions" subtitle="Subscribe to a tiffin plan for daily fresh meals!" action={<Link to="/cooks" className="btn-primary text-sm py-2 px-4">Find Cooks</Link>} /> :
              subs.filter(s => s.status === 'active').map(s => (
                <div key={s._id} className="p-3 bg-saffron-pale rounded-xl mb-2 flex justify-between items-center">
                  <div>
                    <div className="font-semibold text-brown text-sm">{s.cook?.kitchenName}</div>
                    <div className="text-xs text-gray-500">{s.plan?.name} · Ends {new Date(s.endDate).toLocaleDateString('en-IN')}</div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
              ))
            }
          </div>
        </div>
      </>}
    </div>
  );
}

// ── MY ORDERS ─────────────────────────────────────────────────
export function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMy().then(r => setOrders(r.data.orders || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const cancel = async (id) => {
    try {
      await orderAPI.cancel(id, 'Cancelled by customer');
      setOrders(p => p.map(o => o._id === id ? { ...o, status: 'cancelled' } : o));
      toast.success('Order cancelled');
    } catch { toast.error('Could not cancel order'); }
  };

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-brown mb-6">My Orders</h1>
      {loading ? <Spinner center /> : orders.length === 0
        ? <EmptyState icon="📦" title="No orders yet" subtitle="Place your first order to see it here." action={<Link to="/cooks" className="btn-primary text-sm py-2.5 px-5">Browse Cooks</Link>} />
        : <div className="space-y-4">
            {orders.map(o => (
              <div key={o._id} className="card p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-serif font-bold text-brown">{o.cook?.kitchenName || 'Cook'}</div>
                    <div className="text-xs text-gray-400 mt-0.5">📍 {o.cook?.area} · {new Date(o.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {o.items?.map((item, i) => <span key={i} className="bg-gray-50 text-gray-600 text-xs px-2.5 py-1 rounded-full">{item.name} ×{item.quantity}</span>)}
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="font-bold text-brown">₹{o.totalAmount}</span>
                  {!['delivered','cancelled'].includes(o.status) && (
                    <button onClick={() => cancel(o._id)} className="text-red-500 text-xs font-semibold hover:underline">Cancel Order</button>
                  )}
                </div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}

// ── MY SUBSCRIPTIONS ──────────────────────────────────────────
export function MySubscriptions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    subAPI.getMy().then(r => setSubs(r.data.subscriptions || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const cancelSub = async (id) => {
    try {
      await subAPI.cancel(id);
      setSubs(p => p.map(s => s._id === id ? { ...s, status: 'cancelled' } : s));
      toast.success('Subscription cancelled');
    } catch { toast.error('Could not cancel'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-serif text-3xl font-bold text-brown">My Subscriptions</h1>
        <Link to="/cooks" className="btn-primary text-sm py-2 px-4">+ New Subscription</Link>
      </div>
      {loading ? <Spinner center /> : subs.length === 0
        ? <EmptyState icon="🗓" title="No subscriptions" subtitle="Subscribe to a tiffin plan for daily fresh meals!" action={<Link to="/cooks" className="btn-primary text-sm py-2.5 px-5">Find Cooks</Link>} />
        : <div className="grid md:grid-cols-2 gap-4">
            {subs.map(s => (
              <div key={s._id} className="card p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-serif font-bold text-brown">{s.cook?.kitchenName}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{s.plan?.name}</div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
                <div className="flex gap-4 text-sm text-gray-500 mb-4">
                  <span>📅 {new Date(s.startDate).toLocaleDateString('en-IN')} → {new Date(s.endDate).toLocaleDateString('en-IN')}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="font-bold text-saffron">₹{s.totalPaid}</span>
                  {s.status === 'active' && <button onClick={() => cancelSub(s._id)} className="text-red-500 text-xs font-semibold hover:underline">Cancel</button>}
                </div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}

// ── AI ASSISTANT ──────────────────────────────────────────────

export function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Namaste! 👋 I\'m your HomeFeast AI. Ask me about meals, nutrition, or subscriptions!' }
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setMessages(p => [...p, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const res = await aiAPI.recommend({ message: msg });
      setMessages(p => [...p, { role: 'bot', text: res.data.recommendation }]);
    } catch {
      setMessages(p => [...p, { role: 'bot', text: 'Sorry, I had trouble connecting. Please try again!' }]);
    } finally { setLoading(false); }
  };

  const SUGGESTIONS = ['Show me veg meals under ₹100', 'Find South Indian breakfast', 'Suggest a weekly plan', 'High protein meals near me'];

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-brown mb-2">AI Food Assistant</h1>
      <p className="text-gray-500 mb-6">Powered by AI — asks me anything about meals, nutrition, or cooks!</p>
      <div className="card overflow-hidden" style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-saffron-pale">
          <div className="w-10 h-10 bg-saffron rounded-xl flex items-center justify-center text-xl">🤖</div>
          <div><div className="font-bold text-brown text-sm">HomeFeast AI</div><div className="text-xs text-gray-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span>Online</div></div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${m.role === 'user' ? 'bg-saffron text-white rounded-br-sm' : 'bg-gray-50 text-gray-700 rounded-bl-sm'}`}>{m.text}</div>
            </div>
          ))}
          {loading && <div className="flex justify-start"><div className="bg-gray-50 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1">{[0,1,2].map(i => <span key={i} className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div></div>}
          <div ref={bottomRef} />
        </div>
        <div className="p-4 border-t border-gray-100">
          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTIONS.map(s => <button key={s} onClick={() => { setInput(s); }} className="text-xs bg-saffron-pale text-saffron border border-saffron/20 px-3 py-1.5 rounded-full hover:bg-saffron hover:text-white transition-all">{s}</button>)}
          </div>
          <div className="flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Ask about meals, nutrition, plans..." className="input flex-1" />
            <button onClick={send} disabled={loading} className="btn-primary px-4 py-2.5 disabled:opacity-50">Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── PROFILE ───────────────────────────────────────────────────
export function CustomerProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm]   = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '', address: user?.address || '' });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); } finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-brown mb-6">My Profile</h1>
      <div className="card p-7">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 bg-saffron rounded-2xl flex items-center justify-center text-white text-2xl font-bold font-serif">{user?.name?.[0]}</div>
          <div><div className="font-serif font-bold text-brown text-xl">{user?.name}</div><div className="text-gray-400 text-sm">{user?.email}</div><div className="text-xs mt-1 bg-saffron-pale text-saffron font-semibold px-2.5 py-1 rounded-full inline-block capitalize">{user?.role}</div></div>
        </div>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Full Name</label><input className="input" value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} /></div>
            <div><label className="label">Phone Number</label><input className="input" value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">City</label><input className="input" value={form.city} onChange={e => setForm(p => ({...p, city: e.target.value}))} /></div>
            <div><label className="label">Address</label><input className="input" value={form.address} onChange={e => setForm(p => ({...p, address: e.target.value}))} /></div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary py-3 px-8 disabled:opacity-60">{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}
