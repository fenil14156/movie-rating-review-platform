import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import MoviePoster from './MoviePoster';

export default function MovieCard({ movie }) {
  const releaseYear = movie.releaseDate ? movie.releaseDate.split('-')[0] : 'N/A';

  return (
    <Link to={`/movie/${movie.tmdbId}`} className="group">
      <div className="bg-gray-800 rounded-lg overflow-hidden transition-transform hover:scale-105">
        <div className="aspect-[2/3] relative">
          <MoviePoster src={movie.poster} alt={movie.title} />
        </div>
        <div className="p-3">
          <h3 className="font-semibold text-sm truncate">{movie.title}</h3>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400">{releaseYear}</span>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="text-xs">{movie.averageRating || movie.voteAverage?.toFixed(1) || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
