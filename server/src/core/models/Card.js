const mongoose = require('mongoose');

/**
 * Card model — represents a single pinboard card.
 *
 * DESIGN DECISIONS:
 * - Cards belong to a user (owner) and a university.
 *   This means we can fetch all cards for a university's pinboard,
 *   or just the cards belonging to a specific user.
 * - color maps to the card palette keys in theme.js (blue, pink, sky, etc.)
 * - done allows the user to tick off a card without deleting it.
 * - category is a free string for now (e.g. "ACS", "Academic", "Events").
 *   We can make this an enum later once we know all the categories.
 */

const cardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      default: '',
      maxlength: 300,
    },
    datetime: {
      type: Date,
      default: null,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
    },
    color: {
      type: String,
      enum: ['blue', 'pink', 'sky', 'gray', 'yellow', 'lavender'],
      default: 'blue',
    },
    icon: {
      type: String,
      default: 'calendar-outline',
    },
    done: {
      type: Boolean,
      default: false,
    },
    // The user who created this card
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Stored so we can fetch all cards for a university without joining User
    university: {
      type: String,
      required: true,
    },
    universityDomain: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index so fetching a user's cards is fast
cardSchema.index({ owner: 1, createdAt: -1 });
// Index so fetching all cards for a university is fast
cardSchema.index({ universityDomain: 1, createdAt: -1 });

module.exports = mongoose.model('Card', cardSchema);
