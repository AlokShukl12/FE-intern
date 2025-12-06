import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'demo-auth';

const AuthContext = createContext();

const readAuth = () => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (err) {
    console.error(err);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const stored = useMemo(readAuth, []);
  const [account, setAccount] = useState(stored);
  const [user, setUser] = useState(stored?.user || null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  }, [account]);

  const signup = ({ name, email, password }) => {
    const newAccount = {
      user: { name, email },
      credentials: { email, password },
    };
    setAccount(newAccount);
    setUser(newAccount.user);
  };

  const login = ({ email, password }) => {
    if (!account) {
      // First-time login becomes the saved account.
      const fallback = {
        user: { name: email.split('@')[0] || 'Guest', email },
        credentials: { email, password },
      };
      setAccount(fallback);
      setUser(fallback.user);
      return;
    }

    if (
      account.credentials.email === email &&
      account.credentials.password === password
    ) {
      setUser(account.user);
      return;
    }

    throw new Error('Invalid email or password');
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
