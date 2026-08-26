import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cookAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { CookCard, MenuCard, SectionHeader, Spinner } from '../../components/common/index.jsx';
import AIChat from '../../components/common/AIChat.jsx';

const FILTERS = [
  { label: 'All', value: '' }, { label: '🌿 Veg Only', value: 'veg' }, { label: '🍗 Non-Veg', value: 'nonveg' },
  { label: '🍛 South Indian', value: 'South Indian' }, { label: '🫓 North Indian', value: 'North Indian' },
  { label: '🥘 Gujarati', value: 'Gujarati' }, { label: '🐟 Kerala', value: 'Kerala' },
];

const REVIEWS = [
  { name: 'Rahul Sharma', role: 'Engineering Student, Pune', rating: 5, text: "Priya Aunty's tiffin tastes exactly like home. The dal, sabzi, roti combo is unbelievably good for ₹75!", img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&q=80&fit=crop&crop=face' },
  { name: 'Sneha Patel', role: 'Software Developer, Bangalore', rating: 5, text: "I was eating restaurant food daily — expensive and unhealthy. HomeFeast monthly plan changed my life!", img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&q=80&fit=crop&crop=face' },
  { name: 'R.K. Narayanan', role: 'Retired Professor, Chennai', rating: 4, text: "My wife and I are seniors. The food arrives fresh on time and tastes like our daughter's cooking.", img: 'https://images.unsplash.com/photo-1566753323558-f4e0952af115?w=80&q=80&fit=crop&crop=face' },
];

const SAMPLE_MENU = [
  { _id: 'm1', name: 'Dal Makhani + 3 Rotis', cookName: "Anita Didi's Tiffin", image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&q=80', price: 90, isVeg: true },
  { _id: 'm2', name: 'Chicken Biryani', cookName: "Rekha Ji's Kitchen", image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=80', price: 130, isVeg: false },
  { _id: 'm3', name: 'Idli Sambar Set (6 pcs)', cookName: "Meena Amma's Kitchen", image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&q=80', price: 60, isVeg: true },
  { _id: 'm4', name: 'Paneer Butter Masala', cookName: "Priya's Kitchen", image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80', price: 100, isVeg: true },
  { _id: 'm5', name: 'Fish Curry + Rice', cookName: "Kavitha's Home Food", image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80', price: 100, isVeg: false },
  { _id: 'm6', name: 'Gujarati Full Thali', cookName: "Sunita Ben's Tiffin", image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80', price: 95, isVeg: true },
  { _id: 'm7', name: 'Rajma Chawal', cookName: "Rekha Ji's Kitchen", image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=80', price: 80, isVeg: true },
  { _id: 'm8', name: 'Kerala Full Meals', cookName: "Kavitha's Home Food", image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80', price: 120, isVeg: false },
];

export default function Home() {
  const [cooks, setCooks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    cookAPI.getAll({ limit: 6 }).then(r => setCooks(r.data.cooks || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => { e.preventDefault(); navigate(`/cooks?search=${search}`); };
  const filtered = cooks.filter(c => {
    if (!filter) return true;
    if (filter === 'veg') return c.isVegOnly;
    if (filter === 'nonveg') return !c.isVegOnly;
    return c.cuisine?.includes(filter);
  });

  return (
    <div>
      {/* HERO */}
      <section className="bg-cream min-h-screen flex items-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle,#E8560A 1px,transparent 1px)', backgroundSize: '36px 36px' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-16 items-center relative z-10 w-full">
          <div>
            <div className="inline-flex items-center gap-2 bg-saffron-pale border border-saffron/20 rounded-full px-4 py-1.5 text-saffron text-sm font-bold mb-6">★ India's Most Loved Homemade Food Platform</div>
            <h1 className="font-serif text-5xl md:text-7xl font-black text-brown leading-[1.05] mb-6">Taste of <span className="text-saffron">Home</span>,<br />Delivered Fresh</h1>
            <p className="text-gray-500 text-lg leading-relaxed mb-8 max-w-lg">Connect with 5,000+ verified home cooks. Enjoy fresh, healthy, affordable homemade meals with flexible daily, weekly & monthly subscriptions.</p>
            <div className="flex flex-wrap gap-3 mb-10">
              <Link to="/cooks" className="btn-primary text-base px-7 py-4 flex items-center gap-2">🍽 Explore Tiffins</Link>
              <Link to="/register?role=cook" className="btn-outline text-base px-7 py-4">Become a Cook</Link>
            </div>
            <div className="flex items-center gap-8">
              {[['5,000+','Home Cooks'],['50K+','Customers'],['4.8★','Avg Rating'],['20+','Cities']].map(([n,l]) => (
                <div key={l} className="text-center"><div className="font-serif text-2xl font-bold text-brown">{n}</div><div className="text-xs text-gray-400 mt-0.5">{l}</div></div>
              ))}
            </div>
          </div>
          <div className="hidden lg:block relative">
            <div className="rounded-3xl overflow-hidden shadow-modal">
              <img src="https://images.unsplash.com/photo-1512058564366-18510be2db19?w=700&q=85&fit=crop" alt="Homemade Food" className="w-full h-[500px] object-cover" />
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>
            <div className="absolute -top-5 -right-6 bg-white rounded-2xl shadow-card-hover p-4 flex items-center gap-3">
              <img src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=80&q=80" alt="food" className="w-12 h-12 rounded-xl object-cover" />
              <div><div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Today's Special</div><div className="font-bold text-brown text-sm">Dal Makhani + Roti</div><div className="text-saffron font-bold text-sm">₹90/meal</div></div>
            </div>
            <div className="absolute -bottom-4 -left-6 bg-white rounded-2xl shadow-card-hover p-4">
              <div className="flex items-center gap-2 mb-1"><span className="text-amber-400 text-lg">★</span><span className="font-bold text-brown">4.9</span></div>
              <div className="text-xs text-gray-400">50,000+ happy customers</div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH */}
      <section className="bg-white -mt-1 py-0">
        <div className="max-w-3xl mx-auto px-4 -translate-y-8">
          <form onSubmit={handleSearch} className="bg-white rounded-3xl shadow-modal p-2 flex gap-2 border border-gray-100">
            <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-2xl px-4">
              <span className="text-gray-400">🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search 'South Indian', 'Veg tiffin', 'Weekly plan'..." className="bg-transparent flex-1 py-3.5 text-sm outline-none placeholder-gray-400" />
            </div>
            <button type="submit" className="btn-primary px-7 py-3 rounded-2xl">Search</button>
          </form>
          <div className="flex gap-2 mt-3 flex-wrap">
            {FILTERS.map(f => (
              <button key={f.value} onClick={() => setFilter(f.value === filter ? '' : f.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${filter === f.value ? 'bg-saffron-pale border-saffron text-saffron' : 'bg-white border-gray-200 text-gray-500 hover:border-saffron hover:text-saffron'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader chip="Simple Process" title="How HomeFeast Works" subtitle="Get fresh homemade food in 4 easy steps. No calls, no WhatsApp." />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[{icon:'🔍',title:'Discover Cooks',desc:'Browse verified home cooks. Filter by cuisine, diet, price.',color:'bg-saffron-pale',n:1},{icon:'🍽',title:'Choose a Plan',desc:'Pick daily, weekly, or monthly tiffin plans.',color:'bg-hgreen-pale',n:2},{icon:'💳',title:'Subscribe & Pay',desc:'Secure payment via UPI, cards, or wallets.',color:'bg-gold-pale',n:3},{icon:'🚀',title:'Get Fresh Food',desc:'Cook prepares and delivers hot food to your doorstep daily.',color:'bg-blue-50',n:4}].map(s => (
              <div key={s.n} className="card p-7 text-center hover:-translate-y-1.5 transition-transform duration-300 cursor-default">
                <div className={`w-16 h-16 ${s.color} rounded-2xl flex items-center justify-center text-3xl mx-auto mb-5 relative`}>{s.icon}<span className="absolute -top-2 -right-2 w-6 h-6 bg-saffron text-white text-xs font-bold rounded-full flex items-center justify-center">{s.n}</span></div>
                <h3 className="font-serif font-bold text-brown text-lg mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP COOKS */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="section-chip">Verified Providers</div>
              <h2 className="font-serif text-4xl font-bold text-brown mt-2">Top Home Cooks Near You</h2>
            </div>
            <Link to="/cooks" className="btn-outline text-sm flex-shrink-0 self-start">View All Cooks →</Link>
          </div>
          {loading ? <Spinner center /> : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(filtered.length > 0 ? filtered : cooks).slice(0, 6).map(cook => <CookCard key={cook._id} cook={cook} />)}
            </div>
          )}
        </div>
      </section>

      {/* MEAL PLANS */}
      <section className="py-24 bg-brown" id="plans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader chip="Flexible Plans" title="Choose Your Meal Plan" subtitle="Save more with longer subscriptions. Pause or cancel anytime." />
          <div className="grid md:grid-cols-3 gap-6 mt-4">
            {[
              {name:'Daily Plan',price:'₹80',per:'/meal',save:'Pay per meal, no commitment',pop:false,features:['1 meal per order','Lunch or Dinner','Choose any cook','Cancel anytime'],nope:['No discount']},
              {name:'Weekly Plan',price:'₹490',per:'/week',save:'Save ₹70 — just ₹70/meal',pop:true,features:['7 meals per week','Lunch + Dinner options','Dedicated cook','Menu customization','Free delivery'],nope:[]},
              {name:'Monthly Plan',price:'₹1,799',per:'/month',save:'Save ₹701 — Best value!',pop:false,features:['30 meals per month','Breakfast+Lunch+Dinner','Priority cook matching','Diet customization','Pause up to 7 days'],nope:[]},
            ].map(p => (
              <div key={p.name} className={`rounded-2xl p-8 border relative transition-transform hover:-translate-y-1 ${p.pop ? 'bg-saffron/20 border-saffron' : 'bg-white/5 border-white/10'}`}>
                {p.pop && <span className="absolute top-4 right-4 bg-saffron text-white text-xs font-bold px-3 py-1 rounded-full">⭐ Most Popular</span>}
                <div className="font-serif text-2xl font-bold text-white mb-2">{p.name}</div>
                <div className="text-4xl font-bold text-white mb-1">{p.price}<span className="text-sm font-normal text-white/50 ml-1">{p.per}</span></div>
                <div className="text-orange-300 text-xs font-semibold mb-6">{p.save}</div>
                <ul className="space-y-2.5 mb-8">
                  {p.features.map(f => <li key={f} className="flex items-center gap-2 text-white/75 text-sm"><span className="text-saffron font-bold">✓</span>{f}</li>)}
                  {p.nope.map(f => <li key={f} className="flex items-center gap-2 text-white/30 text-sm"><span>✕</span>{f}</li>)}
                </ul>
                <Link to="/register" className={`block text-center py-3.5 rounded-xl font-semibold text-sm transition-all ${p.pop ? 'bg-saffron text-white hover:bg-saffron-hover' : 'border border-white/30 text-white hover:bg-white/10'}`}>{p.pop ? 'Subscribe Weekly' : 'Get Started'}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TODAY'S MENU */}
      <section className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader chip="Today's Menu" title="Fresh Homemade Dishes" subtitle="Cooked fresh every day with love. No preservatives, no shortcuts." />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {SAMPLE_MENU.map(item => <MenuCard key={item._id} item={item} onAdd={addItem} />)}
          </div>
        </div>
      </section>

      {/* AI */}
      <section className="py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-block bg-white/15 text-white/90 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">Powered by AI</div>
              <h2 className="font-serif text-4xl font-bold text-white mb-4">Your Personal Food AI Assistant</h2>
              <p className="text-white/60 text-lg leading-relaxed mb-8">Personalized recommendations, smart search, and nutritional insights — all powered by AI running securely on our servers.</p>
              <div className="space-y-4">
                {[{icon:'🤖',title:'AI Meal Recommendations',desc:'Describe your needs and AI finds perfect homemade matches.'},{icon:'🔍',title:'Smart Natural Search',desc:'Search in plain language — no complex filters needed.'},{icon:'✍️',title:'Menu Description Generator',desc:'Cooks auto-generate professional menu descriptions.'}].map(f => (
                  <div key={f.title} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/8">
                    <div className="w-10 h-10 rounded-xl bg-saffron/20 flex items-center justify-center flex-shrink-0 text-xl">{f.icon}</div>
                    <div><div className="text-white font-semibold text-sm mb-1">{f.title}</div><div className="text-white/40 text-xs">{f.desc}</div></div>
                  </div>
                ))}
              </div>
            </div>
            <AIChat />
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader chip="Customer Love" title="What Our Customers Say" subtitle="50,000+ happy customers across 20+ cities trust HomeFeast every day." />
          <div className="grid md:grid-cols-3 gap-6">
            {REVIEWS.map(r => (
              <div key={r.name} className="card-hover p-7">
                <div className="flex gap-0.5 mb-4">{Array.from({length:5}).map((_,i) => <span key={i} className={`text-sm ${i<r.rating?'text-amber-400':'text-gray-200'}`}>★</span>)}</div>
                <p className="text-gray-600 text-sm leading-relaxed italic mb-5">"{r.text}"</p>
                <div className="flex items-center gap-3"><img src={r.img} alt={r.name} className="w-11 h-11 rounded-full object-cover" /><div><div className="font-bold text-brown text-sm">{r.name}</div><div className="text-gray-400 text-xs">{r.role}</div></div></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COOK CTA */}
      <section className="py-20 bg-saffron relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{background:'radial-gradient(ellipse 40% 60% at 85% 40%,rgba(255,255,255,0.12),transparent)'}} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
            <div>
              <div className="inline-block bg-white/20 text-white text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">For Home Cooks</div>
              <h2 className="font-serif text-4xl font-bold text-white mb-3">Turn Your Kitchen Into a Business</h2>
              <p className="text-white/80 text-lg max-w-lg mb-6">Join 5,000+ home cooks earning ₹15,000–₹60,000/month. No investment needed — just your passion for cooking.</p>
              <div className="flex flex-wrap gap-2">{['Earn ₹15K–₹60K/month','Work your own hours','Build loyal subscribers','Free FSSAI support'].map(p => <span key={p} className="bg-white/20 text-white text-xs font-semibold px-4 py-2 rounded-full">✓ {p}</span>)}</div>
            </div>
            <Link to="/register?role=cook" className="flex-shrink-0 bg-white text-saffron font-bold px-10 py-5 rounded-2xl text-lg hover:-translate-y-1 hover:shadow-xl transition-all">Register as Cook →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
