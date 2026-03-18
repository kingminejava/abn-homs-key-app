import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { trpc } from './trpc';

export interface ActiveCode {
  code: string;
  activatedAt: number;
  expiresAt: number;
}

interface AuthContextType {
  isAuthenticated: boolean;
  activeCode: ActiveCode | null;
  authenticate: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
  getTimeRemaining: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'abn_homs_active_code';

type AuthAction = 
  | { type: 'SET_AUTHENTICATED'; payload: ActiveCode }
  | { type: 'LOGOUT' };

interface AuthState {
  isAuthenticated: boolean;
  activeCode: ActiveCode | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  activeCode: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_AUTHENTICATED':
      return {
        isAuthenticated: true,
        activeCode: action.payload,
      };
    case 'LOGOUT':
      return {
        isAuthenticated: false,
        activeCode: null,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Load saved code on mount
  useEffect(() => {
    const loadSavedCode = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const code = JSON.parse(saved) as ActiveCode;
          const now = Date.now();
          
          if (code.expiresAt > now) {
            dispatch({ type: 'SET_AUTHENTICATED', payload: code });
          } else {
            await AsyncStorage.removeItem(STORAGE_KEY);
          }
        }
      } catch (error) {
        console.error('Error loading saved code:', error);
      }
    };

    loadSavedCode();
  }, []);

  const authenticate = async (code: string): Promise<boolean> => {
    try {
      // Validate code format (6 digits)
      if (!/^\d{6}$/.test(code)) {
        console.log('Invalid code format');
        return false;
      }

      // Use direct fetch with proper URL encoding for query procedures
      try {
        const serverUrl = typeof window !== 'undefined' && window.location 
          ? window.location.origin.replace(/8081/, '3000')
          : 'http://localhost:3000';
        const validateUrl = `${serverUrl}/api/trpc/codes.validateCode?input=${encodeURIComponent(JSON.stringify({ json: { code } }))}`;
        
        const response = await fetch(validateUrl, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        });

        if (!response.ok) {
          console.error('Server validation failed:', response.statusText);
          return false;
        }

        const data = await response.json();
        console.log('Validation response:', data);
        
        const result = data.result?.data?.json;

        if (result && result.valid) {
          // Mark code as used on server (POST request for mutation procedure)
          try {
            const serverUrl = typeof window !== 'undefined' && window.location 
              ? window.location.origin.replace(/8081/, '3000')
              : 'http://localhost:3000';
            const useResponse = await fetch(`${serverUrl}/api/trpc/codes.useCode`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                json: { code },
              }),
              credentials: 'include',
            });

            const useData = await useResponse.json();
            console.log('Use code response:', useData);
          } catch (error) {
            console.error('Error marking code as used:', error);
          }

          const now = Date.now();
          const expiresAt = now + 7 * 24 * 60 * 60 * 1000; // 7 days
          
          const activeCode: ActiveCode = {
            code,
            activatedAt: now,
            expiresAt,
          };

          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(activeCode));
          dispatch({ type: 'SET_AUTHENTICATED', payload: activeCode });
          return true;
        } else {
          console.log('Code validation failed:', result);
        }
      } catch (error) {
        console.error('Error validating code with server:', error);
      }

      return false;
    } catch (error) {
      console.error('Authentication error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getTimeRemaining = (): string | null => {
    if (!state.activeCode) return null;

    const now = Date.now();
    const remaining = state.activeCode.expiresAt - now;

    if (remaining <= 0) {
      return null;
    }

    const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
    const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));

    return `${days}d ${hours}h ${minutes}m`;
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: state.isAuthenticated, activeCode: state.activeCode, authenticate, logout, getTimeRemaining }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
