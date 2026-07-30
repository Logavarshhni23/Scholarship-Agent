import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { StudentProfile } from '../types';

interface AuthContextType {
  token: string | null;
  user: any | null;
  profile: StudentProfile | null;
  isAuthenticated: boolean;
  login: (token: string, userData: any) => void;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('scholarship_token'));
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  const fetchProfile = async () => {
    try {
      const data = await apiService.getProfile();
      setProfile(data);
    } catch (err) {
      console.warn("Failed fetching profile, using demo profile.");
    }
  };

  useEffect(() => {
    if (token) {
      fetchProfile();
    }
  }, [token]);

  const login = (newToken: string, userData: any) => {
    localStorage.setItem('scholarship_token', newToken);
    setToken(newToken);
    setUser(userData);
    fetchProfile();
  };

  const logout = () => {
    localStorage.removeItem('scholarship_token');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        profile,
        isAuthenticated: !!token,
        login,
        logout,
        refreshProfile: fetchProfile,
      }}
    >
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
