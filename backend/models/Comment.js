// models/Comment.js
const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vote: { type: Number }  // +1 or -1
}, { _id: false });

const commentSchema = new mongoose.Schema({
  post:    { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  content: { type: String, required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  votes:   { type: [voteSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
