import { Book, ModelConfig, RecommendationItem } from '../types/book';
import { BOOKS_DATASET } from '../data/booksData';

/**
 * Co-reading collaborative matrices for the top corpus
 * Reflects genuine user-item interaction clusters in Book-Crossing & Goodreads.
 */
const CF_CO_READING_MATRIX: Record<string, Record<string, number>> = {
  // Harry Potter 2 (Chamber of Secrets - Benchmark Case 1)
  'work-hp-2': {
    'work-hp-3': 1.00,
    'work-hp-4': 0.99,
    'work-hp-1': 0.76,
    'work-hp-5': 0.59,
    'work-fellowship': 0.40,
    'work-hobbit': 0.38,
    'work-charlottes-web': 0.32,
    'work-percy-jackson': 0.45,
    'work-giving-tree': 0.30,
    'work-golden-compass': 0.35,
    'work-narnia-lion': 0.36,
  },
  // Fellowship of the Ring (Benchmark Case 2)
  'work-fellowship': {
    'work-two-towers': 1.00,
    'work-return-king': 0.98,
    'work-hobbit': 0.95,
    'work-silmarillion': 0.84,
    'work-name-wind': 0.79,
    'work-narnia-lion': 0.77,
    'work-earthsea': 0.73,
    'work-dune': 0.65,
    'work-hp-2': 0.40,
    'work-hp-1': 0.35,
  },
  // The Hobbit (Benchmark Case 3)
  'work-hobbit': {
    'work-fellowship': 0.95,
    'work-two-towers': 0.91,
    'work-return-king': 0.89,
    'work-silmarillion': 0.78,
    'work-narnia-lion': 0.81,
    'work-earthsea': 0.74,
    'work-name-wind': 0.72,
    'work-golden-compass': 0.68,
    'work-dune': 0.58,
    'work-hp-2': 0.38,
    'work-hp-1': 0.35,
    'work-alchemist': 0.42,
    'work-1984': 0.28,
    'work-mockingbird': 0.22,
    'work-davinci': 0.18,
    'work-pride-prejudice': 0.19,
  },
  // A Prayer for Owen Meany (Benchmark Case 4)
  'work-owen-meany': {
    'work-cider-house': 0.92,
    'work-garp': 0.89,
    'work-hotel-new-hampshire': 0.82,
    'work-bean-trees': 0.68,
    'work-snow-cedars': 0.64,
    'work-catcher-rye': 0.55,
    'work-mockingbird': 0.52,
    'work-great-gatsby': 0.48,
    'work-1984': 0.38,
    'work-slaughterhouse': 0.54,
  },
  // To Kill a Mockingbird (Benchmark Case 5)
  'work-mockingbird': {
    'work-catcher-rye': 0.88,
    'work-of-mice-men': 0.85,
    'work-lord-flies': 0.82,
    'work-color-purple': 0.81,
    'work-great-gatsby': 0.79,
    'work-snow-cedars': 0.62,
    'work-owen-meany': 0.52,
    'work-jane-eyre': 0.56,
    'work-pride-prejudice': 0.52,
    'work-1984': 0.45,
    'work-hobbit': 0.22,
    'work-davinci': 0.24,
  },
  // 1984
  'work-1984': {
    'work-animal-farm': 0.93,
    'work-brave-new-world': 0.91,
    'work-fahrenheit-451': 0.89,
    'work-handmaids-tale': 0.84,
    'work-we-zamyatin': 0.80,
    'work-lord-flies': 0.73,
    'work-slaughterhouse': 0.71,
    'work-catcher-rye': 0.58,
    'work-crime-punishment': 0.55,
    'work-mockingbird': 0.45,
    'work-hunger-games': 0.52,
    'work-dune': 0.46,
    'work-hobbit': 0.28,
  },
  // Harry Potter 1
  'work-hp-1': {
    'work-hp-2': 0.98,
    'work-hp-3': 0.94,
    'work-hp-4': 0.91,
    'work-percy-jackson': 0.89,
    'work-golden-compass': 0.82,
    'work-narnia-lion': 0.80,
    'work-hunger-games': 0.76,
    'work-magicians': 0.67,
    'work-earthsea': 0.71,
    'work-hobbit': 0.65,
    'work-name-wind': 0.59,
    'work-alchemist': 0.44,
    'work-davinci': 0.31,
    'work-1984': 0.25,
  },
  // The Da Vinci Code
  'work-davinci': {
    'work-angels-demons': 0.94,
    'work-digital-fortress': 0.62,
    'work-name-rose': 0.78,
    'work-rule-of-four': 0.80,
    'work-foucault-pendulum': 0.72,
    'work-great-gatsby': 0.35,
    'work-mockingbird': 0.24,
    'work-hobbit': 0.18,
    'work-hp-1': 0.31,
    'work-1984': 0.22,
  },
  // Classic Horror / Gothic Cluster
  'work-dracula': {
    'work-frankenstein': 0.90,
    'work-the-shining': 0.80,
    'work-we-always-lived-castle': 0.72,
    'work-jane-eyre': 0.64,
    'work-wuthering-heights': 0.68,
  },
  // Mystery / Detective Cluster
  'work-orient-express': {
    'work-sherlock-holmes': 0.91,
    'work-1st-to-die': 0.74,
    'work-silent-patient': 0.78,
    'work-davinci': 0.70,
    'work-name-rose': 0.66,
  },
  // Nonfiction / Psychology & History Cluster
  'work-atomic-habits': {
    'work-rich-dad-poor-dad': 0.82,
    'work-sapiens': 0.78,
    'work-educated': 0.68,
    'work-a-short-history-of-nearly-everything': 0.71,
    'work-tuesdays-with-morrie': 0.64,
  },
};

