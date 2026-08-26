import { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../../services/api';

const SAMPLE_RESPONSES = {
  'veg': 'Here are top healthy veg options under ₹100:\n\n🥗 Dal Khichdi + Salad — ₹75/meal · Priya\'s Kitchen · ⭐4.9\n🍱 Gujarati Thali — ₹95/meal · Sunita Ben\'s Tiffin · ⭐4.8\n🍚 Sambar Rice Meal — ₹65/meal · Meena Amma\'s Kitchen · ⭐4.9',
  'south': 'Found 3 amazing South Indian providers:\n\n🏆 Meena Amma\'s Kitchen — ₹45/meal | 4.9★ | 456 reviews\n🥇 Priya\'s Kitchen — ₹60/meal | 4.9★ | 342 reviews\n🥈 Kavitha\'s Home Food — ₹65/meal | 4.6★ | 165 reviews',
  'monthly': '📅 Monthly Plan — ₹1,799/month\n✅ 30 meals per month\n✅ Breakfast + Lunch + Dinner\n✅ Save ₹701 vs daily orders\n✅ Pause up to 7 days\n\nBest value for working professionals!',
  'protein': '💪 High Protein Homemade Options:\n\n🍗 Chicken Curry + Rice — 35g protein | ₹120\n🐟 Fish Curry Rice — 30g protein | ₹100\n🧀 Paneer Butter Masala — 22g protein | ₹100\n🫘 Rajma Chawal — 18g protein | ₹80',
  'default': 'I found several great home cooks near you! 🍽️\n\nWould you like me to narrow down by:\n• Veg / Non-Veg preference\n• Cuisine type (South Indian, North Indian, Gujarati...)\n• Price range\n• Your city or area',
};

function getLocalResponse(msg) {
  const m = msg.toLowerCase();
  if (m.includes('veg') || m.includes('healthy') || m.includes('100')) return SAMPLE_RESPONSES.veg;
  if (m.includes('south') || m.includes('idli') || m.includes('sambar')) return SAMPLE_RESPONSES.south;
  if (m.includes('month')) return SAMPLE_RESPONSES.monthly;
  if (m.includes('protein') || m.includes('gym') || m.includes('fitness')) return SAMPLE_RESPONSES.protein;
  return SAMPLE_RESPONSES.default;
}

export default function AIChat() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Namaste! 👋 I\'m your HomeFeast AI. Tell me your food preferences and I\'ll find perfect homemade meals for you!' },
    { role: 'user', text: 'I want healthy veg meals under ₹100' },
    { role: 'bot', text: SAMPLE_RESPONSES.veg },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(p => [...p, { role: 'user', text: userMsg }]);
    setLoading(true);
    try {
      const res = await aiAPI.recommend({ message: userMsg });
      setMessages(p => [...p, { role: 'bot', text: res.data.recommendation }]);
    } catch {
      setMessages(p => [...p, { role: 'bot', text: getLocalResponse(userMsg) }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
        <div className="w-10 h-10 bg-saffron rounded-xl flex items-center justify-center text-xl">🤖</div>
        <div>
          <div className="text-white font-bold text-sm">HomeFeast AI</div>
          <div className="flex items-center gap-1.5 text-xs text-white/40">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block"></span>
            Online — Ask me anything!
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="p-4 space-y-3 h-72 overflow-y-auto">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
              msg.role === 'user'
                ? 'bg-saffron text-white rounded-br-sm'
                : 'bg-white/8 text-white/80 rounded-bl-sm'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/8 px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1">
              {[0, 1, 2].map(i => <span key={i} className="w-2 h-2 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about meals, plans, nutrition..."
          className="flex-1 bg-white/8 border border-white/15 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/30 outline-none focus:border-saffron transition-colors"
        />
        <button onClick={send} disabled={loading} className="w-10 h-10 bg-saffron rounded-xl flex items-center justify-center text-white hover:bg-saffron-hover transition-colors flex-shrink-0 disabled:opacity-50">
          ➤
        </button>
      </div>
    </div>
  );
}
