/**
 * src/app/(tabs)/index.tsx — Home / Pinboard screen.
 *
 * Changes from the mock version:
 * - Fetches real cards from the API on mount using cardService
 * - Toggle done and delete call the API, then update local state
 * - FAB opens an "Add card" bottom sheet (Modal)
 * - Loading and error states handled
 */

import {
  View,
  Text,
  ScrollView,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
  Platform,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../core/context/AuthContext';
import { cardService, Card } from '../../core/services/cardService';
import { colors, cards as cardColors, radius, spacing, typography, shadows } from '../../core/theme';

// ─── Constants ────────────────────────────────────────────────────────────────

const CARD_WIDTH = Dimensions.get('window').width * 0.72;
const CATEGORIES = ['All', 'Academic', 'Events', 'ACS', 'Accommodation', 'General'];
const COLOR_OPTIONS: Card['color'][] = ['blue', 'pink', 'sky', 'gray', 'yellow', 'lavender'];

type BoardTab = 'board' | 'ground';

// ─── Home screen ──────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const { user, token } = useAuth();

  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BoardTab>('board');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showAddSheet, setShowAddSheet] = useState(false);

  const firstName = user?.firstName ?? 'there';
  const university = user?.university ?? '';

  // ── Fetch cards ─────────────────────────────────────────────────────────────

  const fetchCards = useCallback(async () => {
    if (!token) return;
    try {
      setError(null);
      const { cards } = await cardService.getCards(token);
      setCards(cards);
    } catch (err: any) {
      setError(err.message ?? 'Failed to load cards');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchCards(); }, [fetchCards]);

  // ── Actions ──────────────────────────────────────────────────────────────────

  async function toggleDone(card: Card) {
    if (!token) return;
    // Optimistic update — update UI immediately, sync with server after
    setCards(list => list.map(c => c._id === card._id ? { ...c, done: !c.done } : c));
    try {
      await cardService.updateCard(token, card._id, { done: !card.done });
    } catch {
      // Revert on failure
      setCards(list => list.map(c => c._id === card._id ? { ...c, done: card.done } : c));
    }
  }

  async function dismissCard(card: Card) {
    if (!token) return;
    setCards(list => list.filter(c => c._id !== card._id));
    try {
      await cardService.deleteCard(token, card._id);
    } catch {
      setCards(list => [card, ...list]);
      Alert.alert('Error', 'Could not delete card. Please try again.');
    }
  }

  function onCardAdded(newCard: Card) {
    setCards(list => [newCard, ...list]);
    setShowAddSheet(false);
  }

  // ── Filtering ────────────────────────────────────────────────────────────────

  const visibleCards = activeCategory === 'All'
    ? cards
    : cards.filter(c => c.category === activeCategory);

  // ── Greeting ─────────────────────────────────────────────────────────────────

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}, {firstName} 👋</Text>
            <Text style={styles.university}>{university}</Text>
          </View>
          <View style={styles.pointsBadge}>
            <Ionicons name="trophy-outline" size={13} color="#fff" />
            <Text style={styles.pointsText}>245 pts</Text>
          </View>
        </View>

        {/* Segmented tab */}
        <View style={styles.segmentedTab}>
          <Pressable
            style={[styles.segment, activeTab === 'board' && styles.segmentActive]}
            onPress={() => setActiveTab('board')}
          >
            <Text style={[styles.segmentText, activeTab === 'board' && styles.segmentTextActive]}>
              On the Board
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segment, activeTab === 'ground' && styles.segmentActive]}
            onPress={() => setActiveTab('ground')}
          >
            <Text style={[styles.segmentText, activeTab === 'ground' && styles.segmentTextActive]}>
              Around the Ground
            </Text>
          </Pressable>
        </View>

        {/* Category pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
          style={styles.pillsScroll}
        >
          {CATEGORIES.map(cat => (
            <Pressable
              key={cat}
              style={[styles.pill, activeCategory === cat && styles.pillActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.pillText, activeCategory === cat && styles.pillTextActive]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Cards */}
        {isLoading ? (
          <ActivityIndicator color={colors.blue} style={{ marginTop: spacing[7] }} />
        ) : error ? (
          <View style={styles.errorState}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={fetchCards} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={visibleCards}
            keyExtractor={item => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardsRow}
            snapToInterval={CARD_WIDTH + spacing[3]}
            decelerationRate="fast"
            renderItem={({ item }) => (
              <PinboardCard
                card={item}
                onToggleDone={() => toggleDone(item)}
                onDismiss={() => dismissCard(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="clipboard-outline" size={40} color={colors.ink4} />
                <Text style={styles.emptyText}>No cards yet.</Text>
                <Text style={styles.emptySub}>Tap + to add your first card.</Text>
              </View>
            }
          />
        )}
      </ScrollView>

      {/* FAB */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
        onPress={() => setShowAddSheet(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>

      {/* Add card bottom sheet */}
      <AddCardSheet
        visible={showAddSheet}
        token={token!}
        onClose={() => setShowAddSheet(false)}
        onAdded={onCardAdded}
      />
    </SafeAreaView>
  );
}

// ─── PinboardCard ─────────────────────────────────────────────────────────────

interface PinboardCardProps {
  card: Card;
  onToggleDone: () => void;
  onDismiss: () => void;
}

function PinboardCard({ card, onToggleDone, onDismiss }: PinboardCardProps) {
  const palette = cardColors[card.color as keyof typeof cardColors] ?? cardColors.blue;

  function formatDatetime(iso: string | null) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
      + ' · '
      + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <View style={[styles.card, { width: CARD_WIDTH }]}>
      <View style={[styles.pin, { backgroundColor: palette.pin }]} />
      <View style={[styles.cardBody, { backgroundColor: palette.top }]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons name={card.icon as any} size={16} color={colors.ink} style={{ marginRight: 6 }} />
            <Text style={[styles.cardTitle, card.done && styles.cardTitleDone]} numberOfLines={1}>
              {card.title}
            </Text>
          </View>
          <View style={styles.cardActions}>
            <Pressable onPress={onToggleDone} hitSlop={8}>
              <Ionicons
                name={card.done ? 'checkmark-circle' : 'checkmark-circle-outline'}
                size={18}
                color={card.done ? colors.success : colors.ink3}
              />
            </Pressable>
            <Pressable onPress={onDismiss} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.ink3} />
            </Pressable>
          </View>
        </View>
        {card.description ? (
          <Text style={styles.cardDesc} numberOfLines={2}>{card.description}</Text>
        ) : null}
        <View style={styles.cardFooter}>
          <Text style={styles.cardDatetime}>{formatDatetime(card.datetime)}</Text>
          <View style={[styles.categoryChip, { backgroundColor: 'rgba(255,255,255,0.55)' }]}>
            <Text style={[styles.categoryChipText, { color: palette.chipText }]}>
              {card.category}
            </Text>
          </View>
        </View>
      </View>
      <View style={[styles.cardBar, { backgroundColor: palette.bot }]} />
    </View>
  );
}

// ─── AddCardSheet ─────────────────────────────────────────────────────────────

interface AddCardSheetProps {
  visible: boolean;
  token: string;
  onClose: () => void;
  onAdded: (card: Card) => void;
}

function AddCardSheet({ visible, token, onClose, onAdded }: AddCardSheetProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [color, setColor] = useState<Card['color']>('blue');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setTitle('');
    setDescription('');
    setCategory('General');
    setColor('blue');
    setError(null);
  }

  async function handleAdd() {
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const { card } = await cardService.createCard(token, {
        title: title.trim(),
        description: description.trim(),
        category,
        color,
      });
      reset();
      onAdded(card);
    } catch (err: any) {
      setError(err.message ?? 'Failed to create card');
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <Pressable style={styles.backdrop} onPress={handleClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.sheetWrapper}
      >
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>New card</Text>
            <Pressable onPress={handleClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.ink3} />
            </Pressable>
          </View>

          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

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

          <Text style={styles.sheetLabel}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing[4] }}>
            <View style={{ flexDirection: 'row', gap: spacing[2] }}>
              {['General', 'Academic', 'Events', 'ACS', 'Accommodation'].map(cat => (
                <Pressable
                  key={cat}
                  style={[styles.pill, category === cat && styles.pillActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.pillText, category === cat && styles.pillTextActive]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.sheetLabel}>Colour</Text>
          <View style={styles.colorRow}>
            {COLOR_OPTIONS.map(c => (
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

          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
            onPress={handleAdd}
            disabled={isLoading}
          >
            {isLoading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.primaryBtnText}>Add card</Text>
            }
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 100 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: spacing[5], paddingTop: spacing[5], paddingBottom: spacing[5],
  },
  greeting: { ...typography.h1, color: colors.ink },
  university: { ...typography.small, color: colors.ink3, marginTop: 2 },
  pointsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.violet, paddingHorizontal: 10,
    paddingVertical: 6, borderRadius: radius.full,
  },
  pointsText: { ...typography.tiny, color: '#fff' },

  segmentedTab: {
    flexDirection: 'row', backgroundColor: colors.surface,
    borderRadius: radius.full, marginHorizontal: spacing[5],
    padding: 4, marginBottom: spacing[4], ...shadows.card,
  },
  segment: { flex: 1, paddingVertical: spacing[3], borderRadius: radius.full, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.violet },
  segmentText: { ...typography.small, color: colors.ink3 },
  segmentTextActive: { color: '#fff', fontWeight: '700' },

  pillsScroll: { marginBottom: spacing[5] },
  pillsRow: { paddingHorizontal: spacing[5], gap: spacing[2] },
  pill: {
    paddingHorizontal: spacing[4], paddingVertical: spacing[2],
    borderRadius: radius.full, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.line,
  },
  pillActive: { backgroundColor: colors.violet, borderColor: colors.violet },
  pillText: { ...typography.small, color: colors.ink2 },
  pillTextActive: { color: '#fff', fontWeight: '700' },

  cardsRow: { paddingHorizontal: spacing[5], gap: spacing[3], paddingBottom: spacing[3] },
  card: { borderRadius: radius.xl, overflow: 'hidden', ...shadows.card, position: 'relative' },
  pin: {
    width: 14, height: 14, borderRadius: radius.full,
    position: 'absolute', top: -4, left: '50%', zIndex: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 3, elevation: 4,
  },
  cardBody: { padding: spacing[4], paddingTop: spacing[5] },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: spacing[3],
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cardTitle: { ...typography.h2, color: colors.ink, flex: 1 },
  cardTitleDone: { textDecorationLine: 'line-through', color: colors.ink3 },
  cardActions: { flexDirection: 'row', gap: spacing[2], marginLeft: spacing[2] },
  cardDesc: { ...typography.body, color: colors.ink2, marginBottom: spacing[4] },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDatetime: { ...typography.small, color: colors.ink2 },
  categoryChip: { paddingHorizontal: spacing[3], paddingVertical: 4, borderRadius: radius.full },
  categoryChipText: { ...typography.tiny, fontWeight: '700' },
  cardBar: { height: 8 },

  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 108 : 80,
    right: spacing[5],
    width: 56, height: 56, borderRadius: radius.full,
    backgroundColor: colors.violet,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.fab,
  },

  errorState: { alignItems: 'center', paddingVertical: spacing[8] },
  errorText: { ...typography.body, color: colors.danger, marginBottom: spacing[3] },
  retryBtn: {
    paddingHorizontal: spacing[5], paddingVertical: spacing[3],
    backgroundColor: colors.blue, borderRadius: radius.md,
  },
  retryText: { ...typography.small, color: '#fff', fontWeight: '700' },

  empty: { paddingVertical: spacing[8], paddingHorizontal: spacing[5], alignItems: 'center', gap: spacing[3] },
  emptyText: { ...typography.h2, color: colors.ink2 },
  emptySub: { ...typography.body, color: colors.ink3 },

  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheetWrapper: { justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing[5], paddingBottom: Platform.OS === 'ios' ? 40 : spacing[5],
    ...shadows.fab,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: colors.line, alignSelf: 'center', marginBottom: spacing[5],
  },
  sheetHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: spacing[5],
  },
  sheetTitle: { ...typography.h1, color: colors.ink },
  sheetLabel: { ...typography.small, color: colors.ink2, fontWeight: '600', marginBottom: spacing[2] },
  sheetInput: {
    borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md,
    paddingHorizontal: spacing[4], paddingVertical: spacing[3],
    ...typography.body, color: colors.ink, backgroundColor: colors.bgSoft,
    marginBottom: spacing[4],
  },
  sheetInputMulti: { height: 80, textAlignVertical: 'top' },
  errorBanner: { backgroundColor: '#FEE8E8', borderRadius: radius.sm, padding: spacing[3], marginBottom: spacing[4] },
  errorBannerText: { ...typography.small, color: colors.danger },
  colorRow: { flexDirection: 'row', gap: spacing[3], marginBottom: spacing[5] },
  colorSwatch: { width: 32, height: 32, borderRadius: radius.full },
  colorSwatchActive: { borderWidth: 3, borderColor: colors.ink },
  primaryBtn: {
    backgroundColor: colors.blue, borderRadius: radius.md,
    paddingVertical: spacing[4], alignItems: 'center',
  },
  primaryBtnText: { ...typography.body, color: '#fff', fontWeight: '700' },
});
