import { Book } from '../types/book';
import { extractBaseTitle, isNonBookArtifact } from './recommendationEngine';

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  publisher?: string[];
  isbn?: string[];
  subject?: string[];
  cover_i?: number;
  ratings_average?: number;
  ratings_count?: number;
  edition_count?: number;
  first_sentence?: string[];
}

const KNOWN_GENRE_MAP: Array<[RegExp, string]> = [
  [/fantasy|magic|wizard|dragon|witch/i, 'Fantasy'],
  [/science fiction|sci-fi|dystopi|space|cyberpunk|time travel/i, 'Science Fiction'],
  [/dystopi|totalitarian|post-apocalyptic/i, 'Dystopia'],
  [/mystery|detective|crime|murder|thriller|suspense/i, 'Mystery'],
  [/thriller|espionage|conspiracy/i, 'Thriller'],
  [/romance|love stories/i, 'Romance'],
  [/historical|history|world war|victorian/i, 'Historical Fiction'],
  [/young adult|juvenile|teen/i, 'Young Adult'],
  [/classic/i, 'Classics'],
  [/horror|gothic|ghost|vampire/i, 'Horror'],
  [/philosophy|ethics|existential/i, 'Philosophy'],
  [/psychology|mental health|self-help|habits/i, 'Psychology'],
  [/biography|memoir|autobiography/i, 'Biography'],
  [/nonfiction|non-fiction|sociology|economics|business|science/i, 'Nonfiction'],
  [/adventure|expedition|survival/i, 'Adventure'],
  [/humor|comedy|satire/i, 'Humor'],
  [/poetry|poems/i, 'Poetry'],
  [/war|military/i, 'War'],
];

function extractGenresFromSubjects(subjects: string[] = []): string[] {
  const matched = new Set<string>();
  const joined = subjects.slice(0, 20).join(' | ');

  for (const [pattern, genre] of KNOWN_GENRE_MAP) {
    if (pattern.test(joined)) {
      matched.add(genre);
    }
    if (matched.size >= 4) break;
  }

  if (matched.size === 0) {
    matched.add('Fiction');
    for (const s of subjects.slice(0, 3)) {
      const clean = s.split(',')[0].trim();
      if (clean.length > 2 && clean.length < 24 && !/nytimes|bestseller|award/i.test(clean)) {
        matched.add(clean);
      }
      if (matched.size >= 3) break;
    }
  }

  return [...matched];
}

function extractTopicsFromDoc(doc: OpenLibraryDoc): string[] {
  const rawSubjects = (doc.subject || [])
    .map((s) => s.toLowerCase().trim())
    .filter((s) => s.length > 2 && s.length < 32 && !/fiction|general|accessible book|protected daisy|large type|overdrive/i.test(s));

  const titleWords = extractBaseTitle(doc.title || '')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['with', 'from', 'that', 'this', 'into', 'about'].includes(w));

  return [...new Set([...rawSubjects.slice(0, 6), ...titleWords.slice(0, 4)])];
}

