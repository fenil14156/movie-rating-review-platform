import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const posterDir = join(root, 'frontend/public/posters');
const moviesPath = join(root, 'backend/data/movies.json');
const movies = JSON.parse(readFileSync(moviesPath, 'utf8'));

const palettes = [
  ['#1e3a5f', '#2563eb'],
  ['#4c1d95', '#7c3aed'],
  ['#7f1d1d', '#dc2626'],
  ['#14532d', '#16a34a'],
  ['#713f12', '#ca8a04'],
  ['#134e4a', '#0d9488'],
  ['#581c87', '#a855f7'],
  ['#1e293b', '#64748b'],
];

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const wrap = (text, max = 16) => {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > max) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }

  if (line) lines.push(line);
  return lines.slice(0, 4);
};

for (const movie of movies) {
  const jpgPath = join(posterDir, `${movie.tmdbId}.jpg`);

  if (existsSync(jpgPath)) {
    movie.poster = `/posters/${movie.tmdbId}.jpg`;
    continue;
  }

  const year = movie.releaseDate?.slice(0, 4) || '';
  const palette = palettes[movie.tmdbId % palettes.length];
  const lines = wrap(movie.title);
  const startY = 190 - (lines.length - 1) * 14;
  const textLines = lines
    .map(
      (line, index) =>
        `<text x="150" y="${startY + index * 32}" fill="#f9fafb" font-family="Georgia, serif" font-size="22" font-weight="700" text-anchor="middle">${escapeXml(line)}</text>`
    )
    .join('');

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">',
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    `<stop offset="0%" stop-color="${palette[0]}"/>`,
    `<stop offset="100%" stop-color="${palette[1]}"/>`,
    '</linearGradient></defs>',
    '<rect width="300" height="450" fill="url(#g)"/>',
    '<rect x="20" y="20" width="260" height="410" rx="10" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>',
    '<circle cx="150" cy="95" r="28" fill="rgba(255,255,255,0.15)"/>',
    '<polygon points="140,82 140,108 162,95" fill="rgba(255,255,255,0.8)"/>',
    textLines,
    year
      ? `<text x="150" y="360" fill="rgba(255,255,255,0.75)" font-family="Arial, sans-serif" font-size="18" text-anchor="middle">${year}</text>`
      : '',
    '</svg>',
  ].join('');

  writeFileSync(join(posterDir, `${movie.tmdbId}.svg`), svg);
  movie.poster = `/posters/${movie.tmdbId}.svg`;
}

writeFileSync(moviesPath, `${JSON.stringify(movies, null, 2)}\n`);
console.log(`Generated posters for ${movies.length} movies`);
