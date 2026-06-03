import Rating from '../models/Rating.js';
import Movie from '../models/Movie.js';

export const upsertRating = async (req, res) => {
  try {
    const { movieId, rating } = req.body;
    const userId = req.user._id;

    const existingRating = await Rating.findOne({ userId, movieId });
    
    if (existingRating) {
      existingRating.rating = rating;
      await existingRating.save();
    } else {
      await Rating.create({ userId, movieId, rating });
    }

    await recalculateMovieRating(movieId);

    res.json({ message: 'Rating saved successfully' });
  } catch (error) {
    console.error('Error saving rating:', error);
    res.status(500).json({ error: 'Server error saving rating' });
  }
};

export const deleteRating = async (req, res) => {
  try {
    const { movieId } = req.params;
    const userId = req.user._id;

    await Rating.findOneAndDelete({ userId, movieId });
    await recalculateMovieRating(movieId);

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Error deleting rating:', error);
    res.status(500).json({ error: 'Server error deleting rating' });
  }
};

export const getUserRating = async (req, res) => {
  try {
    const { movieId } = req.params;
    const userId = req.user._id;

    const rating = await Rating.findOne({ userId, movieId });
    res.json({ rating: rating?.rating || null });
  } catch (error) {
    console.error('Error fetching user rating:', error);
    res.status(500).json({ error: 'Server error fetching rating' });
  }
};

const recalculateMovieRating = async (movieId) => {
  const Rating = (await import('../models/Rating.js')).default;
  
  const ratings = await Rating.find({ movieId });
  
  if (ratings.length === 0) {
    await Movie.findByIdAndUpdate(movieId, { averageRating: 0, totalRatings: 0 });
    return;
  }

  const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
  const average = sum / ratings.length;

  await Movie.findByIdAndUpdate(movieId, { 
    averageRating: Math.round(average * 10) / 10,
    totalRatings: ratings.length
  });
};