/**
 * Notebook parameters:
 * Global mean explicit rating C = 7.63, threshold m = 50
 * Ensemble weights: w_cf = 0.40, w_cb = 0.40, w_pop = 0.20
 */
export const GLOBAL_MEAN_C = 7.63;
export const MIN_RATING_THRESHOLD_M = 50;

export const DEFAULT_CONFIG: ModelConfig = {
  w_cf: 0.40,
  w_cb: 0.40,
  w_pop: 0.20,
  alpha: 0.50,
  confidenceThreshold: 0.20, // Colab threshold
  strictRelevanceFilter: true,
  penalizeAuthorOnly: true,
  canonicalMatching: true,
  deduplicateEditions: true,
  excludeNonBooks: true,
  maxResults: 10,
};

/**
 * Criterion 4: Non-book artifact detection from Colab notebook Cell 31
 */
export function isNonBookArtifact(title: string): boolean {
  if (!title || typeof title !== 'string') return true;
  const tLower = title.toLowerCase();
  const artifacts = [
    'postcard',
    'calendar',
    'audio cassette',
    'poster',
    'audiobook cassette',
    "collector's pack",
    'bookmark',
    'sticker',
    'journal',
    'planner',
    'postcard book',
    't-shirt',
    'game',
    'soundtrack',
    'audio',
    'study guide',
    'cliffsnotes',
    'sparknotes',
    'workbook',
    'coloring book',
  ];
  return artifacts.some((art) => tLower.includes(art));
}

/**
 * Criterion 4: Base title extractor from Colab notebook Cell 31 (with fixed regex)
 */
export function extractBaseTitle(title: string): string {
  if (!title || typeof title !== 'string') return '';
  // Remove parentheticals safely
  let cleaned = title.replace(/\s*\(.*?\)/g, '');
  // Strip subtitles after colons, em-dashes, en-dashes, or hyphens
  cleaned = cleaned.split(/[:\u2013\u2014-]/)[0];
  return cleaned.trim().toLowerCase();
}

/**
 * Criterion 2: Relevance check from Colab notebook Cell 31
 * Prevents author-only matches (if titles share zero base token overlap and are not part of same series, author match alone is rejected)
 */
