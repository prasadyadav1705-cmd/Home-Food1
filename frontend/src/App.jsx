import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layouts
import PublicLayout  from './components/layout/PublicLayout';
import CustomerLayout from './components/layout/CustomerLayout';
import CookLayout    from './components/layout/CookLayout';
import AdminLayout   from './components/layout/AdminLayout';

// Public Pages
import Home        from './pages/public/Home';
import BrowseCooks from './pages/public/BrowseCooks';
import CookDetail  from './pages/public/CookDetail';
import MealPlans   from './pages/public/MealPlans';
import About       from './pages/public/About';
import Login       from './pages/public/Login';
import Register    from './pages/public/Register';

// Customer Pages
import CustomerDashboard  from './pages/customer/Dashboard';
import MyOrders           from './pages/customer/MyOrders';
import MySubscriptions    from './pages/customer/MySubscriptions';
import AIAssistant        from './pages/customer/AIAssistant';
import CustomerProfile    from './pages/customer/Profile';

// Cook Pages
import CookDashboard      from './pages/cook/Dashboard';
import ManageMenu         from './pages/cook/ManageMenu';
import CookOrders         from './pages/cook/Orders';
import CookSubscribers    from './pages/cook/Subscribers';
import CookProfile        from './pages/cook/Profile';
import AIMenuHelper       from './pages/cook/AIMenuHelper';

// Admin Pages
import AdminDashboard     from './pages/admin/Dashboard';
import AdminUsers         from './pages/admin/Users';
import AdminCooks         from './pages/admin/Cooks';
import AdminOrders        from './pages/admin/Orders';
import AdminComplaints    from './pages/admin/Complaints';

// Route guards
const RequireAuth = ({ children, role }) => {
  const { user, checked } = useAuth();
  if (!checked) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-saffron border-t-transparent rounded-full animate-spin"/></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster position="bottom-right" toastOptions={{
            style: { fontFamily: 'DM Sans, sans-serif', fontSize: 14, borderRadius: 12 },
            success: { iconTheme: { primary: '#1A7A3A', secondary: '#fff' } },
          }} />
          <Routes>
            {/* Public */}
            <Route element={<PublicLayout />}>
              <Route path="/"            element={<Home />} />
              <Route path="/cooks"       element={<BrowseCooks />} />
              <Route path="/cooks/:id"   element={<CookDetail />} />
              <Route path="/plans"       element={<MealPlans />} />
              <Route path="/about"       element={<About />} />
              <Route path="/login"       element={<Login />} />
              <Route path="/register"    element={<Register />} />
            </Route>

            {/* Customer */}
            <Route element={<RequireAuth role="customer"><CustomerLayout /></RequireAuth>}>
              <Route path="/dashboard"       element={<CustomerDashboard />} />
              <Route path="/my-orders"       element={<MyOrders />} />
              <Route path="/my-subscriptions" element={<MySubscriptions />} />
              <Route path="/ai-assistant"    element={<AIAssistant />} />
              <Route path="/profile"         element={<CustomerProfile />} />
            </Route>

            {/* Cook */}
            <Route element={<RequireAuth role="cook"><CookLayout /></RequireAuth>}>
              <Route path="/cook/dashboard"   element={<CookDashboard />} />
              <Route path="/cook/menu"        element={<ManageMenu />} />
              <Route path="/cook/orders"      element={<CookOrders />} />
              <Route path="/cook/subscribers" element={<CookSubscribers />} />
              <Route path="/cook/profile"     element={<CookProfile />} />
              <Route path="/cook/ai-helper"   element={<AIMenuHelper />} />
            </Route>

            {/* Admin */}
            <Route element={<RequireAuth role="admin"><AdminLayout /></RequireAuth>}>
              <Route path="/admin/dashboard"  element={<AdminDashboard />} />
              <Route path="/admin/users"      element={<AdminUsers />} />
              <Route path="/admin/cooks"      element={<AdminCooks />} />
              <Route path="/admin/orders"     element={<AdminOrders />} />
              <Route path="/admin/complaints" element={<AdminComplaints />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
