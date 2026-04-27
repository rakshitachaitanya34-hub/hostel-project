import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    // persist name across page refreshes
    const stored = sessionStorage.getItem('admin');
    return stored ? JSON.parse(stored) : null;
  });

  const signIn = (name) => {
    const user = { name };
    setAdmin(user);
    sessionStorage.setItem('admin', JSON.stringify(user));
  };

  const signOut = () => {
    setAdmin(null);
    sessionStorage.removeItem('admin');
  };

  return (
    <AuthContext.Provider value={{ admin, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
