/**
 * app/(tabs)/index.tsx — Home / Pinboard screen.
 *
 * This is the main dashboard. It implements the design from the Figma screenshots:
 *
 * ┌─────────────────────────────────────┐
 * │  Good morning, Alice 👋              │  Greeting header
 * │  University of Nottingham           │
 * │                                     │
 * │  [On the Board] [Around the Ground] │  Segmented tab
 * │                                     │
 * │  [All] [Academic] [Events] [ACS]    │  Category pills (horizontal scroll)
 * │                                     │
 * │  ┌──────────┐ ┌──────────┐ ┌──────┐│  Pinboard cards (horizontal scroll)
 * │  │ ACS Tech │ │ Essay    │ │Winter││
 * │  │ Talk     │ │ Deadline │ │ Ball ││
 * │  └──────────┘ └──────────┘ └──────┘│
 * └─────────────────────────────────────┘
 *
 * KEY CONCEPTS:
 * - FlatList renders a scrollable list efficiently (only renders visible items).
 *   For a horizontal card list, set horizontal={true}.
 * - SafeAreaView (from react-native-safe-area-context) pads content away from
 *   the notch and home indicator — essential on modern iPhones.
 * - The sticky-note card metaphor uses the `cards` colour tokens from theme.ts.
 *   Each card has a pastel top, a darker bottom bar with the pin colour, and a
 *   coloured chip for the category label.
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
} from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../core/context/AuthContext';
import { colors, cards as cardColors, radius, spacing, typography, shadows } from '../../core/theme';

// ─── Types ────────────────────────────────────────────────────────────────────

type CardColor = keyof typeof cardColors;
type BoardTab = 'board' | 'ground';

interface PinCard {
  id: string;
  title: string;
  description: string;
  datetime: string;           // Display string e.g. "10 Jan · 18:00"
  category: string;           // e.g. "ACS", "Academic", "Events"
  color: CardColor;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  done: boolean;
}

// ─── Mock data ────────────────────────────────────────────────────────────────
// Replace with real API calls once we build the card endpoints.

const MOCK_CARDS: PinCard[] = [
  {
    id: '1', title: 'ACS Tech Talk', icon: 'calendar-outline',
    description: 'Guest speaker from Google discussing AI careers',
    datetime: '10 Jan · 18:00', category: 'ACS', color: 'blue', done: false,
  },
  {
    id: '2', title: 'Essay Deadline', icon: 'notifications-outline',
    description: 'Submit Software Engineering coursework',
    datetime: '15 Jan · 23:59', category: 'Academic', color: 'pink', done: false,
  },
  {
    id: '3', title: 'Winter Ball Ticket', icon: 'trophy-outline',
    description: 'University Winter Ball at Grand Hall',
    datetime: '14 Feb · 20:00', category: 'Events', color: 'yellow', done: false,
  },
  {
    id: '4', title: 'Accommodation Deadline', icon: 'home-outline',
    description: 'Submit accommodation preferences for next year',
    datetime: '28 Jan · 12:00', category: 'Accommodation', color: 'lavender', done: false,
  },
  {
    id: '5', title: 'Library Books Due', icon: 'book-outline',
    description: 'Return or renew borrowed library books',
    datetime: '20 Jan · 23:59', category: 'Academic', color: 'sky', done: false,
  },
];

const CATEGORIES = ['All', 'Academic', 'Events', 'ACS', 'Accommodation'];

// ─── Component ────────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<BoardTab>('board');
  const [activeCategory, setActiveCategory] = useState('All');
  const [cardList, setCardList] = useState<PinCard[]>(MOCK_CARDS);

  const firstName = user?.firstName ?? 'there';
  const university = user?.university ?? '';

  // Filter cards by category
  const visibleCards = activeCategory === 'All'
    ? cardList
    : cardList.filter(c => c.category === activeCategory);

  function toggleDone(id: string) {
    setCardList(list =>
      list.map(c => c.id === id ? { ...c, done: !c.done } : c)
    );
  }

  function dismissCard(id: string) {
    setCardList(list => list.filter(c => c.id !== id));
  }

  // Greeting based on time of day
  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  return (
    /*
     * SafeAreaView ensures content doesn't sit under the notch/status bar.
     * edges={['top']} means we only apply safe area at the top — the tab bar
     * handles the bottom safe area itself.
     */
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Header / Greeting ──────────────────────────────────────── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}, {firstName} 👋</Text>
            <Text style={styles.university}>{university}</Text>
          </View>
          {/* Points badge — matches the "245 pts" design from Figma */}
          <View style={styles.pointsBadge}>
            <Ionicons name="trophy-outline" size={13} color="#fff" />
            <Text style={styles.pointsText}>245 pts</Text>
          </View>
        </View>

        {/* ── Segmented tab ──────────────────────────────────────────── */}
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

        {/* ── Category pills ─────────────────────────────────────────── */}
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

        {/* ── Pinboard cards ─────────────────────────────────────────── */}
        <FlatList
          /*
           * FlatList is used here in horizontal mode for the card carousel.
           * scrollEnabled={false} is NOT set because we want it to scroll.
           * However, FlatList inside a ScrollView needs scrollEnabled={false}
           * on Android to avoid nested scroll conflicts — we use a workaround:
           * we wrap only the FlatList in its own section, not the whole page.
           *
           * Actually for a card row, a horizontal ScrollView is simpler.
           * FlatList is better for long vertical lists. Let's use ScrollView here.
           */
          data={visibleCards}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cardsRow}
          // snapToInterval makes cards snap into place when scrolling
          snapToInterval={CARD_WIDTH + spacing[3]}
          decelerationRate="fast"
          renderItem={({ item }) => (
            <PinboardCard
              card={item}
              onToggleDone={() => toggleDone(item.id)}
              onDismiss={() => dismissCard(item.id)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No cards in this category.</Text>
            </View>
          }
        />

        {/* ── FAB (Floating Action Button) ───────────────────────────── */}
        {/* Positioned absolutely — sits in the bottom-right corner */}
      </ScrollView>

      {/* FAB outside the ScrollView so it floats over content */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}
        onPress={() => {
          // TODO: open the "Add card" bottom sheet
          console.log('Add card pressed');
        }}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}

// ─── PinboardCard component ───────────────────────────────────────────────────

const CARD_WIDTH = Dimensions.get('window').width * 0.72;

interface PinboardCardProps {
  card: PinCard;
  onToggleDone: () => void;
  onDismiss: () => void;
}

function PinboardCard({ card, onToggleDone, onDismiss }: PinboardCardProps) {
  const palette = cardColors[card.color];

  return (
    <View style={[styles.card, { width: CARD_WIDTH }]}>
      {/* Pin */}
      <View style={[styles.pin, { backgroundColor: palette.pin }]} />

      {/* Card body */}
      <View style={[styles.cardBody, { backgroundColor: palette.top }]}>
        {/* Card header row: icon + title + action buttons */}
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons name={card.icon} size={16} color={colors.ink} style={{ marginRight: 6 }} />
            <Text style={[styles.cardTitle, card.done && styles.cardTitleDone]} numberOfLines={1}>
              {card.title}
            </Text>
          </View>
          <View style={styles.cardActions}>
            <Pressable onPress={onToggleDone} style={styles.actionBtn} hitSlop={8}>
              <Ionicons
                name={card.done ? 'checkmark-circle' : 'checkmark-circle-outline'}
                size={18}
                color={card.done ? colors.success : colors.ink3}
              />
            </Pressable>
            <Pressable onPress={onDismiss} style={styles.actionBtn} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.ink3} />
            </Pressable>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.cardDesc} numberOfLines={2}>{card.description}</Text>

        {/* Footer: datetime + category chip */}
        <View style={styles.cardFooter}>
          <Text style={styles.cardDatetime}>{card.datetime}</Text>
          <View style={[styles.categoryChip, { backgroundColor: 'rgba(255,255,255,0.55)' }]}>
            <Text style={[styles.categoryChipText, { color: palette.chipText }]}>
              {card.category}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom colour bar */}
      <View style={[styles.cardBar, { backgroundColor: palette.bot }]} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 100 },

  // Header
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

  // Segmented tab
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

  // Category pills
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

  // Cards
  cardsRow: { paddingHorizontal: spacing[5], gap: spacing[3], paddingBottom: spacing[3] },
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.card,
    position: 'relative',
  },
  pin: {
    width: 14, height: 14,
    borderRadius: radius.full,
    position: 'absolute',
    top: -4, left: '50%',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  cardBody: {
    padding: spacing[4],
    paddingTop: spacing[5],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cardTitle: { ...typography.h2, color: colors.ink, flex: 1 },
  cardTitleDone: { textDecorationLine: 'line-through', color: colors.ink3 },
  cardActions: { flexDirection: 'row', gap: spacing[1], marginLeft: spacing[2] },
  actionBtn: { padding: 2 },
  cardDesc: { ...typography.body, color: colors.ink2, marginBottom: spacing[4] },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDatetime: { ...typography.small, color: colors.ink2 },
  categoryChip: {
    paddingHorizontal: spacing[3], paddingVertical: 4,
    borderRadius: radius.full,
  },
  categoryChipText: { ...typography.tiny, fontWeight: '700' },
  cardBar: { height: 8 },

  // FAB
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 108 : 80,   // Sits above the tab bar
    right: spacing[5],
    width: 56, height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },

  // Empty state
  empty: { paddingVertical: spacing[8], paddingHorizontal: spacing[5] },
  emptyText: { ...typography.body, color: colors.ink3, textAlign: 'center' },
});
