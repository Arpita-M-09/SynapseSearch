import { useState } from "react";
import { SearchBar } from "@/components/SearchBar";
import { FilterPanel } from "@/components/FilterPanel";
import { ResultCard } from "@/components/ResultCard";
import { DetailModal } from "@/components/DetailModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { search, getDownloadAllPdfUrl, type SearchResult, type SearchFilters } from "@/lib/api";
import { performSearch, type SearchResult as LocalSearchResult } from "@/lib/search-engine";
import { motion, AnimatePresence } from "framer-motion";
import { Database, Brain, Cpu, SearchX, Download, Loader2 } from "lucide-react";

// Map API filters to local search engine filters for fallback
const toLocalFilters = (f: SearchFilters) => ({ categories: f.categories, dateStart: f.dateStart, dateEnd: f.dateEnd });

const Index = () => {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [filters, setFilters] = useState<SearchFilters>({ categories: [], dateStart: undefined, dateEnd: undefined });
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  const runSearch = async (query: string, f: SearchFilters) => {
    setLoading(true);
    try {
      const res = await search(query, f);
      setResults(res);
      setUseFallback(false);
    } catch (err) {
      // Fallback to local search if API unavailable
      const localResults = performSearch(query, toLocalFilters(f)) as LocalSearchResult[];
      setResults(
        localResults.map((r) => ({
          entity: { ...r.entity, pdfPath: r.entity.id },
          scores: r.scores,
        }))
      );
      setUseFallback(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setCurrentQuery(query);
    setHasSearched(true);
    runSearch(query, filters);
  };

  const handleFilterChange = (newFilters: SearchFilters) => {
    setFilters(newFilters);
    if (currentQuery) runSearch(currentQuery, newFilters);
  };

  const downloadAllPdfUrl = hasSearched && results.length > 0 ? getDownloadAllPdfUrl(currentQuery, filters) : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-start gap-4">
          <div className="flex-1">
            <SearchBar onSearch={handleSearch} />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!hasSearched ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="grid grid-cols-3 gap-8 mb-10 max-w-lg">
              {[
                { icon: Brain, label: "Semantic Expansion", desc: "Context-aware query understanding" },
                { icon: Cpu, label: "Fuzzy Matching", desc: "Levenshtein distance tolerance" },
                { icon: Database, label: "Cross-Entity", desc: "Relational data retrieval" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-xs font-semibold text-foreground">{label}</p>
                  <p className="text-[10px] text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground font-mono">
              Try searching for <span className="text-primary">"AI"</span>,{" "}
              <span className="text-primary">"quantum encryption"</span>, or{" "}
              <span className="text-primary">"blockchain"</span>
            </p>
          </motion.div>
        ) : (
          <div className="flex gap-8 flex-col lg:flex-row">
            <FilterPanel filters={filters} onChange={handleFilterChange} resultCount={results.length} />

            <div className="flex-1">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                  <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                  <p className="text-muted-foreground">Searching...</p>
                </div>
              ) : results.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="rounded-full bg-muted p-5 mb-4">
                    <SearchX className="h-14 w-14 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No Results Found</h3>
                  <p className="text-muted-foreground text-sm max-w-md">
                    Your search did not match any records. Try adjusting your query or filters.
                  </p>
                </div>
              ) : (
                <>
                  {downloadAllPdfUrl && (
                    <div className="mb-4 flex justify-end">
                      <a
                        href={downloadAllPdfUrl}
                        download
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
                      >
                        <Download className="h-4 w-4" />
                        Download All Results as PDF
                      </a>
                    </div>
                  )}
                  <div className="grid gap-4 md:grid-cols-2">
                    <AnimatePresence>
                      {results.map((r, i) => (
                        <ResultCard
                          key={r.entity.id}
                          result={r}
                          index={i}
                          onViewDetails={() => setSelectedResult(r)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      <DetailModal result={selectedResult} onClose={() => setSelectedResult(null)} />
    </div>
  );
};

export default Index;
