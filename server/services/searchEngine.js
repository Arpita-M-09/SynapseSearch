/**
 * SynapseSearch Engine - Semantic search pipeline
 * Query preprocessing → exact match → fuzzy (Levenshtein) → semantic expansion → adaptive ranking
 * Final Score = (0.4 × Exact Match) + (0.3 × Fuzzy) + (0.2 × Semantic) + (0.1 × Priority Weight)
 */
const STOPWORDS = new Set([
  "a","an","the","and","or","but","in","on","at","to","for","of","with","by",
  "from","is","it","its","this","that","are","was","were","be","been","being",
  "have","has","had","do","does","did","will","would","could","should","may",
  "might","shall","can","about","above","after","before","between","into",
  "through","during","out","off","over","under","again","further","then","once",
]);

const SYNONYM_MAP = {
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

const THRESHOLD = 0.6;

function preprocessQuery(query) {
  const normalized = query.toLowerCase().replace(/[^\w\s-]/g, " ").trim();
  const tokens = normalized.split(/\s+/).filter(t => t.length > 0);
  return tokens.filter(t => !STOPWORDS.has(t));
}

function levenshteinDistance(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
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

function fuzzySimilarity(a, b) {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(a, b) / maxLen;
}

function expandQuery(tokens) {
  const expanded = new Set(tokens);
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

function scoreEntity(entity, queryTokens, expandedTerms) {
  const searchableText = `${entity.title} ${entity.description} ${entity.tags.join(" ")} ${entity.category}`.toLowerCase();
  const searchableWords = searchableText.split(/\s+/);

  let exactHits = 0;
  queryTokens.forEach(token => {
    if (searchableText.includes(token)) exactHits++;
  });
  const exactScore = queryTokens.length > 0 ? exactHits / queryTokens.length : 0;

  let fuzzyTotal = 0;
  queryTokens.forEach(token => {
    let bestSim = 0;
    searchableWords.forEach(word => {
      const sim = fuzzySimilarity(token, word);
      if (sim > bestSim) bestSim = sim;
    });
    if (bestSim >= THRESHOLD) {
      fuzzyTotal += bestSim;
    }
  });
  const fuzzyScore = queryTokens.length > 0 ? fuzzyTotal / queryTokens.length : 0;

  let semanticHits = 0;
  const nonOriginalTerms = expandedTerms.filter(t => !queryTokens.includes(t));
  nonOriginalTerms.forEach(term => {
    if (searchableText.includes(term)) semanticHits++;
  });
  const semanticScore = nonOriginalTerms.length > 0 ? semanticHits / nonOriginalTerms.length : 0;

  const finalScore = (0.4 * exactScore) + (0.3 * fuzzyScore) + (0.2 * semanticScore) + (0.1 * entity.priority);

  return {
    exactScore: Math.round(exactScore * 100),
    fuzzyScore: Math.round(fuzzyScore * 100),
    semanticScore: Math.round(semanticScore * 100),
    priorityWeight: Math.round(entity.priority * 100),
    finalScore: Math.round(finalScore * 100),
  };
}

/**
 * Perform semantic search on entity list
 * @param {Object[]} entities - Array of { id, title, description, category, tags, date, priority_weight, pdf_path, related_ids }
 * @param {string} query - Search query
 * @param {Object} filters - { categories, dateStart, dateEnd }
 * @returns {Object[]} Search results with entity and scores
 */
export function performSearch(entities, query, filters = {}) {
  if (!query || !query.trim()) return [];

  const tokens = preprocessQuery(query);
  if (tokens.length === 0) return [];

  const expandedTerms = expandQuery(tokens);

  const results = entities
    .filter(entity => {
      if (filters.categories && filters.categories.length > 0 && !filters.categories.includes(entity.category))
        return false;
      if (filters.dateStart && entity.date < filters.dateStart) return false;
      if (filters.dateEnd && entity.date > filters.dateEnd) return false;
      return true;
    })
    .map(entity => {
      const e = {
        ...entity,
        tags: typeof entity.tags === "string" ? JSON.parse(entity.tags || "[]") : entity.tags,
        relatedIds: typeof entity.related_ids === "string" ? JSON.parse(entity.related_ids || "[]") : entity.relatedIds || [],
        priority: entity.priority_weight ?? entity.priority ?? 0.5,
      };
      return {
        entity: e,
        scores: scoreEntity(e, tokens, expandedTerms),
      };
    })
    .filter(r => r.scores.finalScore > 5)
    .sort((a, b) => b.scores.finalScore - a.scores.finalScore);

  return results;
}
