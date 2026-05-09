/**
 * app/(tabs)/events.tsx — Events screen placeholder.
 * Replace this with the real events list when building that feature.
 */

import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../core/theme';

export default function EventsScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Events</Text>
      </View>
      <View style={styles.placeholder}>
        <Ionicons name="calendar-outline" size={48} color={colors.ink4} />
        <Text style={styles.placeholderText}>Events coming soon</Text>
        <Text style={styles.placeholderSub}>Discover what's happening on campus</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing[5], paddingTop: spacing[5], paddingBottom: spacing[4] },
  title: { ...typography.display, color: colors.ink },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[3] },
  placeholderText: { ...typography.h2, color: colors.ink2 },
  placeholderSub: { ...typography.body, color: colors.ink3 },
});
