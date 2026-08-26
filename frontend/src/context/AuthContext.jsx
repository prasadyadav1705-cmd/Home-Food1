import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]     = useState(() => JSON.parse(localStorage.getItem('hf_user') || 'null'));
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('hf_token');
    if (token) {
      authAPI.getMe()
        .then(res => { setUser(res.data.user); saveUser(res.data.user, token); })
        .catch(() => { localStorage.removeItem('hf_token'); localStorage.removeItem('hf_user'); setUser(null); })
        .finally(() => setChecked(true));
    } else {
      setChecked(true);
    }
  }, []);

  const saveUser = (u, token) => {
    setUser(u);
    localStorage.setItem('hf_user', JSON.stringify(u));
    if (token) localStorage.setItem('hf_token', token);
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      saveUser(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}! 🎉`);
      return res.data.user;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.register(data);
      saveUser(res.data.user, res.data.token);
      toast.success('Account created successfully! 🎉');
      return res.data.user;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hf_token');
    localStorage.removeItem('hf_user');
    toast.success('Logged out successfully');
  };

  const updateUser = (updated) => {
    const merged = { ...user, ...updated };
    setUser(merged);
    localStorage.setItem('hf_user', JSON.stringify(merged));
  };

  return (
    <AuthContext.Provider value={{ user, loading, checked, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
