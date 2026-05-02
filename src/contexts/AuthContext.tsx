import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI, getToken, setToken, clearToken, getStoredUser, setStoredUser } from '@/lib/api';

type UserRole = 'super_admin' | 'dept_admin' | 'citizen' | null;

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  department: string | null;
  is_verified: boolean;
}

interface AuthUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  session: any | null;
  profile: Profile | null;
  userRole: UserRole;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string, role: 'dept_admin' | 'citizen', department?: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  const loadUserFromToken = async () => {
    const token = getToken();
    const stored = getStoredUser();

    if (token && stored) {
      setUser({ id: stored.user_id, email: stored.email });
      setUserRole(stored.role as UserRole);
      setProfile({
        id: stored.user_id,
        user_id: stored.user_id,
        full_name: stored.full_name,
        email: stored.email,
        department: stored.department || null,
        is_verified: stored.is_verified !== false,
      });
      setSession({ access_token: token });

      // Verify token is still valid by fetching profile
      try {
        const me = await authAPI.me();
        setProfile(me);
      } catch {
        // Token expired, clear
        clearToken();
        setUser(null);
        setProfile(null);
        setUserRole(null);
        setSession(null);
      }
    }
    setLoading(false);
  };

  const refreshProfile = async () => {
    try {
      const me = await authAPI.me();
      setProfile(me);
    } catch {}
  };

  useEffect(() => {
    loadUserFromToken();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const data = await authAPI.login(email, password);
      setToken(data.access_token);
      setStoredUser({
        user_id: data.user_id,
        email: data.email,
        role: data.role,
        full_name: data.full_name,
        department: data.department,
        is_verified: data.is_verified,
      });
      setUser({ id: data.user_id, email: data.email });
      setUserRole(data.role as UserRole);
      setProfile({
        id: data.user_id,
        user_id: data.user_id,
        full_name: data.full_name,
        email: data.email,
        department: data.department || null,
        is_verified: data.is_verified,
      });
      setSession({ access_token: data.access_token });
      return { error: null };
    } catch (err: any) {
      return { error: new Error(err.message || 'Login failed') };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: 'dept_admin' | 'citizen',
    department?: string
  ) => {
    try {
      const data = await authAPI.signup(email, password, fullName, role, department);
      setToken(data.access_token);
      setStoredUser({
        user_id: data.user_id,
        email: data.email,
        role: data.role,
        full_name: data.full_name,
        department: data.department,
        is_verified: data.is_verified,
      });
      setUser({ id: data.user_id, email: data.email });
      setUserRole(data.role as UserRole);
      setProfile({
        id: data.user_id,
        user_id: data.user_id,
        full_name: data.full_name,
        email: data.email,
        department: data.department || null,
        is_verified: data.is_verified,
      });
      setSession({ access_token: data.access_token });
      return { error: null };
    } catch (err: any) {
      return { error: new Error(err.message || 'Signup failed') };
    }
  };

  const signOut = async () => {
    clearToken();
    setUser(null);
    setProfile(null);
    setUserRole(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, userRole, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
