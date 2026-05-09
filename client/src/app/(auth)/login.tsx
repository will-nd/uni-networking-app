/**
 * app/(auth)/login.tsx — The sign-in screen.
 *
 * UI CONCEPTS FOR REACT NATIVE (vs web):
 * - View = <div>       Text = <p>/<span>     TextInput = <input>
 * - Pressable = <button>  ScrollView = overflow: scroll on a div
 * - StyleSheet.create() compiles styles at startup — faster than inline objects.
 * - KeyboardAvoidingView shifts content up when the software keyboard opens,
 *   so the focused TextInput is never hidden behind the keyboard.
 *
 * LAYOUT:
 * - LinearGradient header (brand colours) with the logo and tagline
 * - White card body sliding up over the gradient
 * - Email + Password inputs, Sign In button, link to Register
 */

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useState } from 'react';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../core/context/AuthContext';
import { authService } from '../../core/services/authService';
import { colors, gradients, radius, spacing, typography, shadows } from '../../core/theme';

export default function LoginScreen() {
  const { login } = useAuth();

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin() {
    // Basic client-side validation before hitting the network
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const { token, user } = await authService.login({ email: email.trim().toLowerCase(), password });
      // login() stores the token and redirects to (tabs) automatically
      await login(token, user);
    } catch (err: any) {
      setError(err.message ?? 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    /*
     * KeyboardAvoidingView + behavior="padding" is the standard RN pattern
     * for keeping inputs visible when the software keyboard opens.
     * behavior differs by platform: 'padding' works on iOS, 'height' on Android.
     */
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"  // Tap outside input dismisses keyboard
        bounces={false}
      >
        {/* ── Brand header ────────────────────────────────────────────── */}
        <LinearGradient
          colors={gradients.primary as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          {/* Logo mark — simplified four-square SVG as text for now */}
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>◆</Text>
          </View>
          <Text style={styles.appName}>UNI_MATE</Text>
          <Text style={styles.tagline}>Your university, connected.</Text>
        </LinearGradient>

        {/* ── Form card ───────────────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSubtitle}>Sign in with your university email</Text>

          {/* Error banner */}
          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Email input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>University email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@nottingham.ac.uk"
              placeholderTextColor={colors.ink4}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              returnKeyType="next"     // Shows "Next" on the keyboard instead of "Return"
            />
          </View>

          {/* Password input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.ink4}
              secureTextEntry            // Masks the password
              autoComplete="current-password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}  // Submit on keyboard "Done"
            />
          </View>

          {/* Sign in button */}
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Sign in</Text>
            )}
          </Pressable>

          {/* Register link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            {/*
             * Link from expo-router renders a touchable that navigates declaratively.
             * href="/(auth)/register" pushes the register screen onto the Stack.
             */}
            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text style={styles.footerLink}>Sign up</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,                      // flex: 1 = fill all available height (like height: 100%)
    backgroundColor: colors.bg,
  },
  scroll: {
    flexGrow: 1,                  // flexGrow lets ScrollView expand to fill height
  },

  // Header
  header: {
    paddingTop: 80,               // Extra top padding for the status bar (safe area)
    paddingBottom: 60,
    paddingHorizontal: spacing[6],
    alignItems: 'center',
  },
  logoMark: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[3],
  },
  logoText: {
    fontSize: 28,
    color: '#fff',
  },
  appName: {
    ...typography.display,
    color: '#fff',
    letterSpacing: 2,
    marginBottom: spacing[2],
  },
  tagline: {
    ...typography.body,
    color: 'rgba(255,255,255,0.8)',
  },

  // Form card
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,      // Rounded top corners slide up over the gradient
    borderTopRightRadius: 28,
    padding: spacing[6],
    paddingTop: spacing[7],
    marginTop: -24,               // Overlap the header slightly
    ...shadows.card,
  },
  cardTitle: {
    ...typography.h1,
    color: colors.ink,
    marginBottom: spacing[1],
  },
  cardSubtitle: {
    ...typography.body,
    color: colors.ink3,
    marginBottom: spacing[6],
  },

  // Error
  errorBanner: {
    backgroundColor: '#FEE8E8',
    borderRadius: radius.sm,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  errorText: {
    ...typography.small,
    color: colors.danger,
  },

  // Inputs
  fieldGroup: {
    marginBottom: spacing[4],
  },
  label: {
    ...typography.small,
    color: colors.ink2,
    marginBottom: spacing[2],
    fontWeight: '600',
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.ink,
    backgroundColor: colors.bgSoft,
  },

  // Primary button — gradient is tricky inside StyleSheet so we use backgroundColor
  // and will layer a LinearGradient Pressable in the full version
  primaryBtn: {
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
    marginBottom: spacing[5],
  },
  primaryBtnPressed: {
    opacity: 0.85,
  },
  primaryBtnText: {
    ...typography.body,
    color: '#fff',
    fontWeight: '700',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    ...typography.small,
    color: colors.ink3,
  },
  footerLink: {
    ...typography.small,
    color: colors.blue,
    fontWeight: '700',
  },
});
