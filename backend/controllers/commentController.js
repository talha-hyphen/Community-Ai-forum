// controllers/commentController.js
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const User = require('../models/User');


exports.addComment = async (req, res) => {
  try {
    const postId = req.params.postId;
    const user = req.user;
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: "Comment content is required" });
    }
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    const comment = new Comment({ post: postId, content, user: user._id });
    await comment.save();
    res.status(201).json({ comment });
  } catch (err) {
    console.error("addComment error:", err);
    res.status(500).json({ message: "Server error adding comment" });
  }
};

exports.getCommentsByPost = async (req, res) => {
  try {
    const postId = req.params.postId;
    const comments = await Comment.find({ post: postId })
      .populate('user', 'username avatar')
      .sort({ createdAt: 1 });
    res.json({ comments });
  } catch (err) {
    console.error("getCommentsByPost error:", err);
    res.status(500).json({ message: "Server error fetching comments" });
  }
};

exports.voteComment = async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const user = req.user;
    const { vote } = req.body;  // +1 or -1
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    const existing = comment.votes.find(v => v.user.equals(user._id));
    if (existing) {
      if (existing.vote === vote) {
        // unvote
        comment.votes = comment.votes.filter(v => !v.user.equals(user._id));
      } else {
        existing.vote = vote;
      }
    } else {
      comment.votes.push({ user: user._id, vote });
    }
    await comment.save();

    // Update comment author's score
    const commentAuthor = await User.findById(comment.user);
    if (vote === 1) {
      commentAuthor.score += 5;  // upvote on comment
    } else if (vote === -1) {
      commentAuthor.score -= 2;  // downvote
    }
    await commentAuthor.save();

    res.json({ comment });
  } catch (err) {
    console.error("voteComment error:", err);
    res.status(500).json({ message: "Server error voting comment" });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const user = req.user;

    // Find the comment by ID
    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    // Check if the logged-in user is the owner of the comment
    if (!comment.user.equals(user._id)) {
      return res.status(403).json({ message: "Unauthorized to delete this comment" });
    }

    // Delete the comment
    await Comment.findByIdAndDelete(commentId);

    res.json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error("deleteComment error:", err);
    res.status(500).json({ message: "Server error deleting comment" });
  }
};