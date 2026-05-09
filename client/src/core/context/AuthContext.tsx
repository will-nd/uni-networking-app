/**
 * core/context/AuthContext.tsx
 *
 * WHY CONTEXT?
 * React Context is a way to share data across the component tree without
 * passing props down manually at every level ("prop drilling"). Once we wrap
 * the app in <AuthProvider>, any screen can call useAuth() to get the user.
 *
 * HOW AUTH WORKS IN THIS APP:
 * 1. User logs in → server returns a JWT token + user object.
 * 2. We store the token in SecureStore (encrypted on-device storage).
 * 3. On every app launch, we read the token from SecureStore.
 * 4. If the token exists (and is not expired), we skip the login screen.
 * 5. When the user logs out, we delete the token from SecureStore.
 *
 * SecureStore vs AsyncStorage:
 * AsyncStorage = plain key-value, not encrypted (fine for preferences).
 * SecureStore = encrypted key-value backed by Keychain (iOS) / Keystore (Android).
 * Always use SecureStore for tokens / sensitive data.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  university: string;
  role: 'student' | 'society_admin';
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;           // true while reading SecureStore on startup
}

interface AuthContextValue extends AuthState {
  login: (token: string, user: AuthUser) => Promise<void>;
  logout: () => Promise<void>;
}

// ─── Context ──────────────────────────────────────────────────────────────────

// createContext requires a default value. We use null and handle it in useAuth().
const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'unimate_jwt';

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
  });

  // On mount: read the stored token. This runs once when the app launches.
  useEffect(() => {
    async function loadToken() {
      try {
        const stored = await SecureStore.getItemAsync(TOKEN_KEY);
        if (stored) {
          // We stored token|userJSON together so we can restore both.
          const [token, userJson] = stored.split('|||');
          const user: AuthUser = JSON.parse(userJson);
          setState({ user, token, isLoading: false });
        } else {
          setState(s => ({ ...s, isLoading: false }));
        }
      } catch {
        // If anything goes wrong reading storage, treat as logged out.
        setState(s => ({ ...s, isLoading: false }));
      }
    }
    loadToken();
  }, []);

  // After isLoading resolves, redirect to the right place.
  // We do this in a separate effect so the navigator is mounted first.
  useEffect(() => {
    if (state.isLoading) return;

    if (state.token) {
      // Authenticated → go to the tabs (main app)
      router.replace('/(tabs)');
    } else {
      // Not authenticated → go to login
      router.replace('/(auth)/login');
    }
  }, [state.isLoading, state.token]);

  // Called by the Login and Register screens when the server returns a token.
  async function login(token: string, user: AuthUser) {
    // Store token + user together, separated by a delimiter unlikely to appear in JWTs.
    await SecureStore.setItemAsync(TOKEN_KEY, `${token}|||${JSON.stringify(user)}`);
    setState({ user, token, isLoading: false });
    router.replace('/(tabs)');
  }

  // Called by the Profile screen's sign-out button.
  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setState({ user: null, token: null, isLoading: false });
    router.replace('/(auth)/login');
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useAuth() — call this in any screen to access auth state and helpers.
 *
 * Example:
 *   const { user, logout } = useAuth();
 *   console.log(user.firstName); // "Alice"
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
