/**
 * src/core/components/CardSheet.tsx
 *
 * Bottom-sheet modal for creating and editing pinboard cards.
 *
 * WHY NOT KeyboardAvoidingView?
 * KAV inside a transparent Modal on iOS miscalculates its own position on screen,
 * so it pushes the sheet too far up. Instead, we listen to raw keyboard events and
 * use Animated.Value to translate the sheet by the exact keyboard height reported
 * by the OS — perfectly synced with the keyboard's own animation.
 *
 * Props:
 *  visible     — whether the modal is shown
 *  token       — JWT for API calls
 *  initialCard — null → create mode, Card → edit mode
 *  onClose     — called when user dismisses without saving
 *  onSaved     — called with the created/updated card on success
 */

import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  Platform,
  Animated,
  Keyboard,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, CreateCardInput, cardService } from '../../services/cardService';
import {
  colors,
  cards as cardColors,
  radius,
  spacing,
  typography,
  shadows,
} from '../../theme';

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = ['General', 'Academic', 'Events', 'ACS', 'Accommodation'];
const COLOR_OPTIONS: Card['color'][] = [
  'blue',
  'pink',
  'sky',
  'gray',
  'yellow',
  'lavender',
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface CardSheetProps {
  visible: boolean;
  token: string;
  initialCard: Card | null; // null = add, Card = edit
  onClose: () => void;
  onSaved: (card: Card) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CardSheet({
  visible,
  token,
  initialCard,
  onClose,
  onSaved,
}: CardSheetProps) {
  const { top: topInset } = useSafeAreaInsets();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const isEditing = initialCard !== null;

  // ── Form state ──────────────────────────────────────────────────────────────
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [color, setColor] = useState<Card['color']>('blue');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sheetHeight, setSheetHeight] = useState(0);
  const screenHeight = Dimensions.get('window').height;

  // ── Keyboard animation ───────────────────────────────────────────────────────
  // sheetOffset drives a translateY on the whole sheet.
  // On keyboardWillShow we set it to -(keyboard height) to slide up.
  // On keyboardWillHide we reset it to 0.
  const sheetOffset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        // Clamp so the sheet's top edge never rises above the safe area,
        // otherwise a tall sheet gets pushed behind the status bar.
        const maxTranslate = Math.max(
          0,
          screenHeight - sheetHeight - topInset - 8
        );
        const translate = Math.min(e.endCoordinates.height, maxTranslate);
        Animated.timing(sheetOffset, {
          toValue: -translate,
          // Match the keyboard's own spring duration on iOS
          duration: Platform.OS === 'ios' ? e.duration : 200,
          useNativeDriver: true,
        }).start();
      }
    );
    const hide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      (e) => {
        Animated.timing(sheetOffset, {
          toValue: 0,
          duration: Platform.OS === 'ios' ? e.duration : 200,
          useNativeDriver: true,
        }).start();
      }
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [sheetOffset, topInset, sheetHeight, screenHeight]);

  // Reset position when sheet closes so next open starts flush to bottom
  useEffect(() => {
    if (!visible) sheetOffset.setValue(0);
  }, [visible, sheetOffset]);

  // Populate or reset fields every time the sheet opens
  useEffect(() => {
    if (visible) {
      setTitle(initialCard?.title ?? '');
      setDescription(initialCard?.description ?? '');
      setCategory(initialCard?.category ?? 'General');
      setColor(initialCard?.color ?? 'blue');
      setError(null);
    }
  }, [visible, initialCard]);

  // ── Save handler ─────────────────────────────────────────────────────────────
  async function handleSave() {
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const payload: Partial<CreateCardInput> = {
        title: title.trim(),
        description: description.trim(),
        category,
        color,
      };

      let saved: Card;
      if (isEditing) {
        const res = await cardService.updateCard(
          token,
          initialCard!._id,
          payload
        );
        saved = res.card;
      } else {
        const res = await cardService.createCard(
          token,
          payload as CreateCardInput
        );
        saved = res.card;
      }
      onSaved(saved);
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      {/* Semi-transparent backdrop — tap to dismiss */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
        <View style={styles.backdrop} />
      </Pressable>

      {/*
        position: absolute + bottom: 0 pins the sheet to the modal's bottom edge.
        translateY then lifts it by the keyboard height so the input stays visible.
      */}
      <Animated.View
        style={[
          styles.sheetWrapper,
          { transform: [{ translateY: sheetOffset }] },
        ]}
      >
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(bottomInset, spacing[5]) },
          ]}
          onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
        >
          {/* Handle + header */}
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              {isEditing ? 'Edit card' : 'New card'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink3} />
            </Pressable>
          </View>

          {/* Scrollable form body */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: spacing[2] }}
          >
            {/* Inline error banner */}
            {error && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            )}

            {/* Title */}
            <Text style={styles.sheetLabel}>Title</Text>
            <TextInput
              style={styles.sheetInput}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Essay deadline"
              placeholderTextColor={colors.ink4}
              autoFocus
              returnKeyType="next"
            />

            {/* Description */}
            <Text style={styles.sheetLabel}>Description (optional)</Text>
            <TextInput
              style={[styles.sheetInput, styles.sheetInputMulti]}
              value={description}
              onChangeText={setDescription}
              placeholder="Add more detail..."
              placeholderTextColor={colors.ink4}
              multiline
              numberOfLines={3}
            />

            {/* Category pills */}
            <Text style={styles.sheetLabel}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: spacing[4] }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={{ flexDirection: 'row', gap: spacing[2] }}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    style={[styles.pill, category === cat && styles.pillActive]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        category === cat && styles.pillTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Colour swatches */}
            <Text style={styles.sheetLabel}>Colour</Text>
            <View style={styles.colorRow}>
              {COLOR_OPTIONS.map((c) => (
                <Pressable
                  key={c}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: cardColors[c].bot },
                    color === c && styles.colorSwatchActive,
                  ]}
                  onPress={() => setColor(c)}
                />
              ))}
            </View>
          </ScrollView>

          {/* Save / Add button */}
          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { opacity: 0.85 },
            ]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>
                {isEditing ? 'Save changes' : 'Add card'}
              </Text>
            )}
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheetWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing[5],
    ...shadows.fab,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.line,
    alignSelf: 'center',
    marginBottom: spacing[5],
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  sheetTitle: { ...typography.h1, color: colors.ink },
  sheetLabel: {
    ...typography.small,
    color: colors.ink2,
    fontWeight: '600',
    marginBottom: spacing[2],
  },
  sheetInput: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.ink,
    backgroundColor: colors.bgSoft,
    marginBottom: spacing[4],
  },
  sheetInputMulti: { height: 80, textAlignVertical: 'top' },
  errorBanner: {
    backgroundColor: '#FEE8E8',
    borderRadius: radius.sm,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  errorBannerText: { ...typography.small, color: colors.danger },
  pill: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  pillActive: { backgroundColor: colors.violet, borderColor: colors.violet },
  pillText: { ...typography.small, color: colors.ink2 },
  pillTextActive: { color: '#fff', fontWeight: '700' },
  colorRow: { flexDirection: 'row', gap: spacing[3], marginBottom: spacing[5] },
  colorSwatch: { width: 32, height: 32, borderRadius: radius.full },
  colorSwatchActive: { borderWidth: 3, borderColor: colors.ink },
  primaryBtn: {
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
  },
  primaryBtnText: { ...typography.body, color: '#fff', fontWeight: '700' },
});
