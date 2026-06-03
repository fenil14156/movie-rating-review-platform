import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
  tmdbId: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  poster: {
    type: String,
    default: ''
  },
  backdrop: {
    type: String,
    default: ''
  },
  releaseDate: {
    type: String,
    default: ''
  },
  genres: [{
    type: String
  }],
  overview: {
    type: String,
    default: ''
  },
  trailerKey: {
    type: String,
    default: ''
  },
  cast: [{
    name: String,
    character: String,
    profilePath: String
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0,
    min: 0
  },
  cachedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

movieSchema.index({ tmdbId: 1 }, { unique: true });

export default mongoose.model('Movie', movieSchema);
