import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import { Film, TrendingUp, Award, Clock, Sparkles } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const [sections, setSections] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomepage();
  }, [user]);

  const fetchHomepage = async () => {
    try {
      const response = await api.get('/movies/homepage');
      setSections(response.data);
    } catch (error) {
      console.error('Error fetching homepage:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  const MovieSection = ({ title, movies, icon: Icon }) => (
    <section className="mb-12">
      <div className="flex items-center space-x-2 mb-4">
        <Icon className="w-6 h-6 text-blue-500" />
        <h2 className="text-2xl font-bold">{title}</h2>
      </div>
      <div className="flex space-x-4 overflow-x-auto pb-4">
        {movies?.map((movie) => (
          <div key={movie.tmdbId} className="flex-shrink-0 w-40">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Banner */}
      <div className="relative h-96 mb-12 rounded-xl overflow-hidden bg-gradient-to-r from-blue-900 to-purple-900">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <Film className="w-20 h-20 text-white mx-auto mb-4" />
            <h1 className="text-5xl font-bold mb-4">Welcome to MovieHub</h1>
            <p className="text-xl text-gray-200">Discover, Rate, and Review Movies</p>
          </div>
        </div>
      </div>

      {/* Movie Sections */}
      <MovieSection title="Trending Movies" movies={sections?.trending} icon={TrendingUp} />
      <MovieSection title="Top Rated" movies={sections?.topRated} icon={Award} />
      <MovieSection title="Latest Releases" movies={sections?.latest} icon={Clock} />
      
      {user && sections?.recommendations && sections.recommendations.length > 0 && (
        <MovieSection title="Recommended For You" movies={sections.recommendations} icon={Sparkles} />
      )}

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-gray-800 text-center text-gray-400">
        <p>&copy; 2024 MovieHub. All rights reserved.</p>
        <p className="mt-2 text-sm">Movie catalog loaded from built-in data (TMDB and OMDb unavailable on this network).</p>
      </footer>
    </div>
  );
}
