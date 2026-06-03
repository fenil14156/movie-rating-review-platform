import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Trash2, Eye, PlayCircle, CheckCircle } from 'lucide-react';

export default function Watchlist() {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchlist();
  }, [activeTab]);

  const fetchWatchlist = async () => {
    try {
      const params = activeTab !== 'all' ? { status: activeTab } : {};
      const response = await api.get('/watchlist', { params });
      setWatchlist(response.data);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (entryId, newStatus) => {
    try {
      await api.put(`/watchlist/${entryId}`, { status: newStatus });
      fetchWatchlist();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleRemove = async (entryId) => {
    if (confirm('Remove this movie from your watchlist?')) {
      try {
        await api.delete(`/watchlist/${entryId}`);
        fetchWatchlist();
      } catch (error) {
        console.error('Error removing from watchlist:', error);
      }
    }
  };

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'want_to_watch', label: 'Want to Watch' },
    { id: 'watching', label: 'Watching' },
    { id: 'watched', label: 'Watched' }
  ];

  const statusConfig = {
    want_to_watch: { icon: Eye, label: 'Want to Watch', color: 'text-blue-500' },
    watching: { icon: PlayCircle, label: 'Watching', color: 'text-green-500' },
    watched: { icon: CheckCircle, label: 'Watched', color: 'text-purple-500' }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">My Watchlist</h1>

      {/* Tabs */}
      <div className="flex space-x-2 mb-8 border-b border-gray-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Watchlist Grid */}
      {watchlist.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No movies in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {watchlist.map((entry) => {
            const config = statusConfig[entry.status];
            const StatusIcon = config.icon;

            return (
              <div key={entry._id} className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="aspect-[2/3] relative">
                  {entry.poster ? (
                    <img src={entry.poster} alt={entry.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                      <span className="text-gray-500">No Image</span>
                    </div>
                  )}
                  <button
                    onClick={() => handleRemove(entry._id)}
                    className="absolute top-2 right-2 p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold truncate mb-3">{entry.title}</h3>

                  <div className="flex items-center justify-between mb-3">
                    <div className={`flex items-center space-x-1 ${config.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span className="text-sm">{config.label}</span>
                    </div>
                  </div>

                  <select
                    value={entry.status}
                    onChange={(e) => handleStatusChange(entry._id, e.target.value)}
                    className="w-full input-field text-sm"
                  >
                    <option value="want_to_watch">Want to Watch</option>
                    <option value="watching">Watching</option>
                    <option value="watched">Watched</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