function mapDocToBook(doc: OpenLibraryDoc): Book | null {
  const title = (doc.title || '').trim();
  if (!title || isNonBookArtifact(title)) return null;

  const author = doc.author_name && doc.author_name.length > 0 ? doc.author_name[0] : 'Unknown';
  const cleanKey = (doc.key || title).replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const baseSlug = extractBaseTitle(title).replace(/[^a-z0-9]+/g, '-') || cleanKey;
  const isbn = doc.isbn && doc.isbn.length > 0 ? doc.isbn.find((i) => i.length === 13 || i.length === 10) || doc.isbn[0] : '';

  const coverUrl = doc.cover_i
    ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg?default=false`
    : isbn
    ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`
    : '';

  const genres = extractGenresFromSubjects(doc.subject);
  const topics = extractTopicsFromDoc(doc);
  const rating = doc.ratings_average && doc.ratings_average > 0 ? Math.min(5, Math.max(2.5, doc.ratings_average)) : 3.95;
  const editionBoost = (doc.edition_count || 1) * 450;
  const ratingsCount = doc.ratings_count && doc.ratings_count > 0 ? doc.ratings_count * 120 + editionBoost : Math.max(1200, editionBoost);

  const firstSentence = doc.first_sentence && doc.first_sentence.length > 0 ? ` "${doc.first_sentence[0]}"` : '';
  const subjectHint = (doc.subject || []).slice(0, 4).join(', ');
  const description = subjectHint
    ? `${title} by ${author}${doc.first_publish_year ? ` (${doc.first_publish_year})` : ''}. Key themes: ${subjectHint}.${firstSentence}`
    : `${title} by ${author}. Indexed via Open Library bibliographic catalog.${firstSentence}`;

  return {
    id: `ol-${cleanKey}`,
    canonicalId: `work-${baseSlug}`,
    title,
    canonicalTitle: extractBaseTitle(title).replace(/\b\w/g, (c) => c.toUpperCase()) || title,
    author,
    year: doc.first_publish_year || 2000,
    publisher: (doc.publisher && doc.publisher[0]) || 'Open Library Archive',
    isbn: isbn || 'N/A',
    genres,
    rating: Number(rating.toFixed(2)),
    ratingsCount: Math.round(ratingsCount),
    coverUrl,
    description,
    editionType: 'canonical',
    features: {
      topics: topics.length > 0 ? topics : genres.map((g) => g.toLowerCase()),
      tone: genres[0]?.toLowerCase() || 'literary',
      pace: 'steady',
      complexity: 'moderate',
    },
  };
}

const searchCache = new Map<string, Book[]>();
const subjectCache = new Map<string, Book[]>();

/**
 * Live bibliographic search via Open Library API for books outside the local curated corpus.
 */
export async function searchOpenLibraryBooks(query: string, limit = 8): Promise<Book[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const cacheKey = `${trimmed.toLowerCase()}::${limit}`;
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey)!;
  }

  try {
    const fields = 'key,title,author_name,first_publish_year,publisher,isbn,subject,cover_i,ratings_average,ratings_count,edition_count,first_sentence';
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=${limit}&fields=${fields}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
    const docs = data.docs || [];

    const mapped = docs
      .map(mapDocToBook)
      .filter((b): b is Book => b !== null);

    // Deduplicate returned Open Library works by id and base title + author
    const deduped: Book[] = [];
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();
    for (const book of mapped) {
      const k = `${extractBaseTitle(book.title)}::${book.author.toLowerCase()}`;
      if (!seenIds.has(book.id) && !seenKeys.has(k)) {
        seenIds.add(book.id);
        seenKeys.add(k);
        deduped.push(book);
      }
    }

    searchCache.set(cacheKey, deduped);
    return deduped;
  } catch {
    return [];
  }
}

/**
 * Fetches thematically related peer books from Open Library using the target book's primary subjects/genres
 * so dynamically resolved books always have rich cross-author candidates alongside the local Book-Crossing corpus.
 */
export async function fetchRelatedCandidatesByBook(targetBook: Book): Promise<Book[]> {
  const candidateTerms = [
    ...targetBook.genres.filter((g) => g.toLowerCase() !== 'fiction' && g.toLowerCase() !== 'classics'),
    ...targetBook.features.topics.slice(0, 2),
  ];
  const primarySubject = (candidateTerms[0] || targetBook.genres[0] || 'fiction').toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim();
  if (!primarySubject) return [];

  if (subjectCache.has(primarySubject)) {
    return subjectCache.get(primarySubject)!;
  }

  try {
    const fields = 'key,title,author_name,first_publish_year,publisher,isbn,subject,cover_i,ratings_average,ratings_count,edition_count';
    const url = `https://openlibrary.org/search.json?subject=${encodeURIComponent(primarySubject)}&sort=rating&limit=14&fields=${fields}`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
    const mappedRaw = (data.docs || [])
      .map(mapDocToBook)
      .filter((b): b is Book => b !== null && extractBaseTitle(b.title) !== extractBaseTitle(targetBook.title));

    const seenIds = new Set<string>();
    const mapped = mappedRaw.filter((b) => {
      if (seenIds.has(b.id)) return false;
      seenIds.add(b.id);
      return true;
    });

    subjectCache.set(primarySubject, mapped);
    return mapped;
  } catch {
    return [];
  }
}
