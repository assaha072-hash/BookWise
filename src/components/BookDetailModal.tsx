import React from 'react';
import { Book, RecommendationItem } from '../types/book';
import { BookCover } from './BookCover';
import { X, Bookmark, BookmarkCheck, CheckCircle2, AlertTriangle, Search } from 'lucide-react';

interface BookDetailModalProps {
  item: RecommendationItem | null;
  targetTitle?: string;
  onClose: () => void;
  isSaved?: boolean;
  onToggleSave?: (bookId: string) => void;
  onExploreSimilar?: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  item,
  targetTitle,
  onClose,
  isSaved = false,
  onToggleSave,
  onExploreSimilar,
}) => {
  if (!item) return null;
  const { book, scores } = item;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-xs">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-stone-200 dark:border-slate-800 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-slate-800">
          <div className="text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Hybrid Recommendation Analysis {targetTitle ? `· For "${targetTitle}"` : ''}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[80vh] overflow-y-auto space-y-6">
          {/* Main Book Overview Split */}
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            <BookCover book={book} size="lg" className="mx-auto sm:mx-0 shrink-0" />

            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                <span>{book.genres.join(' · ')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{book.year}</span>
              </div>

              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
                {book.title}
              </h2>

              <p className="text-sm font-sans font-medium text-stone-700 dark:text-stone-300">
                by {book.author}
              </p>

              <div className="flex items-center gap-3 text-xs text-stone-600 dark:text-stone-400 pt-1">
                <span className="font-mono font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
                  {book.rating.toFixed(2)} ★
                </span>
                <span>({book.ratingsCount.toLocaleString()} ratings)</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">ISBN {book.isbn}</span>
              </div>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed pt-2 border-t border-stone-100 dark:border-slate-800">
                {book.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                {onExploreSimilar && (
                  <button
                    onClick={() => {
                      onExploreSimilar(book);
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 transition-colors"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Recommend Similar Books</span>
                  </button>
                )}

                {onToggleSave && (
                  <button
                    onClick={() => onToggleSave(book.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-800 text-stone-800 dark:text-stone-200 transition-colors"
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Saved in Reading Shelf</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" />
                        <span>Add to Reading Shelf</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Transparent Model Score Decomposition */}
          <div className="p-5 bg-stone-50 dark:bg-slate-800/60 rounded-lg border border-stone-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase tracking-wider font-semibold text-stone-700 dark:text-stone-300">
                Original Hybrid Model Decomposition
              </h4>
              <div className="text-xs font-mono tabular-nums font-bold text-stone-900 dark:text-stone-100">
                Hybrid Score: {scores.hybridScore.toFixed(3)} ({Math.round(scores.hybridScore * 100)}%)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-white dark:bg-slate-900 rounded border border-stone-200 dark:border-slate-800">
                <div className="text-stone-500 dark:text-stone-400">Collaborative (CF)</div>
                <div className="text-base font-mono font-bold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {scores.cfScore.toFixed(3)}
                </div>
                <div className="text-[11px] text-stone-500 mt-1">
                  Co-reading cosine similarity
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded border border-stone-200 dark:border-slate-800">
                <div className="text-stone-500 dark:text-stone-400">Content-Based (CBF)</div>
                <div className="text-base font-mono font-bold text-stone-900 dark:text-stone-100 mt-1 tabular-nums">
                  {scores.cbfScore.toFixed(3)}
                </div>
                <div className="text-[11px] text-stone-500 mt-1">
                  Genre & theme vector overlap
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 rounded border border-stone-200 dark:border-slate-800">
                <div className="text-stone-500 dark:text-stone-400">Author Penalty Gate</div>
                <div className="text-base font-mono font-bold mt-1">
                  {scores.authorPenaltyApplied ? (
                    <span className="text-amber-700 dark:text-amber-400">Damped (Rule 2)</span>
                  ) : scores.authorMatch ? (
                    <span className="text-emerald-700 dark:text-emerald-400">Consistent</span>
                  ) : (
                    <span className="text-stone-600 dark:text-stone-300">Cross-Author</span>
                  )}
                </div>
                <div className="text-[11px] text-stone-500 mt-1">
                  {scores.authorPenaltyApplied ? 'Low genre overlap dampens score' : 'No bias distortion'}
                </div>
              </div>
            </div>

            {/* Quality Criteria Auditing Signals */}
            <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-slate-700/60 text-xs">
              <div className="font-medium text-stone-700 dark:text-stone-300">Validation Signals:</div>
              <ul className="space-y-1 text-stone-600 dark:text-stone-400">
                {scores.matchReasons.map((reason, idx) => (
                  <li key={idx} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{reason}</span>
                  </li>
                ))}
                {scores.authorPenaltyApplied && (
                  <li className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Rule 2 active: Author similarity alone is not accepted as proof of relevance.</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
