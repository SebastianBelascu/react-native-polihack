import { type LoginData, type RegisterData, type User } from '@/schemas/auth';
import { loginUser, registerUser } from '@/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export interface AuthState {
  user: User | null;
  authToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
}

export type { LoginData, RegisterData, User };

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export type { AuthContextType };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = '@auth_token';
const USER_DATA_KEY = '@user_data';
const ONBOARDING_KEY = '@onboarding_completed';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    authToken: null,
    isAuthenticated: false,
    isLoading: true,
    hasCompletedOnboarding: false,
  });

  useEffect(() => {
    checkExistingAuth();
  }, []);

  const checkExistingAuth = async () => {
    try {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      const userData = await AsyncStorage.getItem(USER_DATA_KEY);
      const onboardingCompleted = await AsyncStorage.getItem(ONBOARDING_KEY);

      if (token && userData) {
        const user = JSON.parse(userData);
        setAuthState({
          user,
          authToken: token,
          isAuthenticated: true,
          isLoading: false,
          hasCompletedOnboarding: onboardingCompleted === 'true',
        });
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
      }
    } catch (error) {
      console.error('Error checking auth:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const result = await loginUser(email, password);

      if (result.success) {
        const { accessToken, user } = result.data;
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, accessToken);
        await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));

        setAuthState({
          user,
          authToken: accessToken,
          isAuthenticated: true,
          isLoading: false,
          hasCompletedOnboarding: false,
        });

        return { success: true };
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: result.error };
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; error?: string }> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const { confirmPassword, ...registerData } = data;
      const result = await registerUser(registerData);

      if (result.success) {
        // After successful registration, automatically log in
        const loginResult = await loginUser(data.email, data.password);
        
        if (loginResult.success) {
          const { accessToken, user } = loginResult.data;
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, accessToken);
          await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));

          setAuthState({
            user,
            authToken: accessToken,
            isAuthenticated: true,
            isLoading: false,
            hasCompletedOnboarding: false,
          });

          return { success: true };
        } else {
          // Registration succeeded but login failed - user should manually log in
          setAuthState(prev => ({ ...prev, isLoading: false }));
          return { success: true };
        }
      } else {
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return { success: false, error: result.error };
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      await AsyncStorage.removeItem(USER_DATA_KEY);

      setAuthState({
        user: null,
        authToken: null,
        isAuthenticated: false,
        isLoading: false,
        hasCompletedOnboarding: false,
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setAuthState(prev => ({ ...prev, hasCompletedOnboarding: true }));
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  const value: AuthContextType = {
    ...authState,
    login,
    register,
    logout,
    completeOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

