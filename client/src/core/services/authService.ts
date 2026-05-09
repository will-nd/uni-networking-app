/**
 * core/services/authService.ts
 *
 * WHY A SERVICE FILE?
 * Putting fetch() calls directly in screens makes them hard to test and reuse.
 * A service file is just a plain module that handles the HTTP layer. Screens
 * import what they need without caring about URLs or headers.
 *
 * BASE URL:
 * On a physical device, 'localhost' refers to the device itself, not your Mac.
 * Use your Mac's local network IP (e.g. 192.168.1.x) when testing on a real device.
 * On the iOS Simulator, localhost works fine.
 * We'll use an environment variable so you can switch without changing source code.
 */

import { AuthUser } from '../context/AuthContext';

// Expo exposes variables prefixed with EXPO_PUBLIC_ to client code.
// Set this in a .env file at the root of your /client directory.
// e.g. EXPO_PUBLIC_API_URL=http://192.168.1.50:3000
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// ─── Shared helper ────────────────────────────────────────────────────────────

/**
 * Makes a POST request with a JSON body and throws a friendly Error on failure.
 * Returns the parsed JSON body on success.
 */
async function post<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    // The server sends { message: '...' } on errors — throw that as the error message.
    throw new Error(data.message ?? 'Something went wrong');
  }

  return data as T;
}

// ─── Response types ───────────────────────────────────────────────────────────

interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

// ─── Auth endpoints ───────────────────────────────────────────────────────────

export const authService = {
  /**
   * Register a new student account.
   * Requires a university email (nottingham.ac.uk or herts.ac.uk).
   */
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => post<AuthResponse>('/api/auth/register', data),

  /**
   * Log in with email + password.
   * Returns a JWT token valid for 7 days.
   */
  login: (data: { email: string; password: string }) =>
    post<AuthResponse>('/api/auth/login', data),
};
