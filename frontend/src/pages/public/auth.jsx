import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ── LOGIN ─────────────────────────────────────────────────────
export function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });

  const handle = async (e) => {
    e.preventDefault();
    const user = await login(form.email, form.password);
    if (user) {
      if (user.role === 'admin')    navigate('/admin/dashboard');
      else if (user.role === 'cook') navigate('/cook/dashboard');
      else navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-saffron to-amber-500 rounded-xl flex items-center justify-center text-xl">🍱</div>
            <span className="font-serif text-2xl font-bold text-brown">Home<em className="text-saffron not-italic">Feast</em></span>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-brown">Welcome Back!</h1>
          <p className="text-gray-500 mt-2">Sign in to your HomeFeast account</p>
        </div>
        <div className="card p-8">
          {/* Demo credentials */}
          <div className="bg-saffron-pale border border-saffron/20 rounded-xl p-4 mb-6 text-sm">
            <div className="font-semibold text-brown mb-2">🧪 Demo Credentials</div>
            {[['Customer','rahul@test.com'],['Cook','priya@homefeast.in'],['Admin','admin@homefeast.in']].map(([r,e]) => (
              <div key={r} className="flex justify-between text-xs text-gray-600 py-0.5">
                <span className="font-medium text-brown">{r}:</span>
                <button className="text-saffron hover:underline" onClick={() => setForm({ email: e, password: 'password123' })}>{e}</button>
              </div>
            ))}
            <div className="text-xs text-gray-400 mt-1">Password: password123</div>
          </div>
          <form onSubmit={handle} className="space-y-4">
            <div><label className="label">Email Address</label><input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} required /></div>
            <div><label className="label">Password</label><input type="password" className="input" placeholder="Your password" value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} required /></div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base mt-2 disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign In to HomeFeast'}
            </button>
          </form>
          <div className="my-5 flex items-center gap-3"><div className="flex-1 h-px bg-gray-100" /><span className="text-xs text-gray-300">or</span><div className="flex-1 h-px bg-gray-100" /></div>
          <p className="text-center text-sm text-gray-500">No account? <Link to="/register" className="text-saffron font-semibold hover:underline">Create one free</Link></p>
        </div>
      </div>
    </div>
  );
}

// ── REGISTER ──────────────────────────────────────────────────
export function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const defaultRole = params.get('role') || 'customer';
  const [role, setRole] = useState(defaultRole);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', city: '' });

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handle = async (e) => {
    e.preventDefault();
    const user = await register({ ...form, role });
    if (user) {
      if (user.role === 'cook') navigate('/cook/dashboard');
      else navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-saffron to-amber-500 rounded-xl flex items-center justify-center text-xl">🍱</div>
            <span className="font-serif text-2xl font-bold text-brown">Home<em className="text-saffron not-italic">Feast</em></span>
          </Link>
          <h1 className="font-serif text-3xl font-bold text-brown">Create Account</h1>
          <p className="text-gray-500 mt-2">Join 50,000+ happy customers</p>
        </div>
        <div className="card p-8">
          {/* Role tabs */}
          <div className="flex bg-gray-50 rounded-xl p-1 mb-6">
            {[['customer','🍱 Customer'],['cook','👨‍🍳 Join as Cook']].map(([r,l]) => (
              <button key={r} onClick={() => setRole(r)} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${role === r ? 'bg-white text-saffron shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{l}</button>
            ))}
          </div>
          <form onSubmit={handle} className="space-y-4">
            <div><label className="label">Full Name</label><input className="input" placeholder="Rahul Sharma" value={form.name} onChange={set('name')} required /></div>
            <div><label className="label">Email Address</label><input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Mobile</label><input type="tel" className="input" placeholder="+91 98765..." value={form.phone} onChange={set('phone')} /></div>
              <div><label className="label">City</label><input className="input" placeholder="Bangalore" value={form.city} onChange={set('city')} /></div>
            </div>
            <div><label className="label">Password</label><input type="password" className="input" placeholder="Create a strong password" value={form.password} onChange={set('password')} required minLength={6} /></div>
            {role === 'cook' && <div className="bg-saffron-pale border border-saffron/20 rounded-xl p-3 text-sm text-saffron"><span className="font-bold">📋 Note:</span> Cook registration requires admin approval (24–48 hrs).</div>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base mt-2 disabled:opacity-60">
              {loading ? 'Creating account...' : role === 'cook' ? 'Apply as HomeCook' : 'Create Free Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-5">Have an account? <Link to="/login" className="text-saffron font-semibold hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
