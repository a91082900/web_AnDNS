import { createContext, useContext, useState, useEffect } from 'react';
import { useCsrf } from '../hooks/useCsrf';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const {fetchCsrfToken} = useCsrf();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    fetch('/api/me', {
      credentials: 'include'
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Not authenticated');
        }
        return res.json();
      })
      .then(data => {
        setUser(data);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const login = async (name, password) => {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': await fetchCsrfToken()
      },
      credentials: 'include',
      body: JSON.stringify({ name, password })
    });
    
    const data = await res.json();
    if (data.error) {
      throw new Error(data.error);
    }
    
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    const response = await fetch('/api/logout', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'x-csrf-token': await fetchCsrfToken()
      }
    });
    const result = await response.json();
    if (result.success) {
      setUser(null);
    }
    return result;
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      logout,
      updateUser: setUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};