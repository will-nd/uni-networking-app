/**
 * app/(auth)/_layout.tsx
 *
 * The parentheses in (auth) mean this is a "route group" — Expo Router uses it
 * to organise screens without adding (auth) to the URL. So the login screen is
 * accessible at /login, not /auth/login.
 *
 * This layout wraps the two auth screens in a Stack navigator.
 * Stack means you can push from login → register and back-swipe to return.
 */

import { Stack } from 'expo-router';
import { colors } from '../../core/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        // Match our design system background so there's no flash
        contentStyle: { backgroundColor: colors.bg },
        // On iOS, this gives the "card" slide-up animation on push
        animation: 'slide_from_right',
      }}
    />
  );
}
