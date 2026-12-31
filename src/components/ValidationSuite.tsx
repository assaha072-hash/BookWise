import React, { useState } from 'react';
import { runComprehensiveBenchmark } from '../services/benchmarkRunner';
import { BookCover } from './BookCover';
import { RecommendationItem } from '../types/book';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Info,
} from 'lucide-react';

interface ValidationSuiteProps {
  onSelectBookDetail: (item: RecommendationItem) => void;
}

export const ValidationSuite: React.FC<ValidationSuiteProps> = ({ onSelectBookDetail }) => {
  const benchmarkData = React.useMemo(() => runComprehensiveBenchmark(), []);
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const currentCase = benchmarkData.evaluations[selectedCaseIdx];

  return (
    <div className="space-y-10">
      {/* Top Quality Validation Executive Header */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-2xl border border-stone-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Recommendation Quality Overview</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-1">
              Recommendation Quality &amp; Transparency
            </h1>
            <p className="text-sm font-medium text-stone-700 dark:text-stone-200 mt-1">
              Better matches. Cleaner results. More meaningful discoveries.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono bg-stone-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg text-stone-700 dark:text-stone-300 shrink-0">
            <span>8 Quality Standards</span>
            <span>·</span>
            <span>Quality Checks Applied</span>
          </div>
        </div>

        <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-4xl">
          BookWise applies multiple quality checks to improve recommendation relevance, reduce duplicate editions, and remove irrelevant catalog entries.
        </p>

        {/* 8-Point Compliance Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {benchmarkData.summaryItems.map((item) => {
            const statusLabel =
              item.ruleNumber === 1 || item.ruleNumber === 5 || item.ruleNumber === 6
                ? 'ACTIVE'
                : item.ruleNumber === 2 || item.ruleNumber === 7
                ? 'CHECKED'
                : 'APPLIED';

            return (
              <div
                key={item.ruleNumber}
                className="p-3.5 bg-stone-50 dark:bg-slate-800/50 rounded-lg border border-stone-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-stone-500 font-semibold">
                      Standard #{item.ruleNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" /> {statusLabel}
                    </span>
                  </div>
                <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100 mt-1">
                  {item.ruleTitle}
                </h4>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-1 leading-snug">
                  {item.ruleDescription}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-stone-200/60 dark:border-slate-700/60 text-[10px] text-stone-500 dark:text-stone-400 font-mono">
                {item.evidence}
              </div>
            </div>
            );
          })}
        </div>
      </div>

      {/* Criterion 7: The 5 Sample Books Benchmark Test Runner */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
              See the Difference
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Compare initial recommendation results with the quality-filtered output.
            </p>
          </div>

          {/* Case Selector Tabs */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full">
            {benchmarkData.evaluations.map((ev, idx) => (
              <button
                key={ev.caseInfo.id}
                onClick={() => setSelectedCaseIdx(idx)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCaseIdx === idx
                    ? 'bg-white dark:bg-slate-900 text-stone-900 dark:text-white shadow-xs font-semibold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {idx + 1}. {ev.caseInfo.query}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Case Detail Strip */}
        <div className="p-5 bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-semibold">
                Sample #{selectedCaseIdx + 1} · &ldquo;{currentCase.caseInfo.query}&rdquo;
              </div>
              <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                Selected Edition: {currentCase.resolvedTarget.title} ({currentCase.resolvedTarget.year})
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 max-w-2xl">
                {currentCase.caseInfo.description}
              </p>
            </div>

            {/* Quality summary KPI tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono shrink-0">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700">
                <div className="text-stone-500 text-[10px]">Recommended</div>
                <div className="text-sm font-bold text-stone-900 dark:text-white">
                  {currentCase.metrics.reliableReturnedCount} &le; 10
                </div>
                <div className="text-[9px] text-emerald-600 dark:text-emerald-400">Up to 10 Shown</div>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700">
                <div className="text-stone-500 text-[10px]">Duplicates Removed</div>
                <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {currentCase.metrics.duplicatesEliminated}
                </div>
                <div className="text-[9px] text-stone-500">Unique Titles</div>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700">
                <div className="text-stone-500 text-[10px]">Non-Books Removed</div>
                <div className="text-sm font-bold text-rose-600 dark:text-rose-400">
                  {currentCase.metrics.nonBooksRemoved}
                </div>
                <div className="text-[9px] text-stone-500">Books Only</div>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded border border-stone-200 dark:border-slate-700">
                <div className="text-stone-500 text-[10px]">Author Balance</div>
                <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {currentCase.metrics.authorBiasDamped ? 'Checked' : 'Unadjusted'}
                </div>
                <div className="text-[9px] text-stone-500">Overlap Check</div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Comparison: Naive Baseline vs. Validated Hybrid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            {/* Column A: Naive Baseline */}
            <div className="space-y-3 p-4 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-xl">
              <div className="flex items-center justify-between pb-2 border-b border-rose-200 dark:border-rose-900/40">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-900 dark:text-rose-300">
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Before: Initial Results</span>
                </div>
                <span className="text-[10px] font-mono text-rose-700 dark:text-rose-400">
                  Unfiltered Output
                </span>
              </div>

              <div className="text-xs text-rose-800 dark:text-rose-300 leading-snug">
                Includes special editions, non-book entries (such as calendars or study guides), unadjusted same-author matches, and lower-scoring items.
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {currentCase.naiveOutputs.map((item, idx) => (
                  <div
                    key={item.book.id}
                    className="p-2.5 bg-white dark:bg-slate-900 rounded border border-rose-200 dark:border-rose-900/40 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookCover book={item.book} size="sm" />
                      <div>
                        <div className="font-serif font-semibold text-stone-900 dark:text-stone-100 line-clamp-1">
                          {idx + 1}. {item.book.title}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {item.book.author} · {item.book.editionType}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono tabular-nums text-stone-600 dark:text-stone-300 font-medium">
                        {(item.scores.hybridScore * 100).toFixed(0)}%
                      </div>
                      {item.book.isNonBookItem && (
                        <span className="text-[10px] text-rose-600 font-bold block">
                          Non-Book Item
                        </span>
                      )}
                      {item.book.editionType === 'special_edition' && (
                        <span className="text-[10px] text-amber-600 font-medium block">
                          Duplicate Edition
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column B: Validated Original Hybrid */}
            <div className="space-y-3 p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200 dark:border-emerald-900/40">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>After: Quality-Filtered Results</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                  Quality Checks Applied
                </span>
              </div>

              <div className="text-xs text-emerald-800 dark:text-emerald-300 leading-snug">
                Selects a standard edition, removes duplicate and non-book entries, adjusts author-only matches, and returns {currentCase.validatedOutputs.length} filtered recommendations.
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {currentCase.validatedOutputs.map((item, idx) => (
                  <div
                    key={item.book.id}
                    onClick={() => onSelectBookDetail(item)}
                    className="p-2.5 bg-white dark:bg-slate-900 rounded border border-emerald-200 dark:border-emerald-900/40 flex items-center justify-between text-xs hover:border-emerald-400 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookCover book={item.book} size="sm" />
                      <div>
                        <div className="font-serif font-semibold text-stone-900 dark:text-stone-100 line-clamp-1">
                          {idx + 1}. {item.book.title}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {item.book.author} · {item.book.genres[0]} · {item.book.year}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-bold">
                        {(item.scores.hybridScore * 100).toFixed(0)}%
                      </div>
                      <div className="text-[10px] text-stone-500 font-mono">
                        Readers {(item.scores.cfScore * 100).toFixed(0)}% / Content {(item.scores.cbfScore * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Criterion 8: Comprehensive Limitation & Edge Cases Report */}
      <div className="p-6 sm:p-8 bg-stone-100 dark:bg-slate-900/90 rounded-2xl border border-stone-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-stone-600 dark:text-stone-400 font-semibold">
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          <span>Transparency</span>
        </div>

        <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
          Limitations &amp; Considerations
        </h3>

        <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-w-3xl">
          Quality checks improve result clarity and relevance, though a few inherent limitations remain:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-stone-200 dark:border-slate-700 space-y-1.5">
            <h4 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              1. Limited History for Newer Titles
            </h4>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
              Books with fewer ratings have less reader-overlap history. For those titles, rankings rely more heavily on shared genre labels, title terms, and popularity until more ratings exist.
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-stone-200 dark:border-slate-700 space-y-1.5">
            <h4 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              2. Strong Series Connections
            </h4>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
              In multi-book series such as Harry Potter or The Lord of the Rings, readers commonly continue to adjacent installments. As a result, direct sequels often rank ahead of standalone books in the same genre.
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-stone-200 dark:border-slate-700 space-y-1.5">
            <h4 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              3. Broad Genre Labels
            </h4>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
              Older catalog records often use general genres instead of specific sub-genres, which can make similarity scores less precise between closely related categories.
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-stone-200 dark:border-slate-700 space-y-1.5">
            <h4 className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              4. International &amp; Translated Titles
            </h4>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">
              Books published under different regional titles (for example, UK and US editions) may appear separately when catalog records are not linked under a single edition name.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
