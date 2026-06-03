import User from '../models/User.js';
import Review from '../models/Review.js';
import Rating from '../models/Rating.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalReviews = await Review.countDocuments({ deletedAt: null });
    const totalRatings = await Rating.countDocuments();

    const mostRatedMovies = await Rating.aggregate([
      {
        $group: {
          _id: '$movieId',
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'movies',
          localField: '_id',
          foreignField: '_id',
          as: 'movie'
        }
      },
      {
        $unwind: '$movie'
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          movieId: '$_id',
          title: '$movie.title',
          poster: '$movie.poster',
          count: 1
        }
      }
    ]);

    res.json({
      totalUsers,
      totalReviews,
      totalRatings,
      mostRatedMovies
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Server error fetching dashboard stats' });
  }
};

export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ joinedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Server error fetching users' });
  }
};

export const toggleBanUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ error: 'Cannot ban admin users' });
    }

    user.banned = !user.banned;
    await user.save();

    res.json({ message: `User ${user.banned ? 'banned' : 'unbanned'} successfully` });
  } catch (error) {
    console.error('Error toggling ban status:', error);
    res.status(500).json({ error: 'Server error toggling ban status' });
  }
};

export const getReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ deletedAt: null })
      .populate('userId', 'name email')
      .populate('movieId', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ deletedAt: null });

    res.json({ reviews, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Server error fetching reviews' });
  }
};
