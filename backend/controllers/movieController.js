import Movie from '../models/Movie.js';
import HomepageCache from '../models/HomepageCache.js';
import {
  getTrending,
  getTopRated,
  getLatest,
  searchMovies,
  getMovieDetails,
  getMoviesByGenre
} from '../services/movieDataService.js';

const CACHE_DURATION = 24 * 60 * 60 * 1000;

const isCacheValid = (cachedAt) => {
  return Date.now() - new Date(cachedAt).getTime() < CACHE_DURATION;
};

const getCachedSection = async (key, fetchFn) => {
  let cache = await HomepageCache.findOne({ key });

  if (!cache || !isCacheValid(cache.cachedAt)) {
    const movies = await fetchFn();
    cache = await HomepageCache.findOneAndUpdate(
      { key },
      { movies, cachedAt: new Date() },
      { upsert: true, new: true }
    );
  }

  return cache.movies;
};

export const getHomepageSections = async (req, res) => {
  try {
    const userId = req.user?._id;

    const [trending, topRated, latest] = await Promise.all([
      getCachedSection('trending', getTrending),
      getCachedSection('topRated', getTopRated),
      getCachedSection('latest', getLatest)
    ]);

    const response = { trending, topRated, latest };

    if (userId) {
      response.recommendations = await getRecommendations(userId);
    }

    res.json(response);
  } catch (error) {
    console.error('Error fetching homepage sections:', error);
    res.status(500).json({ error: 'Server error fetching homepage data' });
  }
};

export const search = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const results = await searchMovies(query);
    res.json(results);
  } catch (error) {
    console.error('Error searching movies:', error);
    res.status(500).json({ error: 'Server error searching movies' });
  }
};

export const getMovieById = async (req, res) => {
  try {
    const { id } = req.params;
    const tmdbId = parseInt(id, 10);

    let movie = await Movie.findOne({ tmdbId });

    if (!movie || !isCacheValid(movie.cachedAt)) {
      const catalogMovie = await getMovieDetails(tmdbId);

      if (movie) {
        Object.assign(movie, catalogMovie, { cachedAt: new Date() });
        await movie.save();
      } else {
        movie = await Movie.create(catalogMovie);
      }
    }

    let userRating = null;
    let userReview = null;
    if (req.user) {
      const Rating = (await import('../models/Rating.js')).default;
      const Review = (await import('../models/Review.js')).default;

      userRating = await Rating.findOne({
        userId: req.user._id,
        movieId: movie._id
      });

      userReview = await Review.findOne({
        userId: req.user._id,
        movieId: movie._id
      });
    }

    res.json({
      ...movie.toObject(),
      userRating: userRating?.rating || null,
      userReview: userReview || null
    });
  } catch (error) {
    console.error('Error fetching movie details:', error);
    res.status(500).json({ error: 'Server error fetching movie details' });
  }
};

const getRecommendations = async (userId) => {
  try {
    const Rating = (await import('../models/Rating.js')).default;

    const highRatings = await Rating.find({
      userId,
      rating: { $gte: 4 }
    }).populate('movieId');

    if (highRatings.length === 0) {
      return [];
    }

    const genreCounts = {};
    highRatings.forEach((rating) => {
      if (rating.movieId?.genres) {
        rating.movieId.genres.forEach((genre) => {
          genreCounts[genre] = (genreCounts[genre] || 0) + 1;
        });
      }
    });

    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map((entry) => entry[0]);

    let recommendations = [];
    for (const genre of topGenres) {
      const movies = await getMoviesByGenre(genre);
      recommendations = [...recommendations, ...movies];
    }

    const ratedTmdbIds = highRatings.map((r) => r.movieId?.tmdbId).filter(Boolean);
    recommendations = recommendations.filter((m) => !ratedTmdbIds.includes(m.tmdbId));

    const uniqueRecommendations = [];
    const seenTmdbIds = new Set();
    for (const movie of recommendations) {
      if (!seenTmdbIds.has(movie.tmdbId)) {
        seenTmdbIds.add(movie.tmdbId);
        uniqueRecommendations.push(movie);
        if (uniqueRecommendations.length >= 20) break;
      }
    }

    return uniqueRecommendations;
  } catch (error) {
    console.error('Error getting recommendations:', error);
    return [];
  }
};
