'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User } from '@/types';
import api from '@/lib/api';
import { getToken, setToken, removeToken, getUser, setUser, removeUser } from '@/lib/auth';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check auth on mount
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = getToken();
      const savedUser = getUser();

      if (savedToken) {
        setTokenState(savedToken);
        try {
          const response = await api.get('/auth/me');
          const userData = response.data.user || response.data;
          setUserState(userData);
          setUser(userData);
        } catch (error) {
          // Token is invalid
          removeToken();
          removeUser();
          setTokenState(null);
          setUserState(null);
        }
      } else if (savedUser) {
        setUserState(savedUser);
      }

      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = response.data;

    setToken(newToken);
    setUser(userData);
    setTokenState(newToken);
    setUserState(userData);
  }, []);

  const register = useCallback(async (email: string, password: string, name: string, role: string) => {
    const response = await api.post('/auth/register', { email, password, name, role });
    const { token: newToken, user: userData } = response.data;

    setToken(newToken);
    setUser(userData);
    setTokenState(newToken);
    setUserState(userData);
  }, []);

  const logout = useCallback(() => {
    removeToken();
    removeUser();
    setTokenState(null);
    setUserState(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
