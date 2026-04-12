const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();

// Middleware - parse incoming JSON requests
app.use(express.json());

// Allow requests from our React Native app
app.use(cors());

// Test route - just to confirm the server is running
app.get('/', (req, res) => {
  res.json({ message: 'UniMate API is running' });
});

// Connect to MongoDB then start the server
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