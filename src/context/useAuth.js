import { createContext, useContext } from 'react';

export const AuthContext = createContext({
  authReady: false,
  token: null,
  role: null,
  isAuthenticated: false,
});

export function useAuth() {
  return useContext(AuthContext);
}
