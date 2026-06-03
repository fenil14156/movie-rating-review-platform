import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Users, FileText, Star, Film, Ban, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [userPage, setUserPage] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'reviews') fetchReviews();
  }, [activeTab, userPage, reviewPage]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users', { params: { page: userPage, limit: 10 } });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await api.get('/admin/reviews', { params: { page: reviewPage, limit: 10 } });
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleToggleBan = async (userId) => {
    try {
      await api.put(`/admin/users/${userId}/ban`);
      fetchUsers();
    } catch (error) {
      console.error('Error toggling ban:', error);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (confirm('Delete this review?')) {
      try {
        await api.delete(`/admin/reviews/${reviewId}`);
        fetchReviews();
        fetchStats();
      } catch (error) {
        console.error('Error deleting review:', error);
      }
    }
  };

  if (!stats) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="flex space-x-2 mb-8 border-b border-gray-800">
        {['stats', 'users', 'reviews'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'stats' && (
        <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Users</p>
                <p className="text-3xl font-bold">{stats.totalUsers}</p>
              </div>
              <Users className="w-12 h-12 text-blue-500" />
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Reviews</p>
                <p className="text-3xl font-bold">{stats.totalReviews}</p>
              </div>
              <FileText className="w-12 h-12 text-green-500" />
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Ratings</p>
                <p className="text-3xl font-bold">{stats.totalRatings}</p>
              </div>
              <Star className="w-12 h-12 text-yellow-500" />
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Most Rated Movie</p>
                <p className="text-xl font-bold truncate">{stats.mostRatedMovies?.[0]?.title || 'N/A'}</p>
              </div>
              <Film className="w-12 h-12 text-purple-500" />
            </div>
          </div>
        </div>

        {stats.mostRatedMovies && stats.mostRatedMovies.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Most Rated Movies</h2>
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Movie</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Rating Count</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.mostRatedMovies.map((movie, index) => (
                    <tr key={index} className="border-t border-gray-700">
                      <td className="px-6 py-4">{movie.title}</td>
                      <td className="px-6 py-4">{movie.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      )}

      {activeTab === 'users' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Users</h2>
          <div className="bg-gray-800 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Joined</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.users?.map((user) => (
                  <tr key={user._id} className="border-t border-gray-700">
                    <td className="px-6 py-4">{user.name}</td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4">{new Date(user.joinedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        user.banned ? 'bg-red-500' : 'bg-green-500'
                      }`}>
                        {user.banned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleToggleBan(user._id)}
                          className={`flex items-center space-x-1 ${
                            user.banned ? 'text-green-500 hover:text-green-400' : 'text-red-500 hover:text-red-400'
                          }`}
                        >
                          <Ban className="w-4 h-4" />
                          <span>{user.banned ? 'Unban' : 'Ban'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.pages > 1 && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: users.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setUserPage(page)}
                  className={`px-4 py-2 rounded ${
                    userPage === page ? 'bg-blue-500' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Reviews</h2>
          <div className="bg-gray-800 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Movie</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Author</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Preview</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.reviews?.map((review) => (
                  <tr key={review._id} className="border-t border-gray-700">
                    <td className="px-6 py-4">{review.movieId?.title || 'Unknown'}</td>
                    <td className="px-6 py-4">{review.userId?.name || 'Anonymous'}</td>
                    <td className="px-6 py-4 truncate max-w-xs">{review.title}</td>
                    <td className="px-6 py-4">{new Date(review.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDeleteReview(review._id)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {reviews.pages > 1 && (
            <div className="flex justify-center mt-6 space-x-2">
              {Array.from({ length: reviews.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setReviewPage(page)}
                  className={`px-4 py-2 rounded ${
                    reviewPage === page ? 'bg-blue-500' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
