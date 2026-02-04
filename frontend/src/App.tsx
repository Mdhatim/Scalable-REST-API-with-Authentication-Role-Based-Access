import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { api, setToken, clearToken, User } from './api';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    const res = await api.auth.me();
    if (res.success && res.data?.user) {
      setUser(res.data.user);
    } else {
      clearToken();
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const onLogin = (u: User, token: string) => {
    setToken(token);
    setUser(u);
    navigate('/dashboard');
  };

  const onRegister = (u: User, token: string) => {
    setToken(token);
    setUser(u);
    navigate('/dashboard');
  };

  const onLogout = () => {
    clearToken();
    setUser(null);
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '3rem', textAlign: 'center' }}>
        Loading…
      </div>
    );
  }

  return (
    <>
      {user && (
        <nav>
          <div className="flex gap-2 items-center">
            <a href="/dashboard">Dashboard</a>
            <span className="user-info">
              {user.email} ({user.role})
            </span>
          </div>
          <button type="button" onClick={onLogout}>
            Logout
          </button>
        </nav>
      )}
      <Routes>
        <Route
          path="/login"
          element={
            user ? <Navigate to="/dashboard" replace /> : <Login onSuccess={onLogin} />
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Register onSuccess={onRegister} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            user ? (
              <Dashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
