// controllers/leaderboardController.js
const User = require('../models/User');

exports.getLeaderboard = async (req, res) => {
  try {
    const users = await User.find()
      .select('username avatar score')
      .sort({ score: -1 })
      .limit(10);
    res.json({ users });
  } catch (err) {
    console.error("getLeaderboard error:", err);
    res.status(500).json({ message: "Server error fetching leaderboard" });
  }
};
