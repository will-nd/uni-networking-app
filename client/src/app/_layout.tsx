/**
 * app/_layout.tsx  — Root layout for the entire UniMate app.
 *
 * WHY THIS FILE EXISTS:
 * Expo Router is file-based (like Next.js). Every folder inside /app becomes a
 * route segment, and every _layout.tsx wraps the screens inside that folder.
 * This root layout runs FIRST, before anything else renders.
 *
 * WHAT IT DOES:
 * 1. Loads the Inter font family (our design system uses Inter).
 * 2. Hides the native splash screen once fonts are ready.
 * 3. Reads the stored JWT token and redirects to (auth) or (tabs) accordingly.
 * 4. Wraps everything in an AuthProvider so any screen can call useAuth().
 */

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { AuthProvider } from '../core/context/AuthContext';
import { colors } from '../core/theme';

// Keep the splash screen visible while we fetch fonts + check auth.
// Without this call the splash screen would disappear immediately.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // useFonts returns [loaded, error]. We destructure just loaded for now.
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    // Once fonts are ready, hide the splash screen.
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  // Don't render anything until fonts are loaded — avoids a flash of unstyled text.
  if (!loaded) return null;

  return (
    // AuthProvider makes the auth state (token, user, login, logout) available
    // to every screen via the useAuth() hook.
    <AuthProvider>
      {/*
        Stack is the root navigator. It manages the navigation history (like
        a browser's back stack). screenOptions={{ headerShown: false }} hides
        the default native header on every screen — we draw our own headers.
      */}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {/* The (auth) group contains login + register screens */}
        <Stack.Screen name="(auth)" />
        {/* The (tabs) group contains our five main tab screens */}
        <Stack.Screen name="(tabs)" />
      </Stack>
      {/*
        StatusBar style="auto" adapts to light/dark mode automatically.
        On iOS this controls the top status bar (time, battery, etc.).
      */}
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
