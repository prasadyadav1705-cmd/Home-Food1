import { useState } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const SAMPLE_DISHES = [
  'Dal Makhani', 'Paneer Butter Masala', 'Rajma Chawal', 'Chole Bhature',
  'Idli Sambar', 'Pongal', 'Fish Curry', 'Kerala Sadya', 'Gujarati Thali', 'Khichdi',
];

export default function AIMenuHelper() {
  const [form, setForm]         = useState({ dishName: '', ingredients: '', cuisine: '', isVeg: true });
  const [description, setDescription] = useState('');
  const [loading, setLoading]   = useState(false);
  const [history, setHistory]   = useState([]);

  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(p => ({ ...p, [k]: val }));
  };

  const generate = async (e) => {
    e.preventDefault();
    if (!form.dishName.trim()) { toast.error('Please enter a dish name'); return; }
    setLoading(true);
    setDescription('');
    try {
      const res = await aiAPI.generateDesc({
        dishName: form.dishName,
        ingredients: form.ingredients ? form.ingredients.split(',').map(s => s.trim()).filter(Boolean) : [],
        cuisine: form.cuisine,
        isVeg: form.isVeg,
      });
      const desc = res.data.description;
      setDescription(desc);
      setHistory(p => [{ dish: form.dishName, description: desc, time: new Date() }, ...p.slice(0, 9)]);
      toast.success('Description generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI unavailable. Check your API key in backend .env');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => toast.success('Copied to clipboard!'));
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-brown">AI Menu Helper</h1>
        <p className="text-gray-500 mt-1">Generate professional, appetizing descriptions for your menu items using AI</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Generator */}
        <div>
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-2xl">✨</span>
              <h2 className="font-serif font-bold text-brown text-xl">Description Generator</h2>
            </div>

            {/* Quick picks */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Quick Pick</p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_DISHES.map(d => (
                  <button key={d} onClick={() => setForm(p => ({ ...p, dishName: d }))}
                    className="text-xs px-3 py-1.5 bg-saffron-pale text-saffron border border-saffron/20 rounded-full hover:bg-saffron hover:text-white transition-all">
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={generate} className="space-y-4">
              <div>
                <label className="label">Dish Name *</label>
                <input className="input" placeholder="e.g. Dal Makhani" value={form.dishName} onChange={set('dishName')} required />
              </div>
              <div>
                <label className="label">Key Ingredients (optional)</label>
                <input className="input" placeholder="Black lentils, butter, cream, tomatoes..." value={form.ingredients} onChange={set('ingredients')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Cuisine Style</label>
                  <input className="input" placeholder="North Indian, Tamil..." value={form.cuisine} onChange={set('cuisine')} />
                </div>
                <div className="flex flex-col justify-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isVeg} onChange={set('isVeg')} className="w-4 h-4 accent-green-600" />
                    <span className="text-sm font-semibold text-gray-700">Vegetarian</span>
                  </label>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating with AI...</>
                ) : (
                  <><span>✨</span> Generate Description</>
                )}
              </button>
            </form>

            {/* Result */}
            {description && (
              <div className="mt-5 p-4 bg-hgreen-pale border border-hgreen/20 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs font-bold text-hgreen uppercase tracking-wide">Generated Description</p>
                  <button onClick={() => copyToClipboard(description)} className="text-xs text-hgreen font-semibold hover:underline">Copy</button>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed italic">"{description}"</p>
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="card p-5 mt-4">
            <h3 className="font-bold text-brown text-sm mb-3">💡 Tips for Better Results</h3>
            <ul className="space-y-2 text-xs text-gray-500">
              <li className="flex items-start gap-2"><span className="text-saffron mt-0.5">→</span> Add key ingredients for more accurate descriptions</li>
              <li className="flex items-start gap-2"><span className="text-saffron mt-0.5">→</span> Specify the cuisine style for authentic descriptions</li>
              <li className="flex items-start gap-2"><span className="text-saffron mt-0.5">→</span> Generate 2–3 variations and pick your favourite</li>
              <li className="flex items-start gap-2"><span className="text-saffron mt-0.5">→</span> Descriptions are 40–60 words — ideal for menus</li>
            </ul>
          </div>
        </div>

        {/* History */}
        <div>
          <h2 className="font-serif font-bold text-brown text-xl mb-4">Recent Generations</h2>
          {history.length === 0 ? (
            <div className="card p-10 flex flex-col items-center text-center text-gray-300">
              <span className="text-4xl mb-3">📝</span>
              <p className="text-sm">Generated descriptions will appear here</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {history.map((h, i) => (
                <div key={i} className="card p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-brown text-sm">{h.dish}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-300 text-xs">{h.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                      <button onClick={() => copyToClipboard(h.description)} className="text-xs text-saffron font-semibold hover:underline">Copy</button>
                    </div>
                  </div>
                  <p className="text-gray-500 text-xs leading-relaxed italic">"{h.description}"</p>
                  <button
                    onClick={() => { setForm(p => ({ ...p, dishName: h.dish })); setDescription(h.description); }}
                    className="mt-2 text-xs text-saffron hover:underline font-semibold"
                  >
                    Regenerate
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
