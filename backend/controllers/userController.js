// controllers/userController.js
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const posts = await Post.find({ user: userId }).sort({ createdAt: -1 });
    const comments = await Comment.find({ user: userId }).sort({ createdAt: -1 });
    res.json({ user, posts, comments });
  } catch (err) {
    console.error("getUserProfile error:", err);
    res.status(500).json({ message: "Server error fetching profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = req.user;  // from auth middleware
    const { avatar, bio } = req.body;
    if (avatar !== undefined) user.avatar = avatar;
    if (bio !== undefined) user.bio = bio;
    await user.save();
    res.json({ user });
  } catch (err) {
    console.error("updateProfile error:", err);
    res.status(500).json({ message: "Server error updating profile" });
  }
};
