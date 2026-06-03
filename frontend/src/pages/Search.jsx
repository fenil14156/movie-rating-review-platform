import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import { Filter, SlidersHorizontal } from 'lucide-react';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    genre: [],
    minRating: 0,
    yearFrom: '',
    yearTo: '',
    sortBy: 'popularity'
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (query) {
      searchMovies();
    }
  }, [query]);

  const searchMovies = async () => {
    setLoading(true);
    try {
      const response = await api.get('/movies/search', { params: { query } });
      setResults(response.data);
    } catch (error) {
      console.error('Error searching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter(movie => {
    if (filters.minRating > 0 && movie.voteAverage < filters.minRating) return false;
    if (filters.yearFrom && movie.releaseDate) {
      const year = parseInt(movie.releaseDate.split('-')[0]);
      if (year < parseInt(filters.yearFrom)) return false;
    }
    if (filters.yearTo && movie.releaseDate) {
      const year = parseInt(movie.releaseDate.split('-')[0]);
      if (year > parseInt(filters.yearTo)) return false;
    }
    return true;
  }).sort((a, b) => {
    switch (filters.sortBy) {
      case 'rating':
        return (b.voteAverage || 0) - (a.voteAverage || 0);
      case 'newest':
        return new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0);
      default:
        return (b.popularity || 0) - (a.popularity || 0);
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Search Results</h1>
        <p className="text-gray-400">
          {query ? `Results for "${query}"` : 'Enter a search term'}
        </p>
      </div>

      <div className="flex gap-8">
        {/* Filter Sidebar */}
        <aside className="w-64 flex-shrink-0 hidden lg:block">
          <div className="bg-gray-800 rounded-lg p-6 sticky top-20">
            <div className="flex items-center space-x-2 mb-6">
              <SlidersHorizontal className="w-5 h-5" />
              <h3 className="font-semibold">Filters</h3>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Minimum Rating</label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={filters.minRating}
                  onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
                  className="w-full"
                />
                <span className="text-sm text-gray-400">{filters.minRating}+</span>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Release Year From</label>
                <input
                  type="number"
                  value={filters.yearFrom}
                  onChange={(e) => setFilters({ ...filters, yearFrom: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 2000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Release Year To</label>
                <input
                  type="number"
                  value={filters.yearTo}
                  onChange={(e) => setFilters({ ...filters, yearTo: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                  className="input-field"
                >
                  <option value="popularity">Popularity</option>
                  <option value="rating">Rating</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden mb-4 flex items-center space-x-2 text-gray-400"
          >
            <Filter className="w-5 h-5" />
            <span>Filters</span>
          </button>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="lg:hidden bg-gray-800 rounded-lg p-6 mb-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Minimum Rating</label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={filters.minRating}
                    onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-400">{filters.minRating}+</span>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                    className="input-field"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="rating">Rating</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">Loading...</div>
          ) : filteredResults.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No movies found. Try different filters.</p>
            </div>
          ) : (
            <>
              <p className="text-gray-400 mb-6">{filteredResults.length} results</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredResults.map((movie) => (
                  <MovieCard key={movie.tmdbId} movie={movie} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