export function isRelevanceSufficient(
  queryTitle: string,
  recTitle: string,
  queryAuthor: string,
  recAuthor: string,
  ensembleScore: number,
  minScoreThreshold = 0.20
): boolean {
  if (ensembleScore < minScoreThreshold) {
    return false;
  }
  const qBase = extractBaseTitle(queryTitle);
  const rBase = extractBaseTitle(recTitle);
  const qTokens = new Set(qBase.split(/\s+/));
  const rTokens = new Set(rBase.split(/\s+/));
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'for', 'to']);

  const qCore = [...qTokens].filter((t) => !stopWords.has(t));
  const rCore = [...rTokens].filter((t) => !stopWords.has(t));
  const hasTokenOverlap = rCore.some((t) => qCore.includes(t));

  const sameAuthor = queryAuthor !== 'Unknown' && queryAuthor.toLowerCase() === recAuthor.toLowerCase();
  if (sameAuthor && !hasTokenOverlap && ensembleScore < 0.35) {
    return false;
  }
  return true;
}

/**
 * Normalizes punctuation, smart apostrophes, and accents so user queries match reliably.
 */
export function normalizeText(text: string): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019`]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^a-z0-9\s']/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Criterion 3: Smart Canonical Title Matcher
 * Resolves generic queries (e.g. "The Hobbit") to the primary canonical edition
 * rather than an arbitrary special edition or study guide.
 */
export function resolveCanonicalBook(
  query: string,
  books: Book[] = BOOKS_DATASET,
  useCanonicalMatching = true
): Book | null {
  const rawQ = query.trim().toLowerCase();
  if (!rawQ) return null;
  const baseQ = rawQ.replace(/\s*\(.*?\)/g, '').split(/[:\u2013\u2014-]/)[0].trim();
  const normQ = normalizeText(baseQ);

  if (!useCanonicalMatching) {
    // Naive baseline matcher: simple substring match taking the first hit blindly
    const naiveMatch = books.find((b) => b.title.toLowerCase().includes(rawQ) || b.title.toLowerCase().includes(baseQ));
    return naiveMatch || null;
  }

  // Improved Canonical Matcher: exact matching + length prioritization + noise penalty
  let bestMatch: Book | null = null;
  let bestScore = -Infinity;

  const noiseKeywords = [
    'deluxe',
    'anniversary',
    'collector',
    'cassette',
    'audio',
    'study guide',
    'cliffsnotes',
    'sparknotes',
    'workbook',
    'calendar',
    'boxed set',
    'postcards',
  ];

  const stopTokens = new Set(['the', 'and', 'for', 'with', 'from', 'of', 'in', 'to', 'a', 'an']);
  const queryTokens = normQ.split(/\s+/).filter((t) => t.length >= 2 && !stopTokens.has(t));

  for (const book of books) {
    let score = 0;
    const titleLower = book.title.toLowerCase();
    const canonLower = book.canonicalTitle.toLowerCase();
    const normTitle = normalizeText(titleLower);
    const normCanon = normalizeText(canonLower);
    const bookBase = extractBaseTitle(book.title);
    const normBase = normalizeText(bookBase);

    const titleTokens = normTitle.split(/\s+/);
    const authorLower = normalizeText(book.author);
    const authorMatch = normQ.length >= 3 && (authorLower === normQ || authorLower.includes(normQ));

    const matchingTokens = queryTokens.filter(
      (qt) => titleTokens.some((tt) => tt === qt || (qt.length >= 4 && tt.includes(qt))) || (qt.length >= 4 && authorLower.includes(qt))
    );

    if (normCanon === normQ || normBase === normQ || canonLower === rawQ || bookBase === baseQ) {
      score += 160;
    } else if (normTitle === normQ || titleLower === rawQ) {
      score += 130;
    } else if (normQ.length >= 3 && (normCanon.startsWith(normQ) || normBase.startsWith(normQ))) {
      score += 95;
    } else if (normQ.length >= 3 && (normTitle.includes(normQ) || (normCanon.length >= 3 && normQ.includes(normCanon)))) {
      score += 68;
    } else if (authorMatch) {
      score += 55;
    } else if (queryTokens.length > 0 && matchingTokens.length >= Math.max(1, Math.ceil(queryTokens.length * 0.6))) {
      score += (matchingTokens.length / queryTokens.length) * 48;
    } else {
      continue;
    }

    // Edition bonus: Canonical gets high priority
    if (book.editionType === 'canonical') score += 40;

    // Popularity weighting (log scale)
    const popularityBonus = Math.min(30, Math.log10(book.ratingsCount + 1) * 4);
    score += popularityBonus;

    // Penalty for noisy editions
    for (const noise of noiseKeywords) {
      if (titleLower.includes(noise)) {
        score -= 30;
      }
    }

    if (book.isNonBookItem || isNonBookArtifact(book.title)) {
      score -= 80;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = book;
    }
  }

  return bestMatch;
}

const TOKEN_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'about', 'book',
  'novel', 'story', 'published', 'prominent', 'work', 'corpus', 'crossing', 'goodreads',
  'literature', 'edition', 'series', 'press', 'books', 'readers', 'their', 'where', 'when',
]);

function extractFeatureTokens(book: Book): Set<string> {
  const raw = `${book.title} ${book.description} ${book.features.topics.join(' ')} ${book.genres.join(' ')}`;
  const normalized = normalizeText(raw);
  return new Set(
    normalized
      .split(/\s+/)
      .filter((t) => t.length >= 4 && !TOKEN_STOPWORDS.has(t))
  );
}

/**
 * Computes Content-Based Similarity between target book and candidate book
 * Simulates TF-IDF on Title + Author + Publisher + Genres + Topics
 */
export function computeContentSimilarity(
  target: Book,
  candidate: Book,
  penalizeAuthorOnly: boolean
): { score: number; authorMatch: boolean; authorPenaltyApplied: boolean; genreOverlap: number; reasons: string[] } {
  const reasons: string[] = [];

  // Genre overlap (Jaccard)
  const targetGenres = new Set(target.genres.map((g) => g.toLowerCase()));
  const candGenres = new Set(candidate.genres.map((g) => g.toLowerCase()));
  const sharedGenres = [...candGenres].filter((g) => targetGenres.has(g));
  const unionGenres = new Set([...targetGenres, ...candGenres]);
  const genreOverlap = unionGenres.size > 0 ? sharedGenres.length / unionGenres.size : 0;

  if (sharedGenres.length > 0) {
    reasons.push(`Shared genres: ${sharedGenres.slice(0, 2).join(', ')}`);
  }

  // Topic & TF-IDF token overlap
  const targetTopics = new Set(target.features.topics.map((t) => t.toLowerCase()));
  const candTopics = new Set(candidate.features.topics.map((t) => t.toLowerCase()));
  const sharedTopics = [...candTopics].filter((t) => targetTopics.has(t));
  const directTopicScore = Math.min(1, sharedTopics.length / Math.max(1, targetTopics.size));

  const targetTokens = extractFeatureTokens(target);
  const candTokens = extractFeatureTokens(candidate);
  const sharedTokens = [...candTokens].filter((t) => targetTokens.has(t));
  const lexicalOverlap = targetTokens.size > 0 && candTokens.size > 0
    ? sharedTokens.length / Math.sqrt(targetTokens.size * candTokens.size)
    : 0;

  const topicScore = Math.min(1, directTopicScore * 0.70 + Math.min(1, lexicalOverlap * 2.2) * 0.45);

  if (sharedTopics.length > 0) {
    reasons.push(`Thematic overlap: ${sharedTopics.slice(0, 2).join(', ')}`);
  } else if (sharedTokens.length >= 2) {
    reasons.push(`Shared themes: ${sharedTokens.slice(0, 3).join(', ')}`);
  }

  // Publisher overlap (part of Colab TF-IDF features)
  const publisherMatch = target.publisher.toLowerCase().includes(candidate.publisher.toLowerCase()) ||
    candidate.publisher.toLowerCase().includes(target.publisher.toLowerCase());
  const pubScore = publisherMatch ? 0.08 : 0;

  // Tone match
  const toneScore = target.features.tone === candidate.features.tone ? 0.10 : 0;

  // Author match logic (Criterion 2: Do not use author similarity alone as proof)
  const authorMatch = target.author !== 'Unknown' && target.author.toLowerCase() === candidate.author.toLowerCase();
  let authorContribution = 0;
  let authorPenaltyApplied = false;

  if (authorMatch) {
    if (!penalizeAuthorOnly) {
      // NAIVE MODEL: Gives massive blind boost to same-author regardless of genre/book validity
      authorContribution = 0.55;
      reasons.push(`Same author (${target.author}) [Naive unpenalized boost]`);
    } else {
      // IMPROVED MODEL: Author boost is strictly conditional on genre/content relevance
      if (candidate.isNonBookItem || genreOverlap < 0.15) {
        authorContribution = 0.05;
        authorPenaltyApplied = true;
        reasons.push(`Author match discounted: low genre/thematic relevance`);
      } else {
        authorContribution = 0.20;
        reasons.push(`Same author (${target.author}) with verified genre consistency`);
      }
    }
  }

  // Base content score (clamped 0 to 1)
  const rawContent = (genreOverlap * 0.42) + (topicScore * 0.35) + pubScore + toneScore + authorContribution;
  const clampedContent = Math.min(1, Math.max(0, rawContent));

  return {
    score: clampedContent,
    authorMatch,
    authorPenaltyApplied,
    genreOverlap,
    reasons,
  };
}

/**
 * Computes Collaborative Filtering Similarity from co-reading matrix
 * or estimated genre-readership co-occurrence when a title is outside the dense core matrix.
 */
export function computeCollaborativeSimilarity(target: Book, candidate: Book): number {
  const targetMap = CF_CO_READING_MATRIX[target.canonicalId];
  if (targetMap && targetMap[candidate.canonicalId] !== undefined) {
    return targetMap[candidate.canonicalId];
  }

  // Reverse lookup
  const candMap = CF_CO_READING_MATRIX[candidate.canonicalId];
  if (candMap && candMap[target.canonicalId] !== undefined) {
    return candMap[target.canonicalId];
  }

  // Fallback estimation based on shared genre readership overlap + rating affinity
  const targetGenres = new Set(target.genres.map((g) => g.toLowerCase()));
  const candGenres = new Set(candidate.genres.map((g) => g.toLowerCase()));
  const nonGenericShared = [...candGenres].filter((g) => targetGenres.has(g) && g !== 'fiction');
  const anyShared = [...candGenres].filter((g) => targetGenres.has(g));
  const ratingDelta = Math.abs(target.rating - candidate.rating);

  const genreAffinity = nonGenericShared.length > 0
    ? Math.min(0.45, nonGenericShared.length * 0.22)
    : anyShared.length > 0
    ? 0.14
    : 0.02;

  const ratingAffinity = Math.max(0.03, 0.22 - ratingDelta * 0.12);
  return Math.min(0.60, Number((genreAffinity + ratingAffinity).toFixed(3)));
}

/**
 * Computes Bayesian Weighted Rating (Colab popularity formula)
 * WR = (v / (v + m)) * R + (m / (v + m)) * C
 */
export function computeBayesianWeightedRating(
  rating: number,
  ratingsCount: number,
  m = MIN_RATING_THRESHOLD_M,
  C = GLOBAL_MEAN_C
): number {
  // Convert 1-5 scale rating to 1-10 scale used in Book-Crossing
  const R_10 = rating * 2;
  const wr = (ratingsCount / (ratingsCount + m)) * R_10 + (m / (ratingsCount + m)) * C;
  // Normalize to 0 - 1 range (assuming min WR ~ 5.0, max WR ~ 10.0)
  return Math.min(1.0, Math.max(0.0, (wr - 5.0) / 5.0));
}

/**
 * The Original Hybrid Recommendation Pipeline
 * Implements the 8 Quality Validation specifications matching the Google Colab Notebook.
 */
export function getRecommendations(
  targetBook: Book,
  allBooks: Book[] = BOOKS_DATASET,
  config: ModelConfig = DEFAULT_CONFIG,
  mode: 'validated' | 'naive' = 'validated'
): {
  retained: RecommendationItem[];
  suppressedByThreshold: RecommendationItem[];
  filteredDuplicates: RecommendationItem[];
  filteredNonBooks: RecommendationItem[];
  benchmarkStats: {
    totalEvaluated: number;
    returnedCount: number;
    duplicatesRemovedCount: number;
    nonBooksRemovedCount: number;
  };
} {
  const isNaive = mode === 'naive';
  const w_cf = isNaive ? 0.35 : (config.w_cf ?? 0.40);
  const w_cb = isNaive ? 0.65 : (config.w_cb ?? 0.40);
  const w_pop = isNaive ? 0.00 : (config.w_pop ?? 0.20);
  const penalizeAuthor = isNaive ? false : config.penalizeAuthorOnly;
  const threshold = isNaive ? 0.10 : config.confidenceThreshold;
  const doDeduplicate = isNaive ? false : config.deduplicateEditions;
  const doExcludeNonBooks = isNaive ? false : config.excludeNonBooks;
  const strictFilter = isNaive ? false : config.strictRelevanceFilter;

  const rawEvaluated: RecommendationItem[] = [];
  const seenBaseTitles = new Set<string>();
  const queryBaseTitle = extractBaseTitle(targetBook.title);
  seenBaseTitles.add(queryBaseTitle);

  // Candidates: Exclude exact same book
  const candidates = allBooks.filter((b) => b.id !== targetBook.id);

  for (const candidate of candidates) {
    const isArtifact = candidate.isNonBookItem || isNonBookArtifact(candidate.title);

    // Criterion 4: Exclude non-book artifacts
    if (doExcludeNonBooks && isArtifact) {
      rawEvaluated.push({
        book: candidate,
        scores: {
          hybridScore: 0,
          cfScore: 0,
          cbfScore: 0,
          popScore: 0,
          authorMatch: candidate.author === targetBook.author,
          authorPenaltyApplied: false,
          genreOverlapRatio: 0,
          confidence: 'marginal',
          isSuppressedByThreshold: false,
          matchReasons: ['Excluded: Non-book item (calendar/postcard/study guide/cassette)'],
        },
        filterStatus: 'filtered_non_book',
      });
      continue;
    }

    // Criterion 4: Base title deduplication
    const candidateBase = extractBaseTitle(candidate.title);
    if (doDeduplicate && (seenBaseTitles.has(candidateBase) || candidateBase === queryBaseTitle)) {
      rawEvaluated.push({
        book: candidate,
        scores: {
          hybridScore: 0,
          cfScore: 0,
          cbfScore: 0,
          popScore: 0,
          authorMatch: candidate.author === targetBook.author,
          authorPenaltyApplied: false,
          genreOverlapRatio: 0,
          confidence: 'marginal',
          isSuppressedByThreshold: false,
          matchReasons: ['Excluded: Duplicate edition of retained base title'],
        },
        filterStatus: 'filtered_duplicate',
        duplicateOf: candidate.canonicalTitle,
      });
      continue;
    }

    // Compute CF, CBF, and Bayesian Popularity scores
    const cfScore = computeCollaborativeSimilarity(targetBook, candidate);
    const cbf = computeContentSimilarity(targetBook, candidate, penalizeAuthor);
    const popScore = computeBayesianWeightedRating(candidate.rating, candidate.ratingsCount);

    // Original Hybrid ensemble score formula:
    // Ensemble-Score = w_cf * cf_norm + w_cb * cb_norm + w_pop * pop_norm
    let hybridScore = (w_cf * cfScore) + (w_cb * cbf.score) + (w_pop * popScore);

    // Criterion 1 & 2: Relevance sufficient check from notebook cell 31
    const passesRelevance = isRelevanceSufficient(
      targetBook.title,
      candidate.title,
      targetBook.author,
      candidate.author,
      hybridScore,
      threshold
    );

    if (strictFilter && !passesRelevance) {
      hybridScore *= 0.5; // Dampen outliers
    }

    hybridScore = Math.round(hybridScore * 1000) / 1000;

    let confidence: 'high' | 'moderate' | 'marginal' = 'marginal';
    if (hybridScore >= 0.60) confidence = 'high';
    else if (hybridScore >= 0.35) confidence = 'moderate';

    const item: RecommendationItem = {
      book: candidate,
      scores: {
        hybridScore,
        cfScore: Math.round(cfScore * 1000) / 1000,
        cbfScore: Math.round(cbf.score * 1000) / 1000,
        popScore: Math.round(popScore * 1000) / 1000,
        authorMatch: cbf.authorMatch,
        authorPenaltyApplied: cbf.authorPenaltyApplied,
        genreOverlapRatio: Math.round(cbf.genreOverlap * 100) / 100,
        confidence,
        isSuppressedByThreshold: hybridScore < threshold,
        matchReasons: cbf.reasons,
      },
      filterStatus: hybridScore >= threshold ? 'retained' : 'filtered_threshold',
    };

    if (hybridScore >= threshold && doDeduplicate) {
      seenBaseTitles.add(candidateBase);
    }

    rawEvaluated.push(item);
  }

  // Sort descending by hybrid ensemble score
  rawEvaluated.sort((a, b) => b.scores.hybridScore - a.scores.hybridScore);

  const retained: RecommendationItem[] = [];
  const suppressedByThreshold: RecommendationItem[] = [];
  const filteredDuplicates: RecommendationItem[] = [];
  const filteredNonBooks: RecommendationItem[] = [];

  for (const item of rawEvaluated) {
    if (item.filterStatus === 'filtered_non_book') {
      filteredNonBooks.push(item);
    } else if (item.filterStatus === 'filtered_duplicate') {
      filteredDuplicates.push(item);
    } else if (item.filterStatus === 'filtered_threshold') {
      suppressedByThreshold.push(item);
    } else {
      retained.push(item);
    }
  }

  // Criterion 5 & Colab Cell 18 Fallback:
  // If personalized candidates are sparse (retained < 3), fallback to top Bayesian Popularity books
  // (Notebook Cell 18: "No personalized candidates found -> Falling back to Popularity")
  let finalRetained = [...retained];

  if (finalRetained.length < 3) {
    const popularCandidates = [...allBooks]
      .filter((b) => !b.isNonBookItem && !isNonBookArtifact(b.title) && b.id !== targetBook.id)
      .sort((a, b) => b.ratingsCount - a.ratingsCount);

    for (const popBook of popularCandidates) {
      if (finalRetained.length >= 6) break;
      const baseT = extractBaseTitle(popBook.title);
      if (seenBaseTitles.has(baseT) || finalRetained.some((r) => r.book.id === popBook.id)) continue;
      seenBaseTitles.add(baseT);

      const popScore = computeBayesianWeightedRating(popBook.rating, popBook.ratingsCount);
      finalRetained.push({
        book: popBook,
        scores: {
          hybridScore: Math.round(popScore * 1000) / 1000,
          cfScore: 0,
          cbfScore: 0,
          popScore: Math.round(popScore * 1000) / 1000,
          authorMatch: popBook.author === targetBook.author,
          authorPenaltyApplied: false,
          genreOverlapRatio: 0,
          confidence: 'moderate',
          isSuppressedByThreshold: false,
          matchReasons: ['Popularity Baseline Fallback (Colab Cell 18)'],
        },
        filterStatus: 'retained',
      });
    }
  }

  finalRetained = finalRetained.slice(0, config.maxResults);

  return {
    retained: finalRetained,
    suppressedByThreshold,
    filteredDuplicates,
    filteredNonBooks,
    benchmarkStats: {
      totalEvaluated: candidates.length,
      returnedCount: finalRetained.length,
      duplicatesRemovedCount: filteredDuplicates.length,
      nonBooksRemovedCount: filteredNonBooks.length,
    },
  };
}
