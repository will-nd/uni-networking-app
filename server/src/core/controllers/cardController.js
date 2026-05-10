const Card = require('../models/Card');

/**
 * GET /api/cards
 * Returns all cards belonging to the logged-in user.
 * The protect middleware puts the user on req.user.
 */
const getCards = async (req, res) => {
  try {
    // Find cards owned by this user, newest first
    const cards = await Card.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ cards });
  } catch (error) {
    console.error('getCards error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/cards
 * Creates a new card for the logged-in user.
 *
 * Body: { title, description, datetime, category, color, icon }
 * university and owner come from req.user — the client doesn't send these.
 */
const createCard = async (req, res) => {
  try {
    const { title, description, datetime, category, color, icon } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const card = await Card.create({
      title,
      description: description ?? '',
      datetime: datetime ?? null,
      category: category ?? 'General',
      color: color ?? 'blue',
      icon: icon ?? 'calendar-outline',
      owner: req.user._id,
      university: req.user.university,
      universityDomain: req.user.universityDomain,
    });

    res.status(201).json({ card });
  } catch (error) {
    console.error('createCard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PATCH /api/cards/:id
 * Updates a card. Only the owner can update their own card.
 *
 * Body: any subset of { title, description, datetime, category, color, icon, done }
 */
const updateCard = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);

    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    // Prevent one user from editing another user's card
    if (card.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }

    // Only allow updating these fields — never let the client change owner/university
    const allowed = ['title', 'description', 'datetime', 'category', 'color', 'icon', 'done'];
    allowed.forEach(field => {
      if (req.body[field] !== undefined) {
        card[field] = req.body[field];
      }
    });

    await card.save();
    res.status(200).json({ card });
  } catch (error) {
    console.error('updateCard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * DELETE /api/cards/:id
 * Deletes a card. Only the owner can delete their own card.
 */
const deleteCard = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);

    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    if (card.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }

    await card.deleteOne();
    res.status(200).json({ message: 'Card deleted' });
  } catch (error) {
    console.error('deleteCard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCards, createCard, updateCard, deleteCard };
