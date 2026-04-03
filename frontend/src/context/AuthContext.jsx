import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sb_token');
    const saved = localStorage.getItem('sb_user');
    if (token && saved) {
      // Verificar que el token sigue siendo válido
      api.get('/health')
        .then(() => setUser(JSON.parse(saved)))
        .catch(() => {
          localStorage.removeItem('sb_token');
          localStorage.removeItem('sb_user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(loginVal, pass, rol) {
    const { data } = await api.post('/auth/login', { login: loginVal, pass, rol });
    localStorage.setItem('sb_token', data.token);
    localStorage.setItem('sb_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function loginConCodigo(token, user) {
    localStorage.setItem('sb_token', token)
    localStorage.setItem('sb_user', JSON.stringify(user))
    setUser(user)
  }

  function logout() {
    localStorage.removeItem('sb_token');
    localStorage.removeItem('sb_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, loginConCodigo, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);