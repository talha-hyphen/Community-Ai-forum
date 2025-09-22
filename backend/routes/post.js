// routes/posts.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  votePost
} = require('../controllers/postController');

// GET /api/posts — public
router.get('/', getAllPosts);

// GET /api/posts/:id — public
router.get('/:id', getPostById);

// POST /api/posts — protected
router.post('/', auth, createPost);

// PUT /api/posts/:id — protected
router.put('/:id', auth, updatePost);

// DELETE /api/posts/:id — protected
router.delete('/:id', auth, deletePost);

// POST /api/posts/:id/vote — protected (vote up/down)
router.post('/:id/vote', auth, votePost);

module.exports = router;
