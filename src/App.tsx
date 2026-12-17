import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SearchAndRecommend } from './components/SearchAndRecommend';
import { ValidationSuite } from './components/ValidationSuite';
import { BookDetailModal } from './components/BookDetailModal';
import { Book, RecommendationItem } from './types/book';

export default function App() {
  const [activeTab, setActiveTab] = useState<'recommend' | 'validation'>('recommend');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [savedBookIds, setSavedBookIds] = useState<Set<string>>(() => {
    return new Set(['b-hobbit-canonical', 'b-1984-canonical']);
  });
  const [selectedModalItem, setSelectedModalItem] = useState<RecommendationItem | null>(null);
  const [pivotBook, setPivotBook] = useState<Book | null>(null);

  // Sync dark class with document.documentElement for Tailwind v4 custom variant
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const handleToggleSave = (bookId: string) => {
    setSavedBookIds((prev) => {
      const next = new Set(prev);
      if (next.has(bookId)) {
        next.delete(bookId);
      } else {
        next.add(bookId);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-slate-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors selection:bg-amber-200 dark:selection:bg-amber-900">
      {/* 3-Zone Top Bar Contract Navigation */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        onRunAudit={() => setActiveTab('validation')}
      />

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'recommend' && (
          <SearchAndRecommend
            onSelectBookDetail={setSelectedModalItem}
            savedBookIds={savedBookIds}
            onToggleSave={handleToggleSave}
            externalTargetBook={pivotBook}
            onClearExternalTarget={() => setPivotBook(null)}
          />
        )}

        {activeTab === 'validation' && (
          <ValidationSuite onSelectBookDetail={setSelectedModalItem} />
        )}
      </main>

      {/* Book Detail Modal */}
      <BookDetailModal
        item={selectedModalItem}
        onClose={() => setSelectedModalItem(null)}
        isSaved={selectedModalItem ? savedBookIds.has(selectedModalItem.book.id) : false}
        onToggleSave={selectedModalItem ? handleToggleSave : undefined}
        onExploreSimilar={(book) => {
          setPivotBook(book);
          setActiveTab('recommend');
        }}
      />

      {/* Clean Footer */}
      <footer className="border-t border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 transition-colors mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-stone-800 dark:text-stone-200">
              BookWise
            </span>
            <span>·</span>
            <span>Original Hybrid Recommender</span>
            <span>·</span>
            <span>Google Colab &amp; Book-Crossing</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('recommend')}
              className="hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              Recommendations
            </button>
            <button
              onClick={() => setActiveTab('validation')}
              className="hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              8 Quality Criteria Audit
            </button>
            <span className="text-stone-400">© 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
