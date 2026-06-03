import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const catalogPath = join(__dirname, '../data/movies.json');

const getCatalog = () =>
  JSON.parse(readFileSync(catalogPath, 'utf-8'));

const toListItem = (movie) => ({
  tmdbId: movie.tmdbId,
  title: movie.title,
  poster: movie.poster,
  backdrop: movie.backdrop || '',
  releaseDate: movie.releaseDate,
  genres: movie.genres,
  overview: movie.overview,
  voteAverage: movie.voteAverage,
  popularity: movie.popularity || movie.voteAverage * 1000
});

const bySection = (section) =>
  getCatalog()
    .filter((movie) => movie.sections?.includes(section))
    .map(toListItem);

export const getTrending = async () => bySection('trending');

export const getTopRated = async () =>
  [...getCatalog()]
    .sort((a, b) => b.voteAverage - a.voteAverage)
    .slice(0, 20)
    .map(toListItem);

export const getLatest = async () =>
  [...getCatalog()]
    .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate))
    .slice(0, 20)
    .map(toListItem);

export const searchMovies = async (query) => {
  const q = query.toLowerCase();
  return getCatalog()
    .filter(
      (movie) =>
        movie.title.toLowerCase().includes(q) ||
        movie.genres.some((genre) => genre.toLowerCase().includes(q))
    )
    .map(toListItem);
};

export const getMovieDetails = async (id) => {
  const tmdbId = typeof id === 'number' ? id : parseInt(id, 10);
  const movie = getCatalog().find((entry) => entry.tmdbId === tmdbId);

  if (!movie) {
    throw new Error('Movie not found');
  }

  return {
    ...toListItem(movie),
    trailerKey: movie.trailerKey || '',
    cast: movie.cast || []
  };
};

export const getMoviesByGenre = async (genre) => {
  const q = genre.toLowerCase();
  return getCatalog()
    .filter((movie) =>
      movie.genres.some((g) => g.toLowerCase().includes(q))
    )
    .slice(0, 20)
    .map(toListItem);
};
