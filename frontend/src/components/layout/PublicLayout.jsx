import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import CartDrawer from '../common/CartDrawer';

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin')    return '/admin/dashboard';
    if (user.role === 'cook')     return '/cook/dashboard';
    return '/dashboard';
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-card' : 'bg-white/90 backdrop-blur-sm'} border-b border-gray-100`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-saffron to-amber-500 rounded-xl flex items-center justify-center text-lg">🍱</div>
            <span className="font-serif text-xl font-bold text-brown">Home<em className="text-saffron not-italic">Feast</em></span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {[['/', 'Home'], ['/cooks', 'Browse Cooks'], ['/plans', 'Meal Plans'], ['/about', 'About']].map(([path, label]) => (
              <NavLink key={path} to={path} end={path === '/'}
                className={({ isActive }) => `text-sm font-medium px-3 py-2 rounded-lg transition-all ${isActive ? 'text-saffron bg-saffron-pale' : 'text-gray-600 hover:text-saffron hover:bg-saffron-pale'}`}>
                {label}
              </NavLink>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <button onClick={() => setIsOpen(true)} className="relative btn-ghost px-3 py-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
              {itemCount > 0 && <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-saffron text-white text-[10px] font-bold rounded-full flex items-center justify-center min-w-[18px] min-h-[18px]">{itemCount}</span>}
            </button>

            {user ? (
              <div className="relative group hidden md:block">
                <button className="flex items-center gap-2 btn-ghost">
                  <div className="w-7 h-7 rounded-full bg-saffron-pale text-saffron text-xs font-bold flex items-center justify-center">{user.name[0]}</div>
                  <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-modal border border-gray-100 py-1 w-44 hidden group-hover:block">
                  <Link to={getDashboardPath()} className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">Dashboard</Link>
                  <button onClick={logout} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">Sign Out</button>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login"    className="btn-ghost text-sm py-2">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2">Get Started</Link>
              </div>
            )}

            {/* Burger */}
            <button className="md:hidden p-2 text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                {menuOpen ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/> : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-1">
            {[['/', 'Home'], ['/cooks', 'Browse Cooks'], ['/plans', 'Meal Plans'], ['/about', 'About']].map(([path, label]) => (
              <Link key={path} to={path} onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-saffron hover:bg-saffron-pale rounded-lg">{label}</Link>
            ))}
            <div className="flex gap-2 mt-2 pt-2 border-t border-gray-100">
              {user ? (
                <>
                  <Link to={getDashboardPath()} onClick={() => setMenuOpen(false)} className="flex-1 btn-outline text-sm py-2 text-center">Dashboard</Link>
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="flex-1 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium py-2">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login"    onClick={() => setMenuOpen(false)} className="flex-1 btn-ghost text-sm py-2 text-center">Sign In</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1 btn-primary text-sm py-2 text-center">Get Started</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Page Content */}
      <main className="flex-1 pt-16">
        <div className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-brown text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            <div>
              <Link to="/" className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-saffron to-amber-500 rounded-xl flex items-center justify-center text-lg">🍱</div>
                <span className="font-serif text-xl font-bold">Home<em className="text-saffron not-italic">Feast</em></span>
              </Link>
              <p className="text-white/50 text-sm leading-relaxed max-w-xs">Connecting food lovers with verified home cooks across India. Fresh, healthy, affordable food — delivered daily.</p>
              <div className="flex gap-2 mt-4">
                {['instagram','facebook','twitter','youtube'].map(s => (
                  <a key={s} href="#" className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center hover:bg-saffron transition-colors text-xs font-bold text-white/60 hover:text-white">{s[0].toUpperCase()}</a>
                ))}
              </div>
            </div>
            {[
              { title: 'For Customers', links: [['/cooks','Browse Cooks'],['/plans','Meal Plans'],['/dashboard','My Orders'],['/my-subscriptions','Subscriptions'],['/ai-assistant','AI Assistant']] },
              { title: 'For Cooks',     links: [['/register?role=cook','Register as Cook'],['/cook/dashboard','Cook Dashboard'],['/cook/menu','Manage Menu'],['/cook/orders','Orders']] },
              { title: 'Company',       links: [['/about','About Us'],['#','Careers'],['#','Blog'],['#','Privacy Policy'],['#','Terms of Service']] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="text-xs font-bold tracking-widest uppercase text-white/40 mb-4">{col.title}</h4>
                {col.links.map(([href, label]) => (
                  <Link key={label} to={href} className="block text-white/50 hover:text-white text-sm mb-2 transition-colors">{label}</Link>
                ))}
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-white/35 text-xs">
            <p>© 2025 HomeFeast Technologies Pvt. Ltd. 🇮🇳 Made with love in India</p>
            <p>FSSAI Reg. No. 12345678901234</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
