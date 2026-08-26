// CartDrawer.jsx
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function CartDrawer() {
  const { cart, isOpen, setIsOpen, updateQty, removeItem, clearCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!user) { navigate('/login'); setIsOpen(false); return; }
    if (!cart.length) return;

    // Group by cook
    const byCook = cart.reduce((acc, item) => {
      const key = item.cook?._id || item.cookId;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    setLoading(true);
    try {
      for (const [cookId, items] of Object.entries(byCook)) {
        await orderAPI.place({
          cookId,
          items: items.map(i => ({ menuItem: i._id, name: i.name, price: i.price, quantity: i.qty })),
          totalAmount: items.reduce((s, i) => s + i.price * i.qty, 0),
          deliveryAddress: user.address || 'Default address',
          deliverySlot: 'lunch',
        });
      }
      toast.success('Order placed successfully! 🎉');
      clearCart();
      setIsOpen(false);
      navigate('/my-orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/40 z-50" onClick={() => setIsOpen(false)} />}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-modal transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-serif text-xl font-bold text-brown">Your Cart</h2>
          <button onClick={() => setIsOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!cart.length ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
              <span className="text-5xl mb-3">🛒</span>
              <p className="font-semibold text-gray-600 mb-1">Cart is empty</p>
              <p className="text-sm">Add delicious meals from our cooks!</p>
            </div>
          ) : cart.map(item => (
            <div key={item._id} className="flex gap-3 py-4 border-b border-gray-100 last:border-0">
              <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-brown text-sm truncate">{item.name}</p>
                <p className="text-xs text-gray-400 mb-2">by {item.cookName || item.by}</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQty(item._id, -1)} className="w-6 h-6 border border-gray-200 rounded-lg flex items-center justify-center text-gray-600 hover:border-saffron hover:text-saffron text-sm">−</button>
                  <span className="text-sm font-bold text-brown w-5 text-center">{item.qty}</span>
                  <button onClick={() => updateQty(item._id, 1)} className="w-6 h-6 border border-gray-200 rounded-lg flex items-center justify-center text-gray-600 hover:border-saffron hover:text-saffron text-sm">+</button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeItem(item._id)} className="text-gray-300 hover:text-red-400 text-sm">✕</button>
                <span className="font-bold text-saffron text-sm">₹{item.price * item.qty}</span>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-gray-100 bg-gray-50">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="font-bold text-2xl text-brown">₹{total}</span>
            </div>
            <button onClick={handleCheckout} disabled={loading} className="btn-primary w-full py-3 text-base disabled:opacity-60">
              {loading ? 'Placing Order...' : 'Place Order →'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
