import mongoose from 'mongoose';

const homepageCacheSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  movies: {
    type: Array,
    default: []
  },
  cachedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('HomepageCache', homepageCacheSchema);
