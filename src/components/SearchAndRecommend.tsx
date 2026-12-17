import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Book, ModelConfig, RecommendationItem } from '../types/book';
import { BOOKS_DATASET } from '../data/booksData';
import {
  DEFAULT_CONFIG,
  extractBaseTitle,
  getRecommendations,
  normalizeText,
  resolveCanonicalBook,
} from '../services/recommendationEngine';
import {
  fetchRelatedCandidatesByBook,
  searchOpenLibraryBooks,
} from '../services/bookSearchApi';
import { BookCard } from './BookCard';
import { BookCover } from './BookCover';
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  ShieldCheck,
  FilterX,
  CopyX,
  Loader2,
  BookX,
} from 'lucide-react';

interface SearchAndRecommendProps {
  onSelectBookDetail: (item: RecommendationItem) => void;
  savedBookIds: Set<string>;
  onToggleSave: (bookId: string) => void;
  externalTargetBook?: Book | null;
  onClearExternalTarget?: () => void;
}

export const SearchAndRecommend: React.FC<SearchAndRecommendProps> = ({
  onSelectBookDetail,
  savedBookIds,
  onToggleSave,
  externalTargetBook,
  onClearExternalTarget,
}) => {
  const [searchQuery, setSearchQuery] = useState('The Hobbit');
  const [selectedTarget, setSelectedTarget] = useState<Book | null>(BOOKS_DATASET[0]);
  const [notFoundQuery, setNotFoundQuery] = useState<string | null>(null);
  const [liveBooksPool, setLiveBooksPool] = useState<Book[]>([]);
  const [dropdownLiveResults, setDropdownLiveResults] = useState<Book[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const [config, setConfig] = useState<ModelConfig>(DEFAULT_CONFIG);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'recommended' | 'suppressed' | 'duplicates'>('recommended');
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Quick Seed Queries matching the Colab Notebook's 5 Sample Books & top genres
  const quickSeeds = [
    'Harry Potter and the Chamber of Secrets (Book 2)',
    'The Fellowship of the Ring',
    'The Hobbit',
    'A Prayer for Owen Meany',
    'To Kill a Mockingbird',
    '1984',
    'The Da Vinci Code',
    'Dune',
  ];

  // Combined candidate corpus: Curated Book-Crossing dataset + any session-fetched Open Library books
  const combinedCatalog = useMemo(() => {
    const byId = new Map<string, Book>();
    for (const b of BOOKS_DATASET) {
      byId.set(b.id, b);
    }
    for (const b of liveBooksPool) {
      if (!byId.has(b.id)) {
        byId.set(b.id, b);
      }
    }
    return [...byId.values()];
  }, [liveBooksPool]);

  const mergeIntoLivePool = useCallback((booksToAdd: Book[]) => {
    if (booksToAdd.length === 0) return;
    setLiveBooksPool((prev) => {
      const existing = new Map(prev.map((b) => [b.id, b]));
      let changed = false;
      for (const b of booksToAdd) {
        if (!existing.has(b.id)) {
          existing.set(b.id, b);
          changed = true;
        }
      }
      return changed ? [...existing.values()] : prev;
    });
  }, []);

  // Load external target book when clicked from BookDetailModal ("Find Similar Books")
  useEffect(() => {
    if (!externalTargetBook) return;
    mergeIntoLivePool([externalTargetBook]);
    setSearchQuery(externalTargetBook.title);
    setSelectedTarget(externalTargetBook);
    setNotFoundQuery(null);
    setViewMode('recommended');
    fetchRelatedCandidatesByBook(externalTargetBook).then(mergeIntoLivePool);
    onClearExternalTarget?.();
  }, [externalTargetBook, mergeIntoLivePool, onClearExternalTarget]);

  // Filtered local autocomplete suggestions using punctuation-safe normalization
  const localSuggestions = useMemo(() => {
    const normQ = normalizeText(searchQuery);
    if (!normQ || normQ.length < 2) return [];
    const tokens = normQ.split(/\s+/).filter((t) => t.length >= 2);
    return combinedCatalog
      .filter((b) => {
        if (b.isNonBookItem) return false;
        const normTitle = normalizeText(b.title);
        const normAuthor = normalizeText(b.author);
        if (normTitle.includes(normQ) || normAuthor.includes(normQ)) return true;
        return tokens.length > 0 && tokens.every((t) => normTitle.includes(t) || normAuthor.includes(t));
      })
      .sort((a, b) => b.ratingsCount - a.ratingsCount)
      .slice(0, 6);
  }, [searchQuery, combinedCatalog]);

  // Live Open Library autocomplete when user types a title with few/no local matches
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3 || !isInputFocused) {
      setDropdownLiveResults([]);
      setIsLoadingSuggestions(false);
      return;
    }

    // If we already have an exact local canonical hit, no immediate network call needed
    const hasExactLocal = localSuggestions.some(
      (b) => normalizeText(extractBaseTitle(b.title)) === normalizeText(trimmed)
    );
    if (hasExactLocal && localSuggestions.length >= 3) {
      setDropdownLiveResults([]);
      setIsLoadingSuggestions(false);
      return;
    }

    let cancelled = false;
    setIsLoadingSuggestions(true);

    const timer = setTimeout(async () => {
      const results = await searchOpenLibraryBooks(trimmed, 6);
      if (cancelled) return;
      const localIdSet = new Set(localSuggestions.map((b) => b.id));
      const localBaseSet = new Set(localSuggestions.map((b) => normalizeText(extractBaseTitle(b.title))));
      const fresh = results.filter(
        (r) => !localIdSet.has(r.id) && !localBaseSet.has(normalizeText(extractBaseTitle(r.title)))
      );
      setDropdownLiveResults(fresh.slice(0, 5));
      setIsLoadingSuggestions(false);
    }, 380);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, isInputFocused, localSuggestions]);

  // Select a specific book and fetch thematic peers if it's outside the dense local CF clusters
  const selectBookAsTarget = useCallback(
    async (book: Book) => {
      setSearchQuery(book.title);
      setSelectedTarget(book);
      setNotFoundQuery(null);
      setIsInputFocused(false);
      setViewMode('recommended');
      mergeIntoLivePool([book]);

      // Enrich candidate pool with Open Library subject peers for books beyond the core dataset
      const isCoreBook = BOOKS_DATASET.some((b) => b.id === book.id);
      if (!isCoreBook) {
        setIsSearching(true);
        const peers = await fetchRelatedCandidatesByBook(book);
        mergeIntoLivePool(peers);
        setIsSearching(false);
      }
    },
    [mergeIntoLivePool]
  );

  // Explicit search execution (Enter key, Search button, or Quick Seed click)
  const executeSearch = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      setSearchQuery(trimmed);
      setIsInputFocused(false);
      setViewMode('recommended');

      // 1. Check for strong canonical match in combined local + cached catalog
      const localMatch = resolveCanonicalBook(trimmed, combinedCatalog, config.canonicalMatching);
      const normQ = normalizeText(extractBaseTitle(trimmed));
      const normMatchBase = localMatch ? normalizeText(extractBaseTitle(localMatch.title)) : '';
      const normMatchAuthor = localMatch ? normalizeText(localMatch.author) : '';

      const isStrongLocalHit = Boolean(
        localMatch &&
        (normMatchBase === normQ ||
          normMatchBase.startsWith(normQ) ||
          normQ.startsWith(normMatchBase) ||
          normMatchAuthor === normQ ||
          (normQ.length >= 4 && normMatchBase.includes(normQ)))
      );

      if (isStrongLocalHit && localMatch) {
        setSelectedTarget(localMatch);
        setNotFoundQuery(null);
        const isCore = BOOKS_DATASET.some((b) => b.id === localMatch.id);
        if (!isCore) {
          setIsSearching(true);
          const peers = await fetchRelatedCandidatesByBook(localMatch);
          mergeIntoLivePool(peers);
          setIsSearching(false);
        }
        return;
      }

      // 2. Otherwise query live Open Library bibliographic catalog
      setIsSearching(true);
      setNotFoundQuery(null);
      const liveMatches = await searchOpenLibraryBooks(trimmed, 8);

      if (liveMatches.length > 0) {
        const bestLive = resolveCanonicalBook(trimmed, liveMatches, config.canonicalMatching) || liveMatches[0];
        mergeIntoLivePool(liveMatches);
        setSelectedTarget(bestLive);
        setNotFoundQuery(null);

        const peers = await fetchRelatedCandidatesByBook(bestLive);
        mergeIntoLivePool(peers);
        setIsSearching(false);
        return;
      }

      // 3. Fallback to weak token local match if one exists, otherwise surface clear "Not Found" message
      setIsSearching(false);
      if (localMatch) {
        setSelectedTarget(localMatch);
        setNotFoundQuery(null);
      } else {
        setSelectedTarget(null);
        setNotFoundQuery(trimmed);
      }
    },
    [combinedCatalog, config.canonicalMatching, mergeIntoLivePool]
  );

  // Auto-resolve target book when typing pauses (works both with and without pressing Enter/Search)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;

    // Skip if selectedTarget already directly corresponds to the current query
    if (
      selectedTarget &&
      (normalizeText(selectedTarget.title) === normalizeText(trimmed) ||
        normalizeText(extractBaseTitle(selectedTarget.title)) === normalizeText(trimmed))
    ) {
      return;
    }

    // Immediate resolution when typing matches a local/cached canonical title or author strongly
    const localMatch = resolveCanonicalBook(trimmed, combinedCatalog, config.canonicalMatching);
    const normQ = normalizeText(extractBaseTitle(trimmed));
    const normBase = localMatch ? normalizeText(extractBaseTitle(localMatch.title)) : '';
    if (
      localMatch &&
      (normBase === normQ ||
        normalizeText(localMatch.title) === normQ ||
        (normQ.length >= 4 && normBase.startsWith(normQ)))
    ) {
      setSelectedTarget(localMatch);
      setNotFoundQuery(null);
      return;
    }

    // Otherwise wait briefly for typing pause, then auto-query live Open Library catalog
    if (trimmed.length < 3) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const liveMatches = await searchOpenLibraryBooks(trimmed, 8);
      if (cancelled) return;

      if (liveMatches.length > 0) {
        const bestLive = resolveCanonicalBook(trimmed, liveMatches, config.canonicalMatching) || liveMatches[0];
        mergeIntoLivePool(liveMatches);
        setSelectedTarget(bestLive);
        setNotFoundQuery(null);

        const peers = await fetchRelatedCandidatesByBook(bestLive);
        if (!cancelled) {
          mergeIntoLivePool(peers);
        }
      } else if (localMatch) {
        setSelectedTarget(localMatch);
        setNotFoundQuery(null);
      } else {
        setSelectedTarget(null);
        setNotFoundQuery(trimmed);
      }
      if (!cancelled) {
        setIsSearching(false);
      }
    }, 650);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, combinedCatalog, config.canonicalMatching, mergeIntoLivePool, selectedTarget]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchQuery);
  };

  // Execute Original Hybrid Pipeline on the resolved target book
  const recommendationResults = useMemo(() => {
    if (!selectedTarget) return null;
    return getRecommendations(selectedTarget, combinedCatalog, config, 'validated');
  }, [selectedTarget, combinedCatalog, config]);

  const allDropdownSuggestions = useMemo(() => {
    const uniqueById = new Map<string, Book>();
    for (const book of [...localSuggestions, ...dropdownLiveResults]) {
      if (!uniqueById.has(book.id)) {
        uniqueById.set(book.id, book);
      }
    }
    return [...uniqueById.values()];
  }, [localSuggestions, dropdownLiveResults]);

  return (
    <div className="space-y-8">
      {/* Hero Search Section */}
      <div className="relative rounded-2xl overflow-visible border border-stone-200 dark:border-slate-800 bg-stone-900 text-white shadow-xl">
        {/* Subtle background library ambiance */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 opacity-20 mix-blend-overlay">
            <img
              src="/src/assets/images/hero_library_ambiance_1794403669642.jpg"
              alt="Library"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-900/90 to-stone-900/80" />
        </div>

        <div className="relative p-6 sm:p-10 max-w-4xl space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-widest text-amber-300">
              Original Hybrid Recommender Engine
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance">
              Find literature connected by co-reading patterns &amp; semantic relevance.
            </h1>
            <p className="text-sm sm:text-base text-stone-300 max-w-2xl font-light leading-relaxed">
              Trained on Book-Crossing &amp; Google Colab interaction matrices with live Open Library catalog lookup, canonical title resolution, and strict quality thresholds.
            </p>
          </div>

          {/* Search Form Bar with Submit Button + Live Autocomplete Suggestions */}
          <div className="relative max-w-2xl">
            <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1 flex items-center">
                <Search className="absolute left-4 w-5 h-5 text-stone-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setTimeout(() => setIsInputFocused(false), 260)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any book title or author (e.g. Atomic Habits, Sherlock Holmes, Hobbit)..."
                  className="w-full pl-12 pr-28 py-3.5 bg-white/10 dark:bg-black/30 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  disabled={isSearching || searchQuery.trim().length === 0}
                  className="absolute right-2 px-4 py-1.5 text-xs font-semibold rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-stone-950 transition-colors flex items-center gap-1.5"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Searching</span>
                    </>
                  ) : (
                    <span>Search</span>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`px-3.5 py-3 text-xs font-medium rounded-xl border transition-colors flex items-center justify-center gap-1.5 shrink-0 ${
                  showFilters
                    ? 'bg-amber-400 border-amber-400 text-stone-950 font-semibold'
                    : 'bg-white/10 border-white/20 hover:bg-white/20 text-stone-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Model Tuning</span>
              </button>
            </form>

            {/* Live Autocomplete Suggestions Dropdown */}
            {isInputFocused && (allDropdownSuggestions.length > 0 || isLoadingSuggestions) && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-stone-100 dark:divide-slate-800 text-stone-900 dark:text-stone-100 max-h-96 overflow-y-auto">
                <div className="p-2 px-3 text-[10px] uppercase font-mono tracking-wider text-stone-500 bg-stone-50 dark:bg-slate-800/60 flex items-center justify-between">
                  <span>
                    Matching Books ({allDropdownSuggestions.length})
                  </span>
                  {isLoadingSuggestions && (
                    <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Searching global catalog...
                    </span>
                  )}
                </div>
                {allDropdownSuggestions.map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectBookAsTarget(book);
                    }}
                    className="w-full text-left p-3 hover:bg-amber-50 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors text-xs"
                  >
                    <BookCover key={book.id} book={book} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-stone-900 dark:text-stone-100 line-clamp-1">
                        {book.title}
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                        by {book.author} · {book.year} · {book.genres.slice(0, 2).join(', ')}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Quick Seeds */}
            <div className="flex items-center gap-2 mt-3 flex-wrap text-xs text-stone-300">
              <span className="text-stone-400">Quick Test Titles:</span>
              {quickSeeds.map((seed) => (
                <button
                  key={seed}
                  type="button"
                  onClick={() => executeSearch(seed)}
                  className={`hover:text-white transition-colors underline decoration-dotted underline-offset-4 ${
                    searchQuery.toLowerCase() === seed.toLowerCase() ? 'text-amber-300 font-semibold' : ''
                  }`}
                >
                  {seed}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Model Parameter Tuning Drawer */}
      {showFilters && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-slate-800">
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                Hybrid Model Hyperparameters &amp; Quality Gates
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Configure collaborative vs content-based balance and enforce validation criteria 1 through 5.
              </p>
            </div>
            <button
              onClick={() => setConfig(DEFAULT_CONFIG)}
              className="text-xs font-mono text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 underline"
            >
              Reset Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
            {/* Colab Original Hybrid Weights Display */}
            <div className="space-y-2 p-3.5 bg-stone-50 dark:bg-slate-800/40 rounded-lg border border-stone-200 dark:border-slate-800">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  Colab Hybrid Ensemble Weights
                </span>
                <span className="font-mono text-stone-500 text-[11px]">
                  40% CF / 40% CB / 20% Pop
                </span>
              </div>
              <div className="space-y-1.5 text-[11px] text-stone-600 dark:text-stone-400 font-mono">
                <div className="flex justify-between">
                  <span>Collaborative (w_cf):</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{config.w_cf.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Content TF-IDF (w_cb):</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{config.w_cb.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bayesian Popularity (w_pop):</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">{config.w_pop.toFixed(2)}</span>
                </div>
              </div>
              <p className="text-[10px] text-stone-500 leading-tight pt-1 border-t border-stone-200 dark:border-slate-700">
                Formula: Score = 0.40 &middot; CF + 0.40 &middot; CB + 0.20 &middot; Pop (Bayesian m=50, C=7.63).
              </p>
            </div>

            {/* Confidence Threshold tau */}
            <div className="space-y-2 p-3.5 bg-stone-50 dark:bg-slate-800/40 rounded-lg border border-stone-200 dark:border-slate-800">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  Strict Cutoff Threshold (&tau; = {config.confidenceThreshold.toFixed(2)})
                </span>
                <span className="font-mono text-stone-500">Rule 5 Active</span>
              </div>
              <input
                type="range"
                min="0.15"
                max="0.65"
                step="0.01"
                value={config.confidenceThreshold}
                onChange={(e) => setConfig({ ...config, confidenceThreshold: parseFloat(e.target.value) })}
                className="w-full accent-amber-600"
              />
              <p className="text-[11px] text-stone-500 leading-tight">
                Returns fewer than 10 results if reliable scores drop below &tau; to prevent irrelevant padding.
              </p>
            </div>

            {/* Quality Feature Toggles */}
            <div className="space-y-2.5 p-3.5 bg-stone-50 dark:bg-slate-800/40 rounded-lg border border-stone-200 dark:border-slate-800">
              <span className="font-semibold text-stone-800 dark:text-stone-200 block">
                Quality Validation Enforcements
              </span>
              <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-300">
                <input
                  type="checkbox"
                  checked={config.penalizeAuthorOnly}
                  onChange={(e) => setConfig({ ...config, penalizeAuthorOnly: e.target.checked })}
                  className="rounded text-amber-600"
                />
                <span>Rule 2: Penalize Author Similarity Alone</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-300">
                <input
                  type="checkbox"
                  checked={config.canonicalMatching}
                  onChange={(e) => setConfig({ ...config, canonicalMatching: e.target.checked })}
                  className="rounded text-amber-600"
                />
                <span>Rule 3: Canonical Title Matching</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-300">
                <input
                  type="checkbox"
                  checked={config.deduplicateEditions}
                  onChange={(e) => setConfig({ ...config, deduplicateEditions: e.target.checked })}
                  className="rounded text-amber-600"
                />
                <span>Rule 4: Deduplicate Editions</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-stone-700 dark:text-stone-300">
                <input
                  type="checkbox"
                  checked={config.excludeNonBooks}
                  onChange={(e) => setConfig({ ...config, excludeNonBooks: e.target.checked })}
                  className="rounded text-amber-600"
                />
                <span>Rule 4: Exclude Non-Books (Cassettes/Calendars)</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Not Found Feedback State (Never silently fall back to unrelated book) */}
      {notFoundQuery && !selectedTarget && (
        <div className="p-10 text-center bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl space-y-3">
          <BookX className="w-10 h-10 text-stone-400 mx-auto" />
          <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
            No matching book found for &ldquo;{notFoundQuery}&rdquo;
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
            Try checking the spelling, entering the author&apos;s name, or choosing one of the benchmark titles above.
          </p>
        </div>
      )}

      {/* Active Target Book + Hybrid Recommendations */}
      {selectedTarget && recommendationResults && (
        <>
          {/* Target Book Canonical Resolution Card (Demonstrating Criterion 3) */}
          <div className="p-5 bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5">
            <div className="flex items-center gap-4">
              <BookCover key={selectedTarget.id} book={selectedTarget} size="sm" />
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Resolved Canonical Work
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Rule 3 Enforced</span>
                  {isSearching && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Fetching related peers...
                      </span>
                    </>
                  )}
                </div>
                <h2 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                  {selectedTarget.title}
                </h2>
                <div className="text-xs text-stone-600 dark:text-stone-400">
                  by <span className="font-medium text-stone-900 dark:text-stone-200">{selectedTarget.author}</span>
                  <span className="mx-2">·</span>
                  <span className="font-mono tabular-nums">{selectedTarget.year}</span>
                  <span className="mx-2">·</span>
                  <span className="font-mono tabular-nums">{selectedTarget.rating.toFixed(2)} ★</span>
                  <span className="mx-2">·</span>
                  <span>{selectedTarget.genres.join(', ')}</span>
                </div>
                {selectedTarget.editionType !== 'canonical' && (
                  <div className="text-[11px] text-amber-600 dark:text-amber-400">
                    Notice: Special edition &ldquo;{selectedTarget.title}&rdquo; requested; recommender resolves its canonical work footprint.
                  </div>
                )}
              </div>
            </div>

            {/* Audit Badges for this query */}
            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0 text-xs font-mono">
              <div className="px-2.5 py-1 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700 flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Canonical Edition: {selectedTarget.year}</span>
              </div>
              <div className="px-2.5 py-1 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700 flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                <CopyX className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{recommendationResults.benchmarkStats.duplicatesRemovedCount} Duplicates Merged</span>
              </div>
              <div className="px-2.5 py-1 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700 flex items-center gap-1.5 text-stone-700 dark:text-stone-300">
                <FilterX className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{recommendationResults.benchmarkStats.nonBooksRemovedCount} Non-Books Filtered</span>
              </div>
            </div>
          </div>

          {/* Results Header with View Mode Segmented Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-stone-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
                  Recommendations
                </h3>
                <span className="text-sm font-mono text-stone-500 tabular-nums">
                  ({recommendationResults.retained.length} books)
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Rule 5 compliant: Returning {recommendationResults.retained.length} high-confidence recommendations (&ge; {config.confidenceThreshold.toFixed(2)}) rather than padding to 10 with irrelevant titles.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-lg text-xs font-medium">
              <button
                onClick={() => setViewMode('recommended')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'recommended'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-white shadow-xs font-semibold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                Retained ({recommendationResults.retained.length})
              </button>
              <button
                onClick={() => setViewMode('suppressed')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'suppressed'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-white shadow-xs font-semibold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                Suppressed by Cutoff ({recommendationResults.suppressedByThreshold.length})
              </button>
              <button
                onClick={() => setViewMode('duplicates')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'duplicates'
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-white shadow-xs font-semibold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                Filtered Duplicates &amp; Non-Books (
                {recommendationResults.filteredDuplicates.length + recommendationResults.filteredNonBooks.length})
              </button>
            </div>
          </div>

          {/* Main Content Grid based on View Mode */}
          {viewMode === 'recommended' && (
            <>
              {recommendationResults.retained.length === 0 ? (
                <div className="p-12 text-center bg-stone-50 dark:bg-slate-900 rounded-xl border border-stone-200 dark:border-slate-800">
                  <Sparkles className="w-8 h-8 text-stone-400 mx-auto mb-3" />
                  <h4 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                    No recommendations above threshold &tau; = {config.confidenceThreshold}
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                    Per Quality Rule 5, the model strictly refuses to display irrelevant low-similarity books. Try lowering &tau; in Model Tuning.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {recommendationResults.retained.map((item, idx) => (
                    <BookCard
                      key={item.book.id}
                      item={item}
                      rank={idx + 1}
                      onSelect={onSelectBookDetail}
                      isSaved={savedBookIds.has(item.book.id)}
                      onToggleSave={onToggleSave}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* Suppressed Items Tab (Rule 5 transparency) */}
          {viewMode === 'suppressed' && (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg text-xs text-amber-900 dark:text-amber-200">
                <strong>Rule 5 Quality Assurance:</strong> The following {recommendationResults.suppressedByThreshold.length} candidates were evaluated but excluded because their hybrid score fell below &tau; = {config.confidenceThreshold.toFixed(2)}. In unvalidated systems, these are carelessly appended to fill a quota of 10 results.
              </div>

              <div className="divide-y divide-stone-200 dark:divide-slate-800 border border-stone-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                {recommendationResults.suppressedByThreshold.map((item) => (
                  <div
                    key={item.book.id}
                    onClick={() => onSelectBookDetail(item)}
                    className="p-4 flex items-center justify-between hover:bg-stone-50 dark:hover:bg-slate-800/50 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <BookCover key={item.book.id} book={item.book} size="sm" />
                      <div>
                        <h4 className="font-serif font-semibold text-sm text-stone-900 dark:text-stone-100">
                          {item.book.title}
                        </h4>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          by {item.book.author} · {item.book.genres[0]} · {item.book.year}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-xs font-semibold text-stone-500 dark:text-stone-400">
                        Score: {item.scores.hybridScore.toFixed(3)}
                      </div>
                      <div className="text-[11px] text-rose-600 dark:text-rose-400">
                        Below &tau; threshold ({config.confidenceThreshold.toFixed(2)})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filtered Duplicates & Non-Books Tab (Rule 4 transparency) */}
          {viewMode === 'duplicates' && (
            <div className="space-y-4">
              <div className="p-4 bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 rounded-lg text-xs text-stone-700 dark:text-stone-300">
                <strong>Rule 4 Quality Assurance:</strong> Non-book items (study guides, audio cassettes, calendars) and duplicate editions of retained books are purged before ranking.
              </div>

              <div className="divide-y divide-stone-200 dark:divide-slate-800 border border-stone-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                {[...recommendationResults.filteredDuplicates, ...recommendationResults.filteredNonBooks].map((item) => (
                  <div key={item.book.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <BookCover key={item.book.id} book={item.book} size="sm" />
                      <div>
                        <h4 className="font-serif font-semibold text-sm text-stone-900 dark:text-stone-100 line-through opacity-70">
                          {item.book.title}
                        </h4>
                        <div className="text-xs text-stone-500">
                          by {item.book.author} · {item.book.editionType}
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-xs">
                      <span className="font-mono text-rose-600 dark:text-rose-400 font-medium">
                        {item.filterStatus === 'filtered_non_book' ? 'Non-Book Excluded' : 'Duplicate Edition Merged'}
                      </span>
                      <div className="text-[11px] text-stone-500">
                        {item.duplicateOf ? `Merged into: ${item.duplicateOf}` : 'Purged from dataset'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
