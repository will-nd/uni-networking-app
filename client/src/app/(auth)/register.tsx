/**
 * app/(auth)/register.tsx — New account screen.
 *
 * This is very similar to login.tsx. Key differences:
 * - Four fields: firstName, lastName, email, password
 * - A hint below the email field explaining the domain requirement
 * - Calls authService.register() instead of authService.login()
 *
 * The server does the real domain check; this is just UI guidance.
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
} from 'react-native';
import { useState } from 'react';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../core/context/AuthContext';
import { authService } from '../../core/services/authService';
import {
  colors,
  gradients,
  radius,
  spacing,
  typography,
  shadows,
} from '../../core/theme';

// The universities currently supported, shown as a hint to the user.
const SUPPORTED_DOMAINS = 'nottingham.ac.uk · herts.ac.uk';

export default function RegisterScreen() {
  const { login } = useAuth();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper so we don't repeat setForm for every field
  const update = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function handleRegister() {
    const { firstName, lastName, email, password, confirmPassword } = form;

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      setError('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const { token, user } = await authService.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      await login(token, user);
    } catch (err: any) {
      setError(err.message ?? 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* ── Brand header ─────────────────────────────────────────────── */}
        <LinearGradient
          colors={gradients.primary as any}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.logoMark}>
            <Text style={styles.logoText}>◆</Text>
          </View>
          <Text style={styles.appName}>UNI_MATE</Text>
          <Text style={styles.tagline}>Join your university network</Text>
        </LinearGradient>

        {/* ── Form card ────────────────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create account</Text>
          <Text style={styles.cardSubtitle}>
            Sign up with your university email
          </Text>

          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Name row — first + last side by side */}
          <View style={styles.nameRow}>
            <View
              style={[styles.fieldGroup, { flex: 1, marginRight: spacing[3] }]}
            >
              <Text style={styles.label}>First name</Text>
              <TextInput
                style={styles.input}
                value={form.firstName}
                onChangeText={update('firstName')}
                placeholder="Alice"
                placeholderTextColor={colors.ink4}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <Text style={styles.label}>Last name</Text>
              <TextInput
                style={styles.input}
                value={form.lastName}
                onChangeText={update('lastName')}
                placeholder="Smith"
                placeholderTextColor={colors.ink4}
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>University email</Text>
            <TextInput
              style={styles.input}
              value={form.email}
              onChangeText={update('email')}
              placeholder="you@nottingham.ac.uk"
              placeholderTextColor={colors.ink4}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              returnKeyType="next"
            />
            {/* Inline hint — not an error, just guidance */}
            <Text style={styles.hint}>Supported: {SUPPORTED_DOMAINS}</Text>
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={form.password}
              onChangeText={update('password')}
              placeholder="Min. 6 characters"
              placeholderTextColor={colors.ink4}
              secureTextEntry
              autoComplete="new-password"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />
          </View>

          {/* Confirm password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirm password</Text>
            <TextInput
              style={styles.input}
              value={form.confirmPassword}
              onChangeText={update('confirmPassword')}
              placeholder="Re-enter your password"
              placeholderTextColor={colors.ink4}
              secureTextEntry
              autoComplete="new-password"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
            />
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.primaryBtnPressed,
            ]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Create account</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            {/*
             * router.back() would work here too, but Link is more declarative
             * and handles the case where the user deep-linked directly to register.
             */}
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={styles.footerLink}>Sign in</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
// Shared with login — in a real app you'd extract these to a shared stylesheet.

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },

  header: {
    paddingTop: 72,
    paddingBottom: 52,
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
  logoText: { fontSize: 28, color: '#fff' },
  appName: {
    ...typography.display,
    color: '#fff',
    letterSpacing: 2,
    marginBottom: spacing[2],
  },
  tagline: { ...typography.body, color: 'rgba(255,255,255,0.8)' },

  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: spacing[6],
    paddingTop: spacing[7],
    marginTop: -24,
    ...shadows.card,
  },
  cardTitle: { ...typography.h1, color: colors.ink, marginBottom: spacing[1] },
  cardSubtitle: {
    ...typography.body,
    color: colors.ink3,
    marginBottom: spacing[6],
  },

  errorBanner: {
    backgroundColor: '#FEE8E8',
    borderRadius: radius.sm,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  errorText: { ...typography.small, color: colors.danger },

  nameRow: { flexDirection: 'row' },

  fieldGroup: { marginBottom: spacing[4] },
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
  hint: { ...typography.tiny, color: colors.ink3, marginTop: spacing[2] },

  primaryBtn: {
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
    marginBottom: spacing[5],
  },
  primaryBtnPressed: { opacity: 0.85 },
  primaryBtnText: { ...typography.body, color: '#fff', fontWeight: '700' },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: { ...typography.small, color: colors.ink3 },
  footerLink: { ...typography.small, color: colors.blue, fontWeight: '700' },
});
