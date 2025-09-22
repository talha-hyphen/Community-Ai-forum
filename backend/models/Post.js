// models/Post.js
const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vote: { type: Number }  // +1 or -1
}, { _id: false });

const postSchema = new mongoose.Schema({
  title:   { type: String, required: true },
  content: { type: String, required: true },
  tags:    { type: [String], default: [] },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  votes:   { type: [voteSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Post', postSchema);
