import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart]     = useState(() => JSON.parse(localStorage.getItem('hf_cart') || '[]'));
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('hf_cart', JSON.stringify(cart));
  }, [cart]);

  const addItem = (item) => {
    setCart(prev => {
      const exists = prev.find(c => c._id === item._id);
      if (exists) return prev.map(c => c._id === item._id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
    toast.success(`${item.name} added to cart! 🛒`);
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(c => c._id !== id));
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev
      .map(c => c._id === id ? { ...c, qty: c.qty + delta } : c)
      .filter(c => c.qty > 0)
    );
  };

  const clearCart = () => setCart([]);

  const total     = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const itemCount = cart.reduce((s, c) => s + c.qty, 0);

  return (
    <CartContext.Provider value={{ cart, isOpen, setIsOpen, addItem, removeItem, updateQty, clearCart, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
