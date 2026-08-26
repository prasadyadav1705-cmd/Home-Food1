// CustomerLayout.jsx
import { Outlet, NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import CartDrawer from '../common/CartDrawer';

const CustomerLayout = () => {
  const { user, logout } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const links = [
    { to: '/dashboard',         icon: '⊞', label: 'Dashboard' },
    { to: '/my-orders',         icon: '📦', label: 'My Orders' },
    { to: '/my-subscriptions',  icon: '🗓', label: 'Subscriptions' },
    { to: '/ai-assistant',      icon: '🤖', label: 'AI Assistant' },
    { to: '/profile',           icon: '👤', label: 'Profile' },
    { to: '/cooks',             icon: '🔍', label: 'Browse Cooks' },
  ];
  return <DashLayout user={user} logout={logout} links={links} brand="Customer" itemCount={itemCount} openCart={() => setIsOpen(true)} />;
};

// CookLayout.jsx
const CookLayout = () => {
  const { user, logout } = useAuth();
  const links = [
    { to: '/cook/dashboard',   icon: '⊞', label: 'Dashboard' },
    { to: '/cook/menu',        icon: '🍽', label: 'Manage Menu' },
    { to: '/cook/orders',      icon: '📦', label: 'Orders' },
    { to: '/cook/subscribers', icon: '👥', label: 'Subscribers' },
    { to: '/cook/ai-helper',   icon: '✨', label: 'AI Helper' },
    { to: '/cook/profile',     icon: '👤', label: 'Profile' },
  ];
  return <DashLayout user={user} logout={logout} links={links} brand="Cook Dashboard" />;
};

// AdminLayout.jsx
const AdminLayout = () => {
  const { user, logout } = useAuth();
  const links = [
    { to: '/admin/dashboard',  icon: '⊞', label: 'Dashboard' },
    { to: '/admin/cooks',      icon: '👨‍🍳', label: 'Manage Cooks' },
    { to: '/admin/users',      icon: '👥', label: 'Manage Users' },
    { to: '/admin/orders',     icon: '📦', label: 'Orders' },
    { to: '/admin/complaints', icon: '💬', label: 'Complaints' },
  ];
  return <DashLayout user={user} logout={logout} links={links} brand="Admin Panel" dark />;
};

// Shared DashLayout
function DashLayout({ user, logout, links, brand, dark, itemCount, openCart }) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <CartDrawer />
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-60 z-40 flex flex-col ${dark ? 'bg-brown' : 'bg-white'} border-r ${dark ? 'border-white/10' : 'border-gray-100'} shadow-card`}>
        <div className="p-5 border-b border-inherit">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-saffron to-amber-500 rounded-lg flex items-center justify-center text-sm">🍱</div>
            <span className={`font-serif font-bold text-sm ${dark ? 'text-white' : 'text-brown'}`}>{brand}</span>
          </Link>
        </div>
        <div className="p-3 border-b border-inherit">
          <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl ${dark ? 'bg-white/10' : 'bg-gray-50'}`}>
            <div className="w-8 h-8 rounded-full bg-saffron text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{user?.name[0]}</div>
            <div className="min-w-0">
              <p className={`text-sm font-semibold truncate ${dark ? 'text-white' : 'text-brown'}`}>{user?.name}</p>
              <p className={`text-xs truncate ${dark ? 'text-white/40' : 'text-gray-400'}`}>{user?.email}</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 overflow-y-auto">
          {links.map(l => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-0.5 transition-all ${
                isActive
                  ? (dark ? 'bg-saffron text-white' : 'bg-saffron-pale text-saffron')
                  : (dark ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-saffron')
              }`}>
              <span className="text-base">{l.icon}</span>{l.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-inherit space-y-1">
          {openCart && (
            <button onClick={openCart} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${dark ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-saffron'}`}>
              <span>🛒</span> Cart
              {itemCount > 0 && <span className="ml-auto bg-saffron text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[20px] text-center">{itemCount}</span>}
            </button>
          )}
          <button onClick={logout} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${dark ? 'text-red-400 hover:bg-red-400/10' : 'text-red-500 hover:bg-red-50'}`}>
            <span>→</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-60 min-h-screen">
        <div className="max-w-6xl mx-auto p-6 lg:p-8 page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export { CustomerLayout, CookLayout, AdminLayout };
export default CustomerLayout;
