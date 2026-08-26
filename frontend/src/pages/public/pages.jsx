import { useState, useEffect } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import { cookAPI, subAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { CookCard, MenuCard, Spinner, EmptyState, SectionHeader, StatusBadge, Modal } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

// ─────────────────────────────────────────────────────────────
// BROWSE COOKS
// ─────────────────────────────────────────────────────────────
const CUISINES = ['South Indian', 'North Indian', 'Punjabi', 'Gujarati', 'Tamil', 'Kerala', 'Bengali', 'Marathi'];

export function BrowseCooks() {
  const [cooks, setCooks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [params]                = useSearchParams();
  const [filters, setFilters]   = useState({
    search: params.get('search') || '',
    isVeg: '',
    cuisine: '',
    city: '',
  });

  const fetchCooks = () => {
    setLoading(true);
    const q = { limit: 12, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
    cookAPI.getAll(q)
      .then(r => { setCooks(r.data.cooks || []); setTotal(r.data.total || 0); })
      .catch(() => setCooks([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCooks(); }, [filters]);

  const setF = (k) => (e) => setFilters(p => ({ ...p, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header + Filters */}
      <div className="bg-cream pt-16 pb-10 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="section-chip">Find Your Cook</div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-brown mt-3 mb-3">Browse Home Cooks</h1>
            <p className="text-gray-500 text-lg">{total} verified cooks ready to serve you fresh homemade food</p>
          </div>
          {/* Filter bar */}
          <div className="flex flex-wrap gap-3 justify-center">
            <input
              value={filters.search}
              onChange={setF('search')}
              placeholder="Search by name, city or cuisine..."
              className="input max-w-xs text-sm"
            />
            <input
              value={filters.city}
              onChange={setF('city')}
              placeholder="City..."
              className="input max-w-[140px] text-sm"
            />
            <select value={filters.isVeg} onChange={setF('isVeg')} className="input max-w-[140px] text-sm">
              <option value="">All Diets</option>
              <option value="true">Veg Only</option>
              <option value="false">Non-Veg</option>
            </select>
            <select value={filters.cuisine} onChange={setF('cuisine')} className="input max-w-[170px] text-sm">
              <option value="">All Cuisines</option>
              {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <button
              onClick={() => setFilters({ search: '', isVeg: '', cuisine: '', city: '' })}
              className="btn-ghost text-sm"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <Spinner center />
        ) : cooks.length === 0 ? (
          <EmptyState
            icon="👨‍🍳"
            title="No cooks found"
            subtitle="Try adjusting your filters or search term."
            action={
              <button
                onClick={() => setFilters({ search: '', isVeg: '', cuisine: '', city: '' })}
                className="btn-primary py-2 px-5 text-sm"
              >
                Clear Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {cooks.map(c => <CookCard key={c._id} cook={c} />)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COOK DETAIL
// ─────────────────────────────────────────────────────────────
export function CookDetail() {
  const { id }                    = useParams();
  const [data, setData]           = useState(null);
  const [loading, setLoading]     = useState(true);
  const [plans, setPlans]         = useState([]);
  const [subModal, setSubModal]   = useState(false);
  const { addItem }               = useCart();

  useEffect(() => {
    Promise.all([cookAPI.getById(id), subAPI.getPlans(id)])
      .then(([r, p]) => { setData(r.data); setPlans(p.data.plans || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner center />;
  if (!data)   return <div className="text-center py-20 text-gray-400 text-lg">Cook not found.</div>;

  const { cook, menuItems = [], reviews = [] } = data;

  return (
    <div className="min-h-screen">
      {/* Hero image */}
      <div className="relative h-72 md:h-96">
        <img
          src={cook.coverImage || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200&q=85'}
          alt={cook.kitchenName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <div className="flex gap-2 mb-2 flex-wrap">
                <span className={cook.isVegOnly ? 'badge-veg' : 'badge-nonveg'}>
                  {cook.isVegOnly ? '🌿 Veg Only' : '🍗 Non-Veg'}
                </span>
                {cook.status === 'approved' && (
                  <span className="bg-white/90 backdrop-blur text-brown text-xs font-bold px-2.5 py-1 rounded-full">
                    ✓ FSSAI Verified
                  </span>
                )}
              </div>
              <h1 className="font-serif text-3xl md:text-4xl font-black text-white">{cook.kitchenName}</h1>
              <p className="text-white/70 text-sm mt-1.5">
                📍 {cook.area}, {cook.city} &nbsp;·&nbsp;
                {cook.cuisine?.join(', ')} &nbsp;·&nbsp;
                ⭐ {cook.rating?.toFixed(1)} ({cook.totalReviews} reviews)
              </p>
            </div>
            <button
              onClick={() => setSubModal(true)}
              className="btn-primary px-6 py-3 text-base flex-shrink-0"
            >
              Subscribe Now
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main column */}
          <div className="lg:col-span-2 space-y-10">
            {/* About */}
            {cook.bio && (
              <div className="card p-6">
                <h3 className="font-serif text-xl font-bold text-brown mb-3">About {cook.kitchenName}</h3>
                <p className="text-gray-600 leading-relaxed">{cook.bio}</p>
              </div>
            )}

            {/* Menu */}
            <div>
              <h3 className="font-serif text-2xl font-bold text-brown mb-5">Today's Menu</h3>
              {menuItems.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {menuItems.map(item => (
                    <MenuCard
                      key={item._id}
                      item={{ ...item, cookName: cook.kitchenName }}
                      onAdd={() => {
                        addItem({ ...item, cookId: cook._id, cookName: cook.kitchenName });
                        toast.success(`${item.name} added to cart!`);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">No menu items listed yet.</p>
              )}
            </div>

            {/* Reviews */}
            {reviews.length > 0 && (
              <div>
                <h3 className="font-serif text-2xl font-bold text-brown mb-5">Customer Reviews</h3>
                <div className="space-y-4">
                  {reviews.map(r => (
                    <div key={r._id} className="card p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-saffron-pale text-saffron text-sm font-bold flex items-center justify-center flex-shrink-0">
                          {r.customer?.name?.[0] || '?'}
                        </div>
                        <div>
                          <div className="font-semibold text-brown text-sm">{r.customer?.name}</div>
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i} className={`text-xs ${i < r.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                            ))}
                          </div>
                        </div>
                        <span className="ml-auto text-xs text-gray-400">
                          {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Timings */}
            <div className="card p-5">
              <h4 className="font-bold text-brown mb-4">Delivery Timings</h4>
              {Object.entries(cook.deliveryTimings || {})
                .filter(([, v]) => v?.available)
                .map(([slot, t]) => (
                  <div key={slot} className="flex justify-between items-center py-2.5 border-b border-gray-100 last:border-0">
                    <span className="text-sm font-semibold text-gray-700 capitalize">{slot}</span>
                    <span className="text-sm text-gray-500">{t.from} – {t.to}</span>
                  </div>
                ))}
              {!Object.values(cook.deliveryTimings || {}).some(t => t?.available) && (
                <p className="text-sm text-gray-400">Timings not set yet.</p>
              )}
            </div>

            {/* Cook Info */}
            <div className="card p-5">
              <h4 className="font-bold text-brown mb-4">Cook Info</h4>
              {[
                ['Experience', `${cook.experience} years`],
                ['Total Orders', cook.totalOrders?.toLocaleString() || '0'],
                ['Service Area', `${cook.serviceRadius || 5} km radius`],
                ['Cuisine', cook.cuisine?.join(', ') || '—'],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between text-sm py-2 border-b border-gray-100 last:border-0">
                  <span className="text-gray-500">{l}</span>
                  <span className="font-semibold text-brown text-right max-w-[60%]">{v}</span>
                </div>
              ))}
            </div>

            {/* Subscription Plans */}
            {plans.length > 0 && (
              <div className="card p-5">
                <h4 className="font-bold text-brown mb-4">Subscription Plans</h4>
                <div className="space-y-3">
                  {plans.map(p => (
                    <div key={p._id} className="p-3 bg-saffron-pale rounded-xl border border-saffron/20">
                      <div className="font-semibold text-brown text-sm">{p.name}</div>
                      <div className="flex justify-between items-center mt-1.5">
                        <span className="text-saffron font-bold">₹{p.price}</span>
                        <span className="text-xs text-gray-500 capitalize bg-white px-2 py-0.5 rounded-full">{p.planType}</span>
                      </div>
                      {p.description && <p className="text-xs text-gray-400 mt-1.5">{p.description}</p>}
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSubModal(true)}
                  className="btn-primary w-full mt-4 py-2.5 text-sm"
                >
                  Subscribe Now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subscribe Modal */}
      <Modal open={subModal} onClose={() => setSubModal(false)} title={`Subscribe to ${cook.kitchenName}`} size="sm">
        <p className="text-gray-500 text-sm mb-5">
          Please sign in or create a free account to subscribe to {cook.kitchenName} and start enjoying fresh homemade meals!
        </p>
        <div className="flex gap-3">
          <Link to="/login"    className="flex-1 btn-ghost text-center py-2.5 text-sm">Sign In</Link>
          <Link to="/register" className="flex-1 btn-primary text-center py-2.5 text-sm">Create Account</Link>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MEAL PLANS
// ─────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: 'Daily Plan', price: '₹80', per: '/meal',
    desc: 'Perfect for one-time orders. No commitment needed.',
    features: ['1 meal per order', 'Any cook', 'Lunch or Dinner', 'Pay as you go'],
    nope: ['No discount'],
    pop: false,
  },
  {
    name: 'Weekly Plan', price: '₹490', per: '/week',
    desc: 'Best for office professionals wanting fresh lunch daily.',
    features: ['7 meals per week', 'Dedicated cook', 'Lunch + Dinner', 'Menu customization', 'Free delivery'],
    nope: [],
    pop: true,
  },
  {
    name: 'Monthly Plan', price: '₹1,799', per: '/month',
    desc: 'Maximum value for long-term healthy eating.',
    features: ['30 meals/month', 'Breakfast+Lunch+Dinner', 'Priority matching', 'Diet customization', 'Pause 7 days/month', 'Auto-renewal'],
    nope: [],
    pop: false,
  },
];

export function MealPlans() {
  return (
    <div className="min-h-screen bg-cream pt-16 pb-24">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-4 text-center py-16">
        <div className="section-chip">Choose Your Plan</div>
        <h1 className="font-serif text-5xl font-black text-brown mt-3 mb-4">Flexible Meal Plans</h1>
        <p className="text-gray-500 text-xl leading-relaxed">
          Save more with longer subscriptions. Pause or cancel anytime — no questions asked.
        </p>
      </div>

      {/* Plans grid */}
      <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-3 gap-6">
        {PLANS.map(p => (
          <div
            key={p.name}
            className={`rounded-3xl p-8 border-2 text-center relative transition-all hover:-translate-y-1 ${
              p.pop
                ? 'bg-saffron text-white border-saffron shadow-xl shadow-saffron/20'
                : 'bg-white border-gray-200 text-brown'
            }`}
          >
            {p.pop && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-amber-400 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow">
                ⭐ Most Popular
              </span>
            )}

            <h3 className={`font-serif text-2xl font-bold mb-2 ${p.pop ? 'text-white' : 'text-brown'}`}>{p.name}</h3>
            <div className={`text-5xl font-black mb-1 font-serif ${p.pop ? 'text-white' : 'text-saffron'}`}>
              {p.price}
              <span className={`text-base font-sans font-normal ml-1.5 ${p.pop ? 'text-white/60' : 'text-gray-400'}`}>{p.per}</span>
            </div>
            <p className={`text-sm mb-7 ${p.pop ? 'text-white/70' : 'text-gray-500'}`}>{p.desc}</p>

            <ul className="space-y-2.5 mb-8 text-left">
              {p.features.map(f => (
                <li key={f} className={`flex items-center gap-2.5 text-sm ${p.pop ? 'text-white/85' : 'text-gray-600'}`}>
                  <span className={`font-bold flex-shrink-0 ${p.pop ? 'text-white' : 'text-saffron'}`}>✓</span>
                  {f}
                </li>
              ))}
              {p.nope.map(f => (
                <li key={f} className={`flex items-center gap-2.5 text-sm ${p.pop ? 'text-white/30' : 'text-gray-300'}`}>
                  <span className="flex-shrink-0">✕</span>{f}
                </li>
              ))}
            </ul>

            <Link
              to="/register"
              className={`block py-3.5 rounded-xl font-semibold text-sm transition-all ${
                p.pop
                  ? 'bg-white text-saffron hover:bg-gray-50'
                  : 'bg-saffron text-white hover:bg-saffron-hover'
              }`}
            >
              Get Started
            </Link>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto px-4 mt-20">
        <h2 className="font-serif text-3xl font-bold text-brown text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: 'Can I pause my subscription?', a: 'Yes! You can pause your subscription for up to 7 days per month on the Monthly Plan. Paused days are automatically added to your subscription end date.' },
            { q: 'How do I cancel?', a: 'You can cancel anytime from your dashboard with one click. No cancellation fees. Refunds are prorated for unused days.' },
            { q: 'Can I switch cooks?', a: 'On Daily plans you can order from any cook anytime. On Weekly and Monthly plans you are matched with a dedicated cook, but can request a change via support.' },
            { q: 'Is the food really fresh daily?', a: 'Yes! All our cooks prepare food fresh every day. No reheated or stored food — every meal is cooked the morning of delivery.' },
          ].map(({ q, a }) => (
            <div key={q} className="card p-5">
              <h4 className="font-bold text-brown mb-2">{q}</h4>
              <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ABOUT
// ─────────────────────────────────────────────────────────────
export function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-cream py-24 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <div className="section-chip">Our Story</div>
          <h1 className="font-serif text-5xl md:text-6xl font-black text-brown mt-3 mb-6 leading-tight">
            Built for the Love of<br />Homemade Food
          </h1>
          <p className="text-gray-500 text-xl leading-relaxed">
            HomeFeast was founded in 2023 with a simple mission: make fresh, healthy, homemade food accessible to everyone — and create dignified income for talented home cooks across India.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              ['5,000+', 'Verified Home Cooks', 'bg-saffron-pale', 'text-saffron'],
              ['50,000+', 'Happy Customers', 'bg-hgreen-pale', 'text-hgreen'],
              ['20+', 'Cities Served', 'bg-gold-pale', 'text-gold'],
            ].map(([n, l, bg, tc]) => (
              <div key={l} className={`${bg} rounded-3xl p-10 text-center`}>
                <div className={`font-serif text-6xl font-black ${tc} mb-2`}>{n}</div>
                <div className="font-semibold text-brown text-lg">{l}</div>
              </div>
            ))}
          </div>

          {/* Mission */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <div>
              <div className="section-chip text-left">The Problem</div>
              <h2 className="font-serif text-3xl font-bold text-brown mt-3 mb-4">Millions Struggle to Find Healthy, Affordable Food</h2>
              <p className="text-gray-500 leading-relaxed mb-4">
                Students, working professionals, and elderly people living away from home often have no access to healthy, affordable homemade meals. Restaurant food is expensive, unhealthy, and repetitive.
              </p>
              <p className="text-gray-500 leading-relaxed">
                Meanwhile, thousands of talented home cooks — mostly women — have no platform to build a sustainable income from their kitchen skills.
              </p>
            </div>
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700&q=85&fit=crop"
              alt="Homemade Food"
              className="rounded-3xl w-full h-80 object-cover shadow-card-hover"
            />
          </div>

          {/* CTA */}
          <div className="bg-brown rounded-3xl p-14 text-center">
            <h2 className="font-serif text-4xl font-bold text-white mb-4">Ready to Join HomeFeast?</h2>
            <p className="text-white/60 text-lg mb-8">Whether you're hungry for homemade food or ready to cook for others.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link to="/cooks" className="btn-primary px-8 py-3.5 text-base">Find Tiffin Near Me</Link>
              <Link
                to="/register?role=cook"
                className="px-8 py-3.5 border-2 border-white/30 text-white rounded-xl font-semibold text-base hover:bg-white/10 transition-all"
              >
                Register as Cook
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
