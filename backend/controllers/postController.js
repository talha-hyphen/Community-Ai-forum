// controllers/postController.js
const Post = require('../models/Post');
const User = require('../models/User');

exports.createPost = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const user = req.user; // from auth middleware
    if (!title || !content) {
      return res.status(400).json({ message: "Title & content are required" });
    }
    const post = new Post({
      title,
      content,
      tags: tags || [],
      user: user._id
    });
    await post.save();
    // optionally populate user
    res.status(201).json({ post });
  } catch (err) {
    console.error("createPost error:", err);
    res.status(500).json({ message: "Server error while creating post" });
  }
};

exports.getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });
    res.json({ posts });
  } catch (err) {
    console.error("getAllPosts error:", err);
    res.status(500).json({ message: "Server error fetching posts" });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const postId = req.params.id;
    const post = await Post.findById(postId)
      .populate('user', 'username avatar bio');
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    // get comments separately in commentController
    res.json({ post });
  } catch (err) {
    console.error("getPostById error:", err);
    res.status(500).json({ message: "Server error fetching post" });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const user = req.user;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!post.user.equals(user._id)) {
      return res.status(403).json({ message: "Unauthorized to edit this post" });
    }
    const { title, content, tags } = req.body;
    post.title = title !== undefined ? title : post.title;
    post.content = content !== undefined ? content : post.content;
    if (tags) post.tags = tags;
    await post.save();
    res.json({ post });
  } catch (err) {
    console.error("updatePost error:", err);
    res.status(500).json({ message: "Server error updating post" });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const user = req.user;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (!post.user.equals(user._id)) {
      return res.status(403).json({ message: "Unauthorized to delete this post" });
    }
    await post.remove();
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("deletePost error:", err);
    res.status(500).json({ message: "Server error deleting post" });
  }
};

// Voting: upvote/downvote
exports.votePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const user = req.user;
    const { vote } = req.body; // expected vote = +1 or -1
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // find if user has already voted
    const existing = post.votes.find(v => v.user.equals(user._id));
    if (existing) {
      // if same vote, maybe remove it?
      if (existing.vote === vote) {
        // unvote
        post.votes = post.votes.filter(v => !v.user.equals(user._id));
      } else {
        // change vote
        existing.vote = vote;
      }
    } else {
      post.votes.push({ user: user._id, vote });
    }
    await post.save();

    // Update user's score: example rules
    // Simple: if vote = +1 => +10, if vote = -1 => −2
    const postAuthor = await User.findById(post.user);
    if (vote === 1) {
      postAuthor.score += 10;
    } else if (vote === -1) {
      postAuthor.score -= 2;
    }
    await postAuthor.save();

    res.json({ post });
  } catch (err) {
    console.error("votePost error:", err);
    res.status(500).json({ message: "Server error voting post" });
  }
};
