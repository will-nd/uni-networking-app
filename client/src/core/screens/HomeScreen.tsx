/**
 * src/core/screens/HomeScreen.tsx
 *
 * Home / Pinboard screen — owns all state and data-fetching.
 * Rendering is delegated to PinboardCard and CardSheet.
 *
 * State summary:
 *  cards         — the full list fetched from the API
 *  isLoading     — true during the initial fetch
 *  error         — non-null if the fetch failed
 *  activeTab     — 'board' | 'ground' segmented control
 *  activeCategory — selected category pill ('All', 'Academic', …)
 *  showSheet     — whether the add/edit modal is open
 *  sheetCard     — null = add mode, Card = edit mode
 */

import {
  View,
  Text,
  ScrollView,
  FlatList,
  Pressable,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { cardService, Card } from '../services/cardService';
import { PinboardCard, CARD_WIDTH } from '../components/PinboardCard';
import { CardSheet } from '../components/CardSheet';
import { colors, radius, spacing, typography, shadows } from '../theme';

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = ['All', 'Academic', 'Events', 'ACS', 'Accommodation', 'General'];

type BoardTab = 'board' | 'ground';

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const { user, token } = useAuth();

  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BoardTab>('board');
  const [activeCategory, setActiveCategory] = useState('All');

  // null = add new card, Card = edit that card
  const [sheetCard, setSheetCard] = useState<Card | null>(null);
  const [showSheet, setShowSheet] = useState(false);

  const firstName = user?.firstName ?? 'there';
  const university = user?.university ?? '';

  // ── Data fetching ────────────────────────────────────────────────────────────

  // useCallback so the function reference is stable — safe to put in a dep array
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

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  // ── Sheet helpers ────────────────────────────────────────────────────────────

  function openAddSheet() {
    setSheetCard(null);
    setShowSheet(true);
  }

  function openEditSheet(card: Card) {
    setSheetCard(card);
    setShowSheet(true);
  }

  // ── Card actions (optimistic updates) ────────────────────────────────────────

  // Optimistic update: flip done locally first, then confirm with the server.
  // If the server call fails we roll back so the UI stays consistent.
  async function toggleDone(card: Card) {
    if (!token) return;
    setCards((list) =>
      list.map((c) => (c._id === card._id ? { ...c, done: !c.done } : c))
    );
    try {
      await cardService.updateCard(token, card._id, { done: !card.done });
    } catch {
      // Roll back on failure
      setCards((list) =>
        list.map((c) => (c._id === card._id ? { ...c, done: card.done } : c))
      );
    }
  }

  // Optimistic delete: remove from list immediately, restore if API fails.
  async function dismissCard(card: Card) {
    if (!token) return;
    setCards((list) => list.filter((c) => c._id !== card._id));
    try {
      await cardService.deleteCard(token, card._id);
    } catch {
      setCards((list) => [card, ...list]);
      Alert.alert('Error', 'Could not delete card. Please try again.');
    }
  }

  // Called by CardSheet when a card is created or updated
  function onCardSaved(savedCard: Card) {
    setCards((list) => {
      const exists = list.some((c) => c._id === savedCard._id);
      if (exists)
        return list.map((c) => (c._id === savedCard._id ? savedCard : c));
      return [savedCard, ...list];
    });
    setShowSheet(false);
  }

  // ── Filtering ────────────────────────────────────────────────────────────────

  const visibleCards =
    activeCategory === 'All'
      ? cards
      : cards.filter((c) => c.category === activeCategory);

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
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}, {firstName} 👋
            </Text>
            <Text style={styles.university}>{university}</Text>
          </View>
          <View style={styles.pointsBadge}>
            <Ionicons name="trophy-outline" size={13} color="#fff" />
            <Text style={styles.pointsText}>245 pts</Text>
          </View>
        </View>

        {/* ── Segmented tab (Board / Ground) ── */}
        <View style={styles.segmentedTab}>
          {(['board', 'ground'] as BoardTab[]).map((tab) => (
            <Pressable
              key={tab}
              style={[styles.segment, activeTab === tab && styles.segmentActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeTab === tab && styles.segmentTextActive,
                ]}
              >
                {tab === 'board' ? 'On the Board' : 'Around the Ground'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ── Category pills ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
          style={styles.pillsScroll}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[styles.pill, activeCategory === cat && styles.pillActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text
                style={[
                  styles.pillText,
                  activeCategory === cat && styles.pillTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* ── Card list ── */}
        {isLoading ? (
          <ActivityIndicator
            color={colors.blue}
            style={{ marginTop: spacing[7] }}
          />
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
            keyExtractor={(item) => item._id}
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
                onEdit={() => openEditSheet(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons
                  name="clipboard-outline"
                  size={40}
                  color={colors.ink4}
                />
                <Text style={styles.emptyText}>No cards yet.</Text>
                <Text style={styles.emptySub}>Tap + to add your first card.</Text>
              </View>
            }
          />
        )}
      </ScrollView>

      {/* ── FAB ── */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
        onPress={openAddSheet}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>

      {/* ── Add / Edit sheet ── */}
      <CardSheet
        visible={showSheet}
        token={token!}
        initialCard={sheetCard}
        onClose={() => setShowSheet(false)}
        onSaved={onCardSaved}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 100 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[5],
    paddingBottom: spacing[5],
  },
  greeting: { ...typography.h1, color: colors.ink },
  university: { ...typography.small, color: colors.ink3, marginTop: 2 },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.violet,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  pointsText: { ...typography.tiny, color: '#fff' },

  segmentedTab: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    marginHorizontal: spacing[5],
    padding: 4,
    marginBottom: spacing[4],
    ...shadows.card,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: radius.full,
    alignItems: 'center',
  },
  segmentActive: { backgroundColor: colors.violet },
  segmentText: { ...typography.small, color: colors.ink3 },
  segmentTextActive: { color: '#fff', fontWeight: '700' },

  pillsScroll: { marginBottom: spacing[5] },
  pillsRow: { paddingHorizontal: spacing[5], gap: spacing[2] },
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

  cardsRow: {
    paddingHorizontal: spacing[5],
    gap: spacing[3],
    paddingBottom: spacing[3],
  },

  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 108 : 80,
    right: spacing[5],
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },

  errorState: { alignItems: 'center', paddingVertical: spacing[8] },
  errorText: {
    ...typography.body,
    color: colors.danger,
    marginBottom: spacing[3],
  },
  retryBtn: {
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    backgroundColor: colors.blue,
    borderRadius: radius.md,
  },
  retryText: { ...typography.small, color: '#fff', fontWeight: '700' },

  empty: {
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[5],
    alignItems: 'center',
    gap: spacing[3],
  },
  emptyText: { ...typography.h2, color: colors.ink2 },
  emptySub: { ...typography.body, color: colors.ink3 },
});
