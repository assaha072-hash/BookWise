import React from 'react';
import { RecommendationItem } from '../types/book';
import { BookCover } from './BookCover';
import { Bookmark, BookmarkCheck, Info } from 'lucide-react';

interface BookCardProps {
  item: RecommendationItem;
  rank?: number;
  onSelect: (item: RecommendationItem) => void;
  isSaved?: boolean;
  onToggleSave?: (bookId: string) => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  item,
  rank,
  onSelect,
  isSaved = false,
  onToggleSave,
}) => {
  const { book, scores } = item;

  return (
    <div
      onClick={() => onSelect(item)}
      className="group relative bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer flex flex-col justify-between"
    >
      {/* Top Card Image Stage */}
      <div className="relative p-5 pb-3 bg-stone-100/70 dark:bg-slate-800/40 flex items-center justify-center min-h-[220px]">
        {rank !== undefined && (
          <span className="absolute top-3 left-3 text-xs font-mono font-medium text-stone-500 dark:text-stone-400 tabular-nums">
            #{rank.toString().padStart(2, '0')}
          </span>
        )}

        {onToggleSave && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(book.id);
            }}
            aria-label={isSaved ? 'Remove from reading shelf' : 'Save to reading shelf'}
            className="absolute top-3 right-3 p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors rounded-md"
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>
        )}

        <BookCover book={book} size="md" className="group-hover:scale-102 transition-transform duration-200" />
      </div>

      {/* Book Metadata & Title (Zero-Pill discipline: unboxed text with typographic separators) */}
      <div className="p-4 pt-3 flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata line with typographic separators */}
          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mb-1.5">
            <span className="truncate max-w-[120px]">{book.genres[0] || 'Fiction'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{book.year}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-stone-700 dark:text-stone-300 font-medium">
              {book.rating.toFixed(2)} ★
            </span>
          </div>

          <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
            {book.title}
          </h3>

          <p className="text-xs font-sans text-stone-600 dark:text-stone-400 mt-1 line-clamp-1">
            by {book.author}
          </p>
        </div>

        {/* Bottom Hybrid Model Score Decomposition strip */}
        <div className="mt-4 pt-3 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
            <span className="text-[11px] text-stone-500 dark:text-stone-400">Match</span>
            <span className="font-mono font-bold tabular-nums text-stone-900 dark:text-stone-100">
              {Math.round(scores.hybridScore * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-stone-500 dark:text-stone-400">
            <span title="Collaborative Filtering score">CF {Math.round(scores.cfScore * 100)}%</span>
            <span aria-hidden="true">/</span>
            <span title="Content-Based Filtering score">CBF {Math.round(scores.cbfScore * 100)}%</span>
            <Info className="w-3.5 h-3.5 ml-0.5 opacity-60 group-hover:opacity-100" />
          </div>
        </div>
      </div>
    </div>
  );
};
