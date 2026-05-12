/**
 * src/core/components/PinboardCard.tsx
 *
 * A single sticky-note style card on the pinboard.
 *
 * Props:
 *  card        — the Card data object from the API
 *  onToggleDone — mark the card done / undone
 *  onDismiss   — delete the card
 *  onEdit      — open the edit sheet for this card
 */

import { View, Text, Pressable, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../services/cardService';
import {
  colors,
  cards as cardColors,
  radius,
  spacing,
  typography,
  shadows,
} from '../../theme';

// ─── Constants ────────────────────────────────────────────────────────────────

// 72% of screen width keeps two cards peeking at once
export const CARD_WIDTH = Dimensions.get('window').width * 0.72;

// ─── Types ────────────────────────────────────────────────────────────────────

interface PinboardCardProps {
  card: Card;
  onToggleDone: () => void;
  onDismiss: () => void;
  onEdit: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PinboardCard({
  card,
  onToggleDone,
  onDismiss,
  onEdit,
}: PinboardCardProps) {
  // Look up the colour palette for this card (fall back to blue)
  const palette =
    cardColors[card.color as keyof typeof cardColors] ?? cardColors.blue;

  // Format "15 Jan · 23:59" from an ISO string
  function formatDatetime(iso: string | null) {
    if (!iso) return '';
    const d = new Date(iso);
    return (
      d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) +
      ' · ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    );
  }

  return (
    <View style={[styles.card, { width: CARD_WIDTH }]}>
      {/* The little pin dot at the top */}
      <View style={[styles.pin, { backgroundColor: palette.pin }]} />

      {/* Main card body — uses the 'top' colour from the palette */}
      <View style={[styles.cardBody, { backgroundColor: palette.top }]}>
        {/* Row: icon + title + action buttons */}
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Ionicons
              name={card.icon as any}
              size={16}
              color={colors.ink}
              style={{ marginRight: 6 }}
            />
            <Text
              style={[styles.cardTitle, card.done && styles.cardTitleDone]}
              numberOfLines={1}
            >
              {card.title}
            </Text>
          </View>

          <View style={styles.cardActions}>
            {/* Hide the edit button once a card is done */}
            {!card.done && (
              <Pressable onPress={onEdit} hitSlop={8}>
                <Ionicons name="pencil-outline" size={16} color={colors.ink3} />
              </Pressable>
            )}
            <Pressable onPress={onToggleDone} hitSlop={8}>
              <Ionicons
                name={
                  card.done ? 'checkmark-circle' : 'checkmark-circle-outline'
                }
                size={18}
                color={card.done ? colors.success : colors.ink3}
              />
            </Pressable>
            <Pressable onPress={onDismiss} hitSlop={8}>
              <Ionicons name="close" size={18} color={colors.ink3} />
            </Pressable>
          </View>
        </View>

        {/* Optional description */}
        {card.description ? (
          <Text style={styles.cardDesc} numberOfLines={2}>
            {card.description}
          </Text>
        ) : null}

        {/* Footer: date + category chip */}
        <View style={styles.cardFooter}>
          <Text style={styles.cardDatetime}>
            {formatDatetime(card.datetime)}
          </Text>
          <View
            style={[
              styles.categoryChip,
              { backgroundColor: 'rgba(255,255,255,0.55)' },
            ]}
          >
            <Text
              style={[styles.categoryChipText, { color: palette.chipText }]}
            >
              {card.category}
            </Text>
          </View>
        </View>
      </View>

      {/* Coloured bar at the bottom — the 'bot' shade */}
      <View style={[styles.cardBar, { backgroundColor: palette.bot }]} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.card,
    position: 'relative',
  },
  pin: {
    width: 14,
    height: 14,
    borderRadius: radius.full,
    position: 'absolute',
    top: -4,
    left: '50%',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  cardBody: { padding: spacing[4], paddingTop: spacing[5] },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cardTitle: { ...typography.h2, color: colors.ink, flex: 1 },
  cardTitleDone: { textDecorationLine: 'line-through', color: colors.ink3 },
  cardActions: {
    flexDirection: 'row',
    gap: spacing[2],
    marginLeft: spacing[2],
  },
  cardDesc: {
    ...typography.body,
    color: colors.ink2,
    marginBottom: spacing[4],
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDatetime: { ...typography.small, color: colors.ink2 },
  categoryChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  categoryChipText: { ...typography.tiny, fontWeight: '700' },
  cardBar: { height: 8 },
});
