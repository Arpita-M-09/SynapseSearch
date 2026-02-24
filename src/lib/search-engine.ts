// ── SynapseSearch Engine ──
// Complete semantic search pipeline: preprocessing → exact match → fuzzy match → semantic expansion → ranking

import { sampleData, Entity, Category } from "./data";

// ── Stopwords ──
const STOPWORDS = new Set([
  "a","an","the","and","or","but","in","on","at","to","for","of","with","by",
  "from","is","it","its","this","that","are","was","were","be","been","being",
  "have","has","had","do","does","did","will","would","could","should","may",
  "might","shall","can","about","above","after","before","between","into",
  "through","during","out","off","over","under","again","further","then","once",
]);

// ── Synonym / Ontology Dictionary ──
const SYNONYM_MAP: Record<string, string[]> = {
  "ai": ["artificial intelligence", "machine learning", "deep learning", "neural networks", "ML", "DL"],
  "artificial intelligence": ["ai", "machine learning", "deep learning", "neural networks"],
  "machine learning": ["ai", "artificial intelligence", "deep learning", "ML", "neural networks"],
  "deep learning": ["ai", "machine learning", "neural networks", "DL"],
  "ml": ["machine learning", "ai", "artificial intelligence"],
  "dl": ["deep learning", "neural networks"],
  "nlp": ["natural language processing", "language processing", "NLU", "text analysis"],
  "natural language processing": ["nlp", "NLU", "text analysis", "language processing"],
  "quantum": ["quantum computing", "quantum encryption", "quantum cryptography", "QKD"],
  "encryption": ["cryptography", "security", "cipher", "quantum encryption"],
  "cryptography": ["encryption", "security", "quantum cryptography"],
  "blockchain": ["distributed ledger", "smart contracts", "DeFi", "decentralized"],
  "privacy": ["data protection", "differential privacy", "anonymization", "GDPR"],
  "neural networks": ["deep learning", "CNN", "RNN", "transformer", "neural architecture"],
  "edge computing": ["edge AI", "IoT", "fog computing", "on-device"],
  "gan": ["generative adversarial network", "generative AI", "synthetic data"],
  "search": ["retrieval", "information retrieval", "query", "semantic search"],
  "patent": ["intellectual property", "IP", "invention"],
  "publication": ["paper", "research", "journal", "article"],
  "hardware": ["chip", "processor", "NPU", "accelerator", "semiconductor"],
  "security": ["cybersecurity", "encryption", "protection", "authentication"],
};

// ── Query Preprocessing ──
export function preprocessQuery(query: string): string[] {
  const normalized = query
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .trim();

  const tokens = normalized.split(/\s+/).filter(t => t.length > 0);
  return tokens.filter(t => !STOPWORDS.has(t));
}

// ── Levenshtein Distance ──
function levenshteinDistance(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function fuzzySimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLen;
}

// ── Semantic Expansion ──
function expandQuery(tokens: string[]): string[] {
  const expanded = new Set(tokens);
  // Also check multi-word combinations
  const fullPhrase = tokens.join(" ");
  if (SYNONYM_MAP[fullPhrase]) {
    SYNONYM_MAP[fullPhrase].forEach(s => expanded.add(s.toLowerCase()));
  }
  tokens.forEach(token => {
    if (SYNONYM_MAP[token]) {
      SYNONYM_MAP[token].forEach(s => expanded.add(s.toLowerCase()));
    }
  });
  return Array.from(expanded);
}

// ── Scoring (threshold fixed at 0.6 per spec) ──
const FUZZY_THRESHOLD = 0.6;
function scoreEntity(entity: Entity, queryTokens: string[], expandedTerms: string[]) {
  const searchableText = `${entity.title} ${entity.description} ${entity.tags.join(" ")} ${entity.category}`.toLowerCase();
  const searchableWords = searchableText.split(/\s+/);

  // Exact match score
  let exactHits = 0;
  queryTokens.forEach(token => {
    if (searchableText.includes(token)) exactHits++;
  });
  const exactScore = queryTokens.length > 0 ? exactHits / queryTokens.length : 0;

  // Fuzzy match score - best fuzzy similarity for each query token
  let fuzzyTotal = 0;
  let fuzzyCount = 0;
  queryTokens.forEach(token => {
    let bestSim = 0;
    searchableWords.forEach(word => {
      const sim = fuzzySimilarity(token, word);
      if (sim > bestSim) bestSim = sim;
    });
    if (bestSim >= threshold) {
      fuzzyTotal += bestSim;
      fuzzyCount++;
    }
  });
  const fuzzyScore = queryTokens.length > 0 ? fuzzyTotal / queryTokens.length : 0;

  // Semantic score - how many expanded terms match
  let semanticHits = 0;
  const nonOriginalTerms = expandedTerms.filter(t => !queryTokens.includes(t));
  nonOriginalTerms.forEach(term => {
    if (searchableText.includes(term)) semanticHits++;
  });
  const semanticScore = nonOriginalTerms.length > 0 ? semanticHits / nonOriginalTerms.length : 0;

  // Composite score
  const finalScore = (0.4 * exactScore) + (0.3 * fuzzyScore) + (0.2 * semanticScore) + (0.1 * entity.priority);

  return {
    exactScore: Math.round(exactScore * 100),
    fuzzyScore: Math.round(fuzzyScore * 100),
    semanticScore: Math.round(semanticScore * 100),
    priorityWeight: Math.round(entity.priority * 100),
    finalScore: Math.round(finalScore * 100),
  };
}

// ── Search Filters ──
export interface SearchFilters {
  categories: Category[];
  dateStart?: string;
  dateEnd?: string;
}

export interface SearchResult {
  entity: Entity;
  scores: {
    exactScore: number;
    fuzzyScore: number;
    semanticScore: number;
    priorityWeight: number;
    finalScore: number;
  };
}

// ── Main Search Function ──
export function performSearch(query: string, filters: SearchFilters): SearchResult[] {
  if (!query.trim()) return [];

  const tokens = preprocessQuery(query);
  if (tokens.length === 0) return [];

  const expandedTerms = expandQuery(tokens);

  let results: SearchResult[] = sampleData
    .filter(entity => {
      // Category filter
      if (filters.categories.length > 0 && !filters.categories.includes(entity.category)) return false;
      // Date range filter
      if (filters.dateStart && entity.date < filters.dateStart) return false;
      if (filters.dateEnd && entity.date > filters.dateEnd) return false;
      return true;
    })
    .map(entity => ({
      entity,
      scores: scoreEntity(entity, tokens, expandedTerms),
    }))
    .filter(r => r.scores.finalScore > 5) // Minimum relevance threshold
    .sort((a, b) => b.scores.finalScore - a.scores.finalScore);

  return results;
}
