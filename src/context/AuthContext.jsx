import { useEffect, useState } from 'react';
import { getAccessToken, restoreSession } from '../services/api';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => ({
    authReady: Boolean(getAccessToken()),
    token: getAccessToken(),
    role: localStorage.getItem('role'),
  }));

  useEffect(() => {
    let active = true;

    const syncFromMemory = () => {
      if (!active) return;
      setAuthState((prev) => ({
        ...prev,
        token: getAccessToken(),
        role: localStorage.getItem('role'),
      }));
    };

    window.addEventListener('auth-change', syncFromMemory);
    window.addEventListener('storage', syncFromMemory);

    restoreSession().then(({ token, role }) => {
      if (!active) return;
      setAuthState({
        authReady: true,
        token,
        role,
      });
    });

    return () => {
      active = false;
      window.removeEventListener('auth-change', syncFromMemory);
      window.removeEventListener('storage', syncFromMemory);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        authReady: authState.authReady,
        token: authState.token,
        role: authState.role,
        isAuthenticated: Boolean(authState.token && authState.role),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
