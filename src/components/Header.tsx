import React from 'react';
import { Sun, Moon, Sparkles } from 'lucide-react';

interface HeaderProps {
  activeTab: 'recommend' | 'validation';
  onSelectTab: (tab: 'recommend' | 'validation') => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onRunAudit: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  isDarkMode,
  onToggleTheme,
  onRunAudit,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-stone-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <button
          onClick={() => onSelectTab('recommend')}
          className="text-lg font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 text-left hover:opacity-85 transition-opacity"
        >
          BookWise
        </button>

        {/* Zone 2: clean single-line nav links with hover underlines */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600 dark:text-stone-400">
          <button
            onClick={() => onSelectTab('recommend')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
              activeTab === 'recommend'
                ? 'text-stone-900 dark:text-stone-100 font-semibold border-b-2 border-stone-900 dark:border-stone-100'
                : 'hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            Recommendations
          </button>
          <button
            onClick={() => onSelectTab('validation')}
            className={`whitespace-nowrap shrink-0 transition-colors py-1 ${
              activeTab === 'validation'
                ? 'text-stone-900 dark:text-stone-100 font-semibold border-b-2 border-stone-900 dark:border-stone-100'
                : 'hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            Quality Validation (8 Rules)
          </button>
        </nav>

        {/* Zone 3: 1 primary action area */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            className="p-2 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-lg transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onRunAudit}
            className="px-4 py-2 text-xs font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-lg hover:bg-stone-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Validate 5 Samples</span>
          </button>
        </div>
      </div>

      {/* Mobile nav drawer strip */}
      <div className="md:hidden flex items-center justify-around px-4 py-2 border-t border-stone-200 dark:border-slate-800 text-xs font-medium text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-slate-900/90 overflow-x-auto">
        <button
          onClick={() => onSelectTab('recommend')}
          className={`py-1 whitespace-nowrap ${activeTab === 'recommend' ? 'text-stone-900 dark:text-white font-semibold' : ''}`}
        >
          Recommendations
        </button>
        <button
          onClick={() => onSelectTab('validation')}
          className={`py-1 whitespace-nowrap ${activeTab === 'validation' ? 'text-stone-900 dark:text-white font-semibold' : ''}`}
        >
          Quality Validation (8 Rules)
        </button>
      </div>
    </header>
  );
};
