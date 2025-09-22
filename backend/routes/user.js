// routes/users.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getUserProfile, updateProfile } = require('../controllers/userController');

// GET /api/users/:id — public profile
router.get('/:id', getUserProfile);

// PUT /api/users/:id — protected; only same user should update
router.put('/:id', auth, async (req, res, next) => {
  // check if req.user.id matches req.params.id
  if (req.user._id.toString() !== req.params.id) {
    return res.status(403).json({ message: "Unauthorized to update this profile" });
  }
  next();
}, updateProfile);

module.exports = router;
