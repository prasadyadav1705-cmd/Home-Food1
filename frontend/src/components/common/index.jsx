import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import toast from 'react-hot-toast';

// ── CookCard ─────────────────────────────────────────────────
export function CookCard({ cook }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);

  const toggleFav = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to save favourites'); return; }
    try {
      const res = await userAPI.toggleFav(cook._id);
      setLiked(res.data.action === 'added');
      toast.success(res.data.message);
    } catch { toast.error('Failed to update favourites'); }
  };

  return (
    <Link to={`/cooks/${cook._id}`} className="card-hover group block">
      <div className="relative h-52 overflow-hidden rounded-t-2xl">
        <img
          src={cook.coverImage || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80'}
          alt={cook.kitchenName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={cook.isVegOnly ? 'badge-veg' : 'badge-nonveg'}>
            {cook.isVegOnly ? '🌿 Veg' : '🍗 Non-Veg'}
          </span>
          {cook.status === 'approved' && (
            <span className="bg-white/90 backdrop-blur text-brown text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <span className="text-saffron">✓</span> Verified
            </span>
          )}
        </div>
        <button onClick={toggleFav} className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center transition-all hover:scale-110 ${liked ? 'text-red-500' : 'text-gray-400'}`}>
          {liked ? '♥' : '♡'}
        </button>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-serif font-bold text-brown text-lg leading-tight">{cook.kitchenName}</h3>
          <div className="flex items-center gap-1 text-sm font-semibold text-gray-700 flex-shrink-0 ml-2">
            <span className="text-amber-400">★</span>
            {cook.rating?.toFixed(1)}
            <span className="font-normal text-gray-400 text-xs">({cook.totalReviews})</span>
          </div>
        </div>
        <p className="text-gray-500 text-xs mb-3 flex items-center gap-1">📍 {cook.area}, {cook.city}</p>
        <div className="flex gap-1.5 flex-wrap mb-4">
          {cook.cuisine?.slice(0, 3).map(c => (
            <span key={c} className="bg-gray-50 text-gray-500 text-xs px-2.5 py-1 rounded-full">{c}</span>
          ))}
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
          <div><span className="text-saffron font-bold text-lg">₹60</span><span className="text-gray-400 text-xs">/meal</span></div>
          <span className="btn-primary text-xs py-1.5 px-3">Subscribe</span>
        </div>
      </div>
    </Link>
  );
}

// ── MenuCard ─────────────────────────────────────────────────
export function MenuCard({ item, onAdd }) {
  return (
    <div className="card-hover group">
      <div className="relative h-44 overflow-hidden rounded-t-2xl">
        <img
          src={item.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400'}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-400"
          loading="lazy"
        />
        <div className={`absolute top-3 left-3 w-5 h-5 rounded bg-white border-2 flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
          <div className={`w-2.5 h-2.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-serif font-bold text-brown text-base mb-0.5 line-clamp-1">{item.name}</h4>
        <p className="text-xs text-gray-400 mb-1">by {item.cook?.kitchenName || item.cookName}</p>
        {item.description && <p className="text-xs text-gray-500 line-clamp-2 mb-3">{item.description}</p>}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-saffron font-bold text-lg">₹{item.price}</span>
          <button onClick={() => onAdd && onAdd(item)} className="w-8 h-8 bg-saffron rounded-xl flex items-center justify-center text-white hover:bg-saffron-hover transition-all hover:scale-110 active:scale-95 text-lg font-light">+</button>
        </div>
      </div>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner({ size = 'md', center = false }) {
  const sizes = { sm: 'w-5 h-5 border-2', md: 'w-9 h-9 border-[3px]', lg: 'w-14 h-14 border-4' };
  const el = <div className={`${sizes[size]} border-saffron border-t-transparent rounded-full animate-spin`} />;
  if (center) return <div className="flex justify-center items-center py-16">{el}</div>;
  return el;
}

// ── StatusBadge ───────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-orange-100 text-orange-800', out_for_delivery: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
    active: 'bg-green-100 text-green-800', paused: 'bg-yellow-100 text-yellow-800',
    expired: 'bg-gray-100 text-gray-600', approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800', open: 'bg-red-100 text-red-800',
    resolved: 'bg-green-100 text-green-800', in_review: 'bg-blue-100 text-blue-800',
  };
  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold capitalize ${map[status] || 'bg-gray-100 text-gray-600'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

// ── KPICard ───────────────────────────────────────────────────
export function KPICard({ label, value, trend, icon, color = 'saffron' }) {
  const colors = { saffron: 'bg-saffron-pale text-saffron', green: 'bg-hgreen-pale text-hgreen', gold: 'bg-gold-pale text-gold', blue: 'bg-blue-50 text-blue-600' };
  return (
    <div className="card p-5">
      <div className="flex justify-between items-start mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${colors[color]}`}>{icon}</div>
        {trend && <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend.startsWith('+') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>{trend}</span>}
      </div>
      <div className="font-serif text-2xl font-bold text-brown mb-1">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

// ── SectionHeader ─────────────────────────────────────────────
export function SectionHeader({ chip, title, subtitle, center = true }) {
  return (
    <div className={`mb-12 ${center ? 'text-center' : ''}`}>
      {chip && <div className="section-chip">{chip}</div>}
      <h2 className="font-serif text-3xl md:text-5xl font-bold text-brown mb-4 leading-tight">{title}</h2>
      {subtitle && <p className={`text-gray-500 text-lg leading-relaxed ${center ? 'max-w-xl mx-auto' : 'max-w-2xl'}`}>{subtitle}</p>}
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-serif text-xl font-bold text-brown mb-2">{title}</h3>
      {subtitle && <p className="text-gray-500 text-sm mb-6 max-w-xs">{subtitle}</p>}
      {action}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className={`bg-white rounded-2xl w-full ${sizes[size]} shadow-modal max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center px-6 pt-6 pb-4 border-b border-gray-100">
          <h3 className="font-serif text-xl font-bold text-brown">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 text-sm">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
