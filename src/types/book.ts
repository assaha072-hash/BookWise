export type EditionType =
  | 'canonical'
  | 'special_edition'
  | 'mass_market'
  | 'audio_cassette'
  | 'study_guide'
  | 'calendar';

export interface Book {
  id: string;
  canonicalId: string;
  title: string;
  canonicalTitle: string;
  author: string;
  year: number;
  publisher: string;
  isbn: string;
  genres: string[];
  rating: number; // 1-5 scale
  ratingsCount: number;
  coverUrl: string;
  description: string;
  isNonBookItem?: boolean;
  editionType: EditionType;
  features: {
    topics: string[];
    tone: string;
    pace: string;
    complexity: 'accessible' | 'moderate' | 'challenging';
  };
}

export interface RecommendationScoreBreakdown {
  hybridScore: number;
  cfScore: number;
  cbfScore: number;
  popScore: number; // Bayesian popularity score
  authorMatch: boolean;
  authorPenaltyApplied: boolean;
  genreOverlapRatio: number;
  confidence: 'high' | 'moderate' | 'marginal';
  isSuppressedByThreshold: boolean;
  matchReasons: string[];
}

export interface RecommendationItem {
  book: Book;
  scores: RecommendationScoreBreakdown;
  filterStatus: 'retained' | 'filtered_threshold' | 'filtered_duplicate' | 'filtered_non_book';
  duplicateOf?: string;
}

export interface ModelConfig {
  w_cf: number; // Colab default: 0.40
  w_cb: number; // Colab default: 0.40
  w_pop: number; // Colab default: 0.20
  alpha: number; // legacy balance alias
  confidenceThreshold: number; // tau minimum score (0.15 - 0.20 in Colab cell 30/31)
  strictRelevanceFilter: boolean;
  penalizeAuthorOnly: boolean;
  canonicalMatching: boolean;
  deduplicateEditions: boolean;
  excludeNonBooks: boolean;
  maxResults: number;
}

export interface BenchmarkCase {
  id: string;
  query: string;
  expectedCanonicalTitle: string;
  author: string;
  description: string;
}

export interface BenchmarkEvaluation {
  caseInfo: BenchmarkCase;
  resolvedTarget: Book;
  candidatePoolSize: number;
  naiveOutputs: RecommendationItem[];
  validatedOutputs: RecommendationItem[];
  metrics: {
    relevancePrecision: number; // % of retained books that are genuinely relevant
    authorBiasDamped: boolean;
    duplicatesEliminated: number;
    nonBooksRemoved: number;
    reliableReturnedCount: number;
    cappedUnderTen: boolean;
    missingCoversRescued: number;
  };
  limitations: string[];
}

export interface ValidationSummaryItem {
  ruleNumber: number;
  ruleTitle: string;
  ruleDescription: string;
  passed: boolean;
  evidence: string;
}
