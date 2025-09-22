// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

const app = express();

// middleware
app.use(express.json());
app.use(cors());  // adjust origin in cors if needed

// connect DB
connectDB();

// routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/post'));
app.use('/api/comments', require('./routes/comment'));
app.use('/api/users', require('./routes/user'));
app.use('/api/leaderboard', require('./routes/learderboard'));

// optional: health check route
app.get('/', (req, res) => res.send('API is running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
