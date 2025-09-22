// routes/comments.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  addComment,
  getCommentsByPost,
  voteComment
} = require('../controllers/commentController');

// GET /api/comments/:postId — public
router.get('/:postId', getCommentsByPost);

// POST /api/comments/:postId — protected (add comment)
router.post('/:postId', auth, addComment);

// POST /api/comments/vote/:commentId — protected
router.post('/vote/:commentId', auth, voteComment);

module.exports = router;



