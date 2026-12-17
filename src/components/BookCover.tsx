import React, { useState, useEffect } from 'react';
import { Book } from '../types/book';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  book: Book;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
}

function resolveHttpsCoverUrl(book: Book): string {
  const raw = (book.coverUrl || '').trim();
  if (!raw || raw.includes('invalid-host')) {
    return raw;
  }

  // Convert legacy plain-HTTP Amazon Book-Crossing cover URLs to HTTPS Open Library ISBN covers
  // because HTTPS pages block mixed-content HTTP images and Amazon often returns a 1x1 GIF.
  if (raw.startsWith('http://images.amazon.com/')) {
    const cleanIsbn = (book.isbn || '').replace(/[^0-9X]/gi, '');
    if (cleanIsbn) {
      return `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-L.jpg?default=false`;
    }
    return raw.replace('http://', 'https://');
  }

  if (raw.startsWith('http://')) {
    return raw.replace('http://', 'https://');
  }

  // Append default=false on Open Library cover URLs if not already present so 404s trigger onError instead of returning a 1x1 pixel
  if (raw.includes('covers.openlibrary.org/b/') && !raw.includes('default=false')) {
    return `${raw}${raw.includes('?') ? '&' : '?'}default=false`;
  }

  return raw;
}

export const BookCover: React.FC<BookCoverProps> = ({ book, className = '', size = 'md' }) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const safeUrl = resolveHttpsCoverUrl(book);

  // Reset image load state whenever the book prop changes (fixes stale cover state)
  useEffect(() => {
    setHasError(false);
    setIsLoading(true);
  }, [book.id, safeUrl]);

  // Check if image is missing, empty, or intentionally flagged as invalid
  const isInvalidUrl =
    !safeUrl ||
    safeUrl.trim() === '' ||
    safeUrl.includes('invalid-host') ||
    hasError;

  // Generate deterministic cloth color based on canonical title hash
  const getClothColor = (str: string) => {
    const palettes = [
      { bg: 'bg-amber-900', border: 'border-amber-800', text: 'text-amber-100', accent: 'text-amber-300' },
      { bg: 'bg-emerald-950', border: 'border-emerald-900', text: 'text-emerald-100', accent: 'text-emerald-300' },
      { bg: 'bg-slate-900', border: 'border-slate-800', text: 'text-slate-100', accent: 'text-amber-200' },
      { bg: 'bg-indigo-950', border: 'border-indigo-900', text: 'text-indigo-100', accent: 'text-indigo-200' },
      { bg: 'bg-stone-900', border: 'border-stone-800', text: 'text-stone-100', accent: 'text-amber-300' },
      { bg: 'bg-rose-950', border: 'border-rose-900', text: 'text-rose-100', accent: 'text-rose-200' },
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return palettes[Math.abs(hash) % palettes.length];
  };

  const palette = getClothColor(book.canonicalTitle || book.title);

  const sizeClasses = {
    sm: 'w-16 h-24 text-xs',
    md: 'w-28 h-40 text-xs sm:w-36 sm:h-52 sm:text-sm',
    lg: 'w-44 h-64 text-sm sm:w-52 sm:h-76',
    hero: 'w-56 h-80 sm:w-64 sm:h-96 text-base',
  };

  return (
    <div
      className={`relative overflow-hidden rounded-md shadow-md shrink-0 select-none transition-transform duration-200 ${sizeClasses[size]} ${className}`}
    >
      {/* Spine 3D illusion border on left */}
      <div className="absolute top-0 bottom-0 left-0 w-2.5 bg-gradient-to-r from-black/40 via-black/10 to-transparent z-10 pointer-events-none" />

      {isInvalidUrl ? (
        // Resilient Hardcover Cloth Fallback with Foil Lettering (Zero Broken Images)
        <div
          className={`w-full h-full p-3 flex flex-col justify-between border ${palette.bg} ${palette.border} ${palette.text}`}
          title={`${book.title} by ${book.author} (Hardcover cloth jacket)`}
        >
          <div className="flex items-center justify-between opacity-70">
            <BookOpen className="w-3.5 h-3.5" />
            <span className="text-[10px] uppercase tracking-wider tabular-nums font-mono">
              {book.year}
            </span>
          </div>

          <div className="my-auto py-2">
            <h4 className="font-serif font-bold text-center leading-snug line-clamp-3 text-balance">
              {book.canonicalTitle || book.title}
            </h4>
            <div className={`mt-2 text-center text-[11px] font-sans font-medium line-clamp-1 ${palette.accent}`}>
              {book.author}
            </div>
          </div>

          <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[9px] uppercase tracking-wider opacity-60">
            <span className="truncate max-w-[65%]">{book.genres[0] || 'Literature'}</span>
            <span className="font-mono tabular-nums">{book.rating.toFixed(1)} ★</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full bg-slate-100 dark:bg-slate-800 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-slate-400" />
            </div>
          )}
          <img
            src={safeUrl}
            alt={`Cover of ${book.title}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={(e) => {
              // Detect 1x1 transparent placeholder GIFs returned by legacy image hosts
              if (e.currentTarget.naturalWidth <= 2 || e.currentTarget.naturalHeight <= 2) {
                setIsLoading(false);
                setHasError(true);
              } else {
                setIsLoading(false);
              }
            }}
            onError={() => {
              setIsLoading(false);
              setHasError(true);
            }}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              isLoading ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </div>
      )}
    </div>
  );
};
