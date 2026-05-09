/**
 * app/(tabs)/chat.tsx — Chat screen placeholder.
 * This will be built out with Socket.IO real-time messaging.
 */

import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../core/theme';

export default function ChatScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Chat</Text>
      </View>
      <View style={styles.placeholder}>
        <Ionicons name="chatbubbles-outline" size={48} color={colors.ink4} />
        <Text style={styles.placeholderText}>Chat coming soon</Text>
        <Text style={styles.placeholderSub}>Real-time messaging with classmates</Text>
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
