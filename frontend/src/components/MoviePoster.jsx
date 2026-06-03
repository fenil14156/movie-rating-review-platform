import { useState } from 'react';
import { Film } from 'lucide-react';

const PLACEHOLDER = '/posters/placeholder.svg';

export default function MoviePoster({ src, alt, className = 'w-full h-full object-cover' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-gray-700 flex flex-col items-center justify-center p-3 text-center">
        <Film className="w-10 h-10 text-gray-500 mb-2" />
        <span className="text-gray-400 text-xs line-clamp-3">{alt || 'No Image'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export { PLACEHOLDER };
