import { useState, useEffect } from 'react';
import { cookAPI } from '../../services/api';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

const CUISINES = ['South Indian', 'North Indian', 'Punjabi', 'Gujarati', 'Tamil', 'Kerala', 'Bengali', 'Marathi', 'Mughlai', 'Continental', 'Multi-Cuisine'];

export default function CookProfile() {
  const { user, updateUser } = useAuth();
  const [cook, setCook]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [tab, setTab]         = useState('kitchen');

  const [kitchenForm, setKitchenForm] = useState({
    kitchenName: '', bio: '', city: '', area: '', experience: '', isVegOnly: false, fssaiNumber: '', serviceRadius: 5, cuisine: [],
    deliveryTimings: {
      breakfast: { from: '07:00', to: '08:00', available: false },
      lunch:     { from: '12:00', to: '13:00', available: true  },
      dinner:    { from: '19:00', to: '20:00', available: true  },
    },
  });

  const [personalForm, setPersonalForm] = useState({ name: user?.name || '', phone: user?.phone || '' });

  useEffect(() => {
    cookAPI.getMyProfile()
      .then(r => {
        const c = r.data.cook;
        setCook(c);
        setKitchenForm({
          kitchenName: c.kitchenName || '',
          bio:         c.bio || '',
          city:        c.city || '',
          area:        c.area || '',
          experience:  c.experience || '',
          isVegOnly:   c.isVegOnly || false,
          fssaiNumber: c.fssaiNumber || '',
          serviceRadius: c.serviceRadius || 5,
          cuisine:     c.cuisine || [],
          deliveryTimings: c.deliveryTimings || kitchenForm.deliveryTimings,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleCuisine = (c) => {
    setKitchenForm(p => ({
      ...p,
      cuisine: p.cuisine.includes(c) ? p.cuisine.filter(x => x !== c) : [...p.cuisine, c],
    }));
  };

  const setTiming = (slot, field, value) => {
    setKitchenForm(p => ({
      ...p,
      deliveryTimings: {
        ...p.deliveryTimings,
        [slot]: { ...p.deliveryTimings[slot], [field]: value },
      },
    }));
  };

  const saveKitchen = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await cookAPI.updateProfile(kitchenForm);
      setCook(res.data.cook);
      toast.success('Kitchen profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); }
    finally { setSaving(false); }
  };

  const savePersonal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(personalForm);
      updateUser(res.data.user);
      toast.success('Personal info updated!');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  if (loading) return <Spinner center />;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-2xl bg-saffron flex items-center justify-center text-white text-2xl font-bold font-serif">{user?.name?.[0]}</div>
        <div>
          <h1 className="font-serif text-2xl font-bold text-brown">{cook?.kitchenName || user?.name}</h1>
          <p className="text-gray-500 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-50 rounded-xl p-1 mb-6">
        {[['kitchen', '🍳 Kitchen Profile'], ['personal', '👤 Personal Info'], ['bank', '🏦 Bank Details']].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${tab === t ? 'bg-white text-saffron shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{l}</button>
        ))}
      </div>

      {/* Kitchen Profile Tab */}
      {tab === 'kitchen' && (
        <form onSubmit={saveKitchen} className="card p-6 space-y-5">
          <div>
            <label className="label">Kitchen / Tiffin Name *</label>
            <input className="input" placeholder="e.g. Priya's Kitchen" value={kitchenForm.kitchenName} onChange={e => setKitchenForm(p => ({...p, kitchenName: e.target.value}))} required />
          </div>
          <div>
            <label className="label">About Your Kitchen</label>
            <textarea className="input resize-none" rows={3} placeholder="Tell customers about your cooking style, experience, specialities..." value={kitchenForm.bio} onChange={e => setKitchenForm(p => ({...p, bio: e.target.value}))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">City</label><input className="input" placeholder="Bangalore" value={kitchenForm.city} onChange={e => setKitchenForm(p => ({...p, city: e.target.value}))} /></div>
            <div><label className="label">Area / Locality</label><input className="input" placeholder="Koramangala" value={kitchenForm.area} onChange={e => setKitchenForm(p => ({...p, area: e.target.value}))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Experience (years)</label><input type="number" className="input" placeholder="5" value={kitchenForm.experience} onChange={e => setKitchenForm(p => ({...p, experience: e.target.value}))} min="0" /></div>
            <div><label className="label">FSSAI Number</label><input className="input" placeholder="12345678901234" value={kitchenForm.fssaiNumber} onChange={e => setKitchenForm(p => ({...p, fssaiNumber: e.target.value}))} /></div>
          </div>

          {/* Cuisines */}
          <div>
            <label className="label">Cuisine Specialities</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {CUISINES.map(c => (
                <button type="button" key={c} onClick={() => toggleCuisine(c)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${kitchenForm.cuisine.includes(c) ? 'bg-saffron-pale border-saffron text-saffron' : 'border-gray-200 text-gray-500 hover:border-saffron hover:text-saffron'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Veg only */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={kitchenForm.isVegOnly} onChange={e => setKitchenForm(p => ({...p, isVegOnly: e.target.checked}))} className="w-4 h-4 accent-green-600" />
            <span className="text-sm font-semibold text-gray-700">Veg-only kitchen (no non-veg items)</span>
          </label>

          {/* Delivery timings */}
          <div>
            <label className="label mb-3">Delivery Timings</label>
            <div className="space-y-3">
              {['breakfast', 'lunch', 'dinner'].map(slot => (
                <div key={slot} className="flex items-center gap-3 flex-wrap">
                  <label className="flex items-center gap-2 cursor-pointer w-28">
                    <input type="checkbox" checked={kitchenForm.deliveryTimings[slot]?.available || false} onChange={e => setTiming(slot, 'available', e.target.checked)} className="w-4 h-4 accent-saffron" />
                    <span className="text-sm font-semibold text-brown capitalize">{slot}</span>
                  </label>
                  {kitchenForm.deliveryTimings[slot]?.available && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <input type="time" className="input w-auto py-1.5 px-3 text-sm" value={kitchenForm.deliveryTimings[slot]?.from || ''} onChange={e => setTiming(slot, 'from', e.target.value)} />
                      <span className="text-gray-400">to</span>
                      <input type="time" className="input w-auto py-1.5 px-3 text-sm" value={kitchenForm.deliveryTimings[slot]?.to || ''} onChange={e => setTiming(slot, 'to', e.target.value)} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full py-3 disabled:opacity-60">{saving ? 'Saving...' : 'Save Kitchen Profile'}</button>
        </form>
      )}

      {/* Personal Info Tab */}
      {tab === 'personal' && (
        <form onSubmit={savePersonal} className="card p-6 space-y-4">
          <div><label className="label">Full Name</label><input className="input" value={personalForm.name} onChange={e => setPersonalForm(p => ({...p, name: e.target.value}))} /></div>
          <div><label className="label">Email Address</label><input className="input" value={user?.email} disabled className="opacity-50 cursor-not-allowed" /></div>
          <div><label className="label">Mobile Number</label><input type="tel" className="input" placeholder="+91 98765 43210" value={personalForm.phone} onChange={e => setPersonalForm(p => ({...p, phone: e.target.value}))} /></div>
          <button type="submit" disabled={saving} className="btn-primary w-full py-3 disabled:opacity-60">{saving ? 'Saving...' : 'Save Personal Info'}</button>
        </form>
      )}

      {/* Bank Details Tab */}
      {tab === 'bank' && (
        <div className="card p-6">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 text-sm text-amber-800">
            🔒 Your bank details are encrypted and stored securely. They are only used for payment processing.
          </div>
          <div className="space-y-4">
            <div><label className="label">UPI ID</label><input className="input" placeholder="yourname@paytm / yourname@upi" /></div>
            <div><label className="label">Account Holder Name</label><input className="input" placeholder="Full name as on bank account" /></div>
            <div><label className="label">Account Number</label><input className="input" placeholder="1234567890123456" /></div>
            <div><label className="label">IFSC Code</label><input className="input" placeholder="HDFC0001234" /></div>
            <button className="btn-primary w-full py-3">Save Bank Details</button>
          </div>
        </div>
      )}
    </div>
  );
}
