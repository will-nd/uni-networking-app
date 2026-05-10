const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const authRoutes = require('./core/routes/authRoutes');
const cardRoutes = require('./core/routes/cardRoutes');
const { protect } = require('./core/middleware/authMiddleware');

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/cards', cardRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'UniMate API is running' });
});

// Protected test route — useful for checking your token is working
app.get('/api/protected', protect, (req, res) => {
  res.json({ message: `Hello ${req.user.firstName}, you are authenticated!` });
});

// ─── Database + server start ──────────────────────────────────────────────────

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
  });
