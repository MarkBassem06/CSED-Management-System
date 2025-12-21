import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface AuthContextType {
  userId: string | null;
  login: (userId: string, isAdmin: boolean) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem('user');
    if (storedUserId) {
      setUserId(storedUserId);
    }
    setIsLoading(false);
  }, []);

  const login = (userId: string, isAdmin: boolean) => {
    localStorage.setItem('user', userId);
    localStorage.setItem('isAdmin', String(isAdmin));
    setUserId(userId);
    console.log('User logged in:', { userId, isAdmin });
    console.log('localStorage user:', localStorage.getItem('user'));
    console.log('localStorage isAdmin:', localStorage.getItem('isAdmin'));
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUserId(null);
  };

  const isAuthenticated = !!userId;

  return (
    <AuthContext.Provider value={{ userId, login, logout, isAuthenticated, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
