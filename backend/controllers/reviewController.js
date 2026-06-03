import Review from '../models/Review.js';

export const createReview = async (req, res) => {
  try {
    const { movieId, title, reviewText } = req.body;
    const userId = req.user._id;

    const existingReview = await Review.findOne({ userId, movieId });
    if (existingReview) {
      return res.status(409).json({ error: 'You have already reviewed this movie' });
    }

    const review = await Review.create({ userId, movieId, title, reviewText });
    
    const populatedReview = await Review.findById(review._id)
      .populate('userId', 'name avatar')
      .populate('likes', 'name avatar');

    res.status(201).json(populatedReview);
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Server error creating review' });
  }
};

export const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { title, reviewText } = req.body;
    const userId = req.user._id;

    const review = await Review.findOne({ _id: reviewId, userId });
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    review.title = title;
    review.reviewText = reviewText;
    await review.save();

    const populatedReview = await Review.findById(review._id)
      .populate('userId', 'name avatar')
      .populate('likes', 'name avatar');

    res.json(populatedReview);
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ error: 'Server error updating review' });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    const review = await Review.findOne({ _id: reviewId, userId });
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    await Review.findByIdAndDelete(reviewId);
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Server error deleting review' });
  }
};

export const getMovieReviews = async (req, res) => {
  try {
    const { movieId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ movieId, deletedAt: null })
      .populate('userId', 'name avatar')
      .populate('likes', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ movieId, deletedAt: null });

    res.json({ reviews, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Server error fetching reviews' });
  }
};

export const toggleLikeReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const likeIndex = review.likes.indexOf(userId);
    if (likeIndex > -1) {
      review.likes.splice(likeIndex, 1);
      review.likeCount = Math.max(0, review.likeCount - 1);
    } else {
      review.likes.push(userId);
      review.likeCount += 1;
    }

    await review.save();

    const populatedReview = await Review.findById(review._id)
      .populate('userId', 'name avatar')
      .populate('likes', 'name avatar');

    res.json(populatedReview);
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ error: 'Server error toggling like' });
  }
};

export const adminDeleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const adminId = req.user._id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    review.deletedAt = new Date();
    review.deletedBy = adminId;
    await review.save();

    res.json({ message: 'Review deleted by admin' });
  } catch (error) {
    console.error('Error deleting review (admin):', error);
    res.status(500).json({ error: 'Server error deleting review' });
  }
};
