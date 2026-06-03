import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tmdbId: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  poster: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['want_to_watch', 'watching', 'watched'],
    default: 'want_to_watch'
  }
}, {
  timestamps: true
});

watchlistSchema.index({ userId: 1, tmdbId: 1 }, { unique: true });

export default mongoose.model('Watchlist', watchlistSchema);
