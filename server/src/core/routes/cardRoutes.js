const express = require('express');
const router = express.Router();
const { getCards, createCard, updateCard, deleteCard } = require('../controllers/cardController');
const { protect } = require('../middleware/authMiddleware');

// All card routes require a valid JWT token.
// protect is applied to each route individually so it's explicit.

// GET  /api/cards       — fetch all cards for the logged-in user
router.get('/', protect, getCards);

// POST /api/cards       — create a new card
router.post('/', protect, createCard);

// PATCH /api/cards/:id  — update a card (toggle done, edit fields)
router.patch('/:id', protect, updateCard);

// DELETE /api/cards/:id — delete a card
router.delete('/:id', protect, deleteCard);

module.exports = router;
