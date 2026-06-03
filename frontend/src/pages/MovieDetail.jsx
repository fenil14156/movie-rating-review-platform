import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import MoviePoster from '../components/MoviePoster';
import { Star, Calendar, Users, ThumbsUp, Trash2 } from 'lucide-react';

export default function MovieDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [rating, setRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovie();
    fetchReviews();
  }, [id]);

  const fetchMovie = async () => {
    try {
      const response = await api.get(`/movies/${id}`);
      setMovie(response.data);
      setRating(response.data.userRating || 0);
      if (response.data.userReview) {
        setReviewTitle(response.data.userReview.title);
        setReviewText(response.data.userReview.reviewText);
      }
    } catch (error) {
      console.error('Error fetching movie:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/reviews/movie/${id}`);
      setReviews(response.data.reviews);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleRating = async (value) => {
    if (!user) return;
    try {
      await api.post('/ratings', { movieId: movie._id, rating: value });
      setRating(value);
      fetchMovie();
    } catch (error) {
      console.error('Error saving rating:', error);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      if (movie.userReview) {
        await api.put(`/reviews/${movie.userReview._id}`, { title: reviewTitle, reviewText });
      } else {
        await api.post('/reviews', { movieId: movie._id, title: reviewTitle, reviewText });
      }
      fetchMovie();
      fetchReviews();
    } catch (error) {
      console.error('Error saving review:', error);
    }
  };

  const handleDeleteReview = async () => {
    if (!movie.userReview) return;
    try {
      await api.delete(`/reviews/${movie.userReview._id}`);
      setReviewTitle('');
      setReviewText('');
      fetchMovie();
      fetchReviews();
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  const handleLikeReview = async (reviewId) => {
    if (!user) return;
    try {
      await api.post(`/reviews/${reviewId}/like`);
      fetchReviews();
    } catch (error) {
      console.error('Error liking review:', error);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!movie) {
    return <div className="flex items-center justify-center min-h-screen">Movie not found</div>;
  }

  const releaseYear = movie.releaseDate ? movie.releaseDate.split('-')[0] : 'N/A';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {/* Poster */}
        <div className="md:col-span-1">
          <MoviePoster src={movie.poster} alt={movie.title} className="w-full rounded-lg" />
        </div>

        {/* Details */}
        <div className="md:col-span-2">
          <h1 className="text-4xl font-bold mb-4">{movie.title}</h1>
          
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span>{releaseYear}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              <span className="font-semibold">{movie.averageRating?.toFixed(1) || 'N/A'}</span>
              <span className="text-gray-400">({movie.totalRatings || 0} ratings)</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {movie.genres?.map((genre) => (
              <span key={genre} className="px-3 py-1 bg-blue-600 rounded-full text-sm">
                {genre}
              </span>
            ))}
          </div>

          <p className="text-gray-300 mb-6">{movie.overview}</p>

          {/* Trailer */}
          {movie.trailerKey && (
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-3">Trailer</h3>
              <div className="aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${movie.trailerKey}`}
                  className="w-full h-full rounded-lg"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Cast */}
          {movie.cast && movie.cast.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-3">Cast</h3>
              <div className="flex space-x-4 overflow-x-auto pb-4">
                {movie.cast.map((actor, index) => (
                  <div key={index} className="flex-shrink-0 text-center">
                    {actor.profilePath ? (
                      <img src={actor.profilePath} alt={actor.name} className="w-20 h-20 rounded-full mb-2" />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center mb-2">
                        <Users className="w-10 h-10 text-gray-500" />
                      </div>
                    )}
                    <p className="text-sm font-semibold">{actor.name}</p>
                    <p className="text-xs text-gray-400">{actor.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Rating Widget */}
      <div className="bg-gray-800 rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">Rate this movie</h3>
        <div className="flex space-x-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              onClick={() => handleRating(value)}
              disabled={!user}
              className={`w-10 h-10 ${
                user ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
              }`}
            >
              <Star
                className={`w-full h-full ${
                  value <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-600'
                }`}
              />
            </button>
          ))}
        </div>
        {!user && <p className="text-sm text-gray-400 mt-2">Login to rate movies</p>}
      </div>

      {/* Review Form */}
      {user && (
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h3 className="text-xl font-semibold mb-4">
            {movie.userReview ? 'Edit Your Review' : 'Write a Review'}
          </h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <input
              type="text"
              placeholder="Review title"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="input-field"
              required
              maxLength={100}
            />
            <textarea
              placeholder="Your review..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="input-field min-h-[120px]"
              required
              maxLength={2000}
            />
            <div className="flex space-x-4">
              <button type="submit" className="btn-primary">
                {movie.userReview ? 'Update Review' : 'Submit Review'}
              </button>
              {movie.userReview && (
                <button type="button" onClick={handleDeleteReview} className="btn-secondary">
                  <Trash2 className="w-4 h-4 inline mr-2" />
                  Delete
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div>
        <h3 className="text-2xl font-bold mb-6">Reviews</h3>
        {reviews.length === 0 ? (
          <p className="text-gray-400">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review._id} className="bg-gray-800 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {review.userId?.avatar ? (
                      <img src={review.userId.avatar} alt={review.userId.name} className="w-10 h-10 rounded-full" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                        <Users className="w-5 h-5 text-gray-500" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold">{review.userId?.name || 'Anonymous'}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {user && (user._id === review.userId?._id || user.role === 'admin') && (
                    <button
                      onClick={() => {
                        if (confirm('Delete this review?')) {
                          api.delete(`/reviews/${review._id}`).then(() => {
                            fetchReviews();
                          });
                        }
                      }}
                      className="text-red-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <h4 className="font-semibold mb-2">{review.title}</h4>
                <p className="text-gray-300 mb-4">{review.reviewText}</p>
                {user && (
                  <button
                    onClick={() => handleLikeReview(review._id)}
                    className={`flex items-center space-x-2 ${
                      review.likes?.some(like => like._id === user._id) ? 'text-blue-500' : 'text-gray-400'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>{review.likeCount || 0}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
