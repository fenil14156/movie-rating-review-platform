import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Star, FileText, Bookmark, TrendingUp, Clock } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentRatings, setRecentRatings] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ratingsRes] = await Promise.all([
        api.get('/ratings')
      ]);
      
      const ratings = ratingsRes.data || [];
      setRecentRatings(ratings.slice(0, 5));

      setStats({
        ratingsGiven: ratings.length,
        reviewsWritten: 0,
        watchlistCount: 0,
        favouriteGenre: 'Drama'
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  if (!stats) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Welcome, {user?.name}!</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Ratings Given</p>
              <p className="text-3xl font-bold">{stats.ratingsGiven}</p>
            </div>
            <Star className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Reviews Written</p>
              <p className="text-3xl font-bold">{stats.reviewsWritten}</p>
            </div>
            <FileText className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Watchlist Count</p>
              <p className="text-3xl font-bold">{stats.watchlistCount}</p>
            </div>
            <Bookmark className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Favourite Genre</p>
              <p className="text-xl font-bold">{stats.favouriteGenre}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
        <Link to="/watchlist" className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors">
          <div className="flex items-center space-x-4">
            <Bookmark className="w-8 h-8 text-blue-500" />
            <div>
              <h3 className="font-semibold text-lg">View Watchlist</h3>
              <p className="text-gray-400 text-sm">Manage your movies to watch</p>
            </div>
          </div>
        </Link>

        <Link to="/" className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors">
          <div className="flex items-center space-x-4">
            <Clock className="w-8 h-8 text-green-500" />
            <div>
              <h3 className="font-semibold text-lg">View Recommendations</h3>
              <p className="text-gray-400 text-sm">Discover new movies based on your taste</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recently Rated */}
      {recentRatings.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Recently Rated</h2>
          <div className="flex space-x-4 overflow-x-auto pb-4">
            {recentRatings.map((item) => (
              <div key={item._id} className="flex-shrink-0 bg-gray-800 rounded-lg p-4 w-48">
                {item.movieId?.poster && (
                  <img src={item.movieId.poster} alt={item.movieId.title} className="w-full rounded mb-3" />
                )}
                <h4 className="font-semibold text-sm truncate">{item.movieId?.title || 'Unknown'}</h4>
                <div className="flex items-center space-x-1 mt-2">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm">{item.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
