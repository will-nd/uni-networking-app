/**
 * app/(tabs)/profile.tsx — Profile screen.
 *
 * Shows the user's name, university, role, and a sign-out button.
 * This is a good place to put account settings later.
 *
 * useAuth() gives us the user object and the logout() function.
 * logout() clears SecureStore and redirects to login (see AuthContext.tsx).
 */

import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../core/context/AuthContext';
import { colors, gradients, radius, spacing, typography, shadows } from '../../core/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  function confirmLogout() {
    Alert.alert(
      'Sign out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign out', style: 'destructive', onPress: logout },
      ]
    );
  }

  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : '?';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <LinearGradient
          colors={gradients.fab as any}
          style={styles.avatar}
        >
          <Text style={styles.avatarInitials}>{initials}</Text>
        </LinearGradient>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.universityBadge}>
          <Ionicons name="school-outline" size={13} color={colors.blue} />
          <Text style={styles.universityBadgeText}>{user?.university}</Text>
        </View>
      </View>

      {/* Info rows */}
      <View style={styles.infoCard}>
        <InfoRow icon="school-outline" label="University" value={user?.university ?? '—'} />
        <View style={styles.divider} />
        <InfoRow icon="person-outline" label="Role"
          value={user?.role === 'society_admin' ? 'Society Admin' : 'Student'} />
      </View>

      {/* Sign out */}
      <Pressable
        style={({ pressed }) => [styles.signOutBtn, pressed && { opacity: 0.8 }]}
        onPress={confirmLogout}
      >
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color={colors.ink3} />
      </View>
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing[5], paddingTop: spacing[5], paddingBottom: spacing[4] },
  title: { ...typography.display, color: colors.ink },

  avatarSection: { alignItems: 'center', paddingVertical: spacing[6] },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing[3],
    ...shadows.fab,
  },
  avatarInitials: { ...typography.display, color: '#fff' },
  name: { ...typography.h1, color: colors.ink, marginBottom: spacing[1] },
  email: { ...typography.body, color: colors.ink3, marginBottom: spacing[3] },
  universityBadge: {
    flexDirection: 'row', alignItems: 'center', gap: spacing[1],
    backgroundColor: '#EEF3FF', paddingHorizontal: spacing[3],
    paddingVertical: spacing[2], borderRadius: radius.full,
  },
  universityBadgeText: { ...typography.small, color: colors.blue, fontWeight: '600' },

  infoCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    marginHorizontal: spacing[5], marginBottom: spacing[4],
    ...shadows.card,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: spacing[4] },
  infoIcon: {
    width: 36, height: 36, borderRadius: radius.sm,
    backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center',
    marginRight: spacing[3],
  },
  infoLabel: { ...typography.tiny, color: colors.ink3, marginBottom: 2 },
  infoValue: { ...typography.body, color: colors.ink, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.line, marginHorizontal: spacing[4] },

  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing[2], marginHorizontal: spacing[5],
    paddingVertical: spacing[4], borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1.5, borderColor: '#FEE8E8',
    ...shadows.card,
  },
  signOutText: { ...typography.body, color: colors.danger, fontWeight: '700' },
});
