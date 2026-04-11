import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import api from '../services/api';
import { User, AuthResponse } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      let token: string | null = null;
      if (Platform.OS === 'web') {
        token = localStorage.getItem('authToken');
      } else {
        token = await AsyncStorage.getItem('authToken');
      }

      if (token) {
        const response = await api.get('/api/auth/me');
        setUser(response.data?.user ?? null);
      }
    } catch (error) {
      console.error('Failed to load user:', error);
      // Clear invalid token
      if (Platform.OS === 'web') {
        localStorage.removeItem('authToken');
      } else {
        await AsyncStorage.removeItem('authToken');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post<AuthResponse>('/api/auth/login', { email, password });
      const { token, user: userData } = response.data ?? {};
      
      if (!token || !userData) {
        throw new Error('Invalid response from server');
      }

      if (Platform.OS === 'web') {
        localStorage.setItem('authToken', token);
      } else {
        await AsyncStorage.setItem('authToken', token);
      }
      setUser(userData);
    } catch (error: any) {
      console.error('Login failed:', error);
      throw new Error(error?.response?.data?.message ?? 'Login failed');
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      const response = await api.post<AuthResponse>('/api/signup', { name, email, password });
      const { token, user: userData } = response.data ?? {};
      
      if (!token || !userData) {
        throw new Error('Invalid response from server');
      }

      if (Platform.OS === 'web') {
        localStorage.setItem('authToken', token);
      } else {
        await AsyncStorage.setItem('authToken', token);
      }
      setUser(userData);
    } catch (error: any) {
      console.error('Signup failed:', error);
      throw new Error(error?.response?.data?.message ?? 'Signup failed');
    }
  };

  const logout = async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem('authToken');
      } else {
        await AsyncStorage.removeItem('authToken');
      }
      setUser(null);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
