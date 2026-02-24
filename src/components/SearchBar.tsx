import { useState } from "react";
import { Search, Zap, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

const SUGGESTIONS = [
  "Quantum Encryption Technology",
  "Artificial Intelligence Patents",
  "Machine Learning Publications",
  "Blockchain Supply Chain",
  "Neural Architecture Search",
];

export function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Logo & Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="relative">
            <Zap className="h-10 w-10 text-primary" />
            <Sparkles className="h-4 w-4 text-accent absolute -top-1 -right-1" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Synapse<span className="text-primary">Search</span>
          </h1>
        </div>
        <p className="text-muted-foreground text-sm font-mono">
          Intelligent Semantic Search · Fuzzy Matching · Adaptive Ranking
        </p>
      </motion.div>

      {/* Search Input */}
      <form onSubmit={handleSubmit}>
        <motion.div
          className={`relative rounded-xl border-2 transition-all duration-300 ${
            isFocused
              ? "border-primary bg-card shadow-[0_0_30px_-5px_hsl(var(--primary)/0.3)]"
              : "border-border bg-card/50"
          }`}
          layout
        >
          <div className="flex items-center px-5 py-4">
            <Search className={`h-5 w-5 mr-3 transition-colors ${isFocused ? "text-primary" : "text-muted-foreground"}`} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              placeholder="Enter a natural language query..."
              className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-lg"
            />
            <button
              type="submit"
              className="ml-3 px-5 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Search
            </button>
          </div>
        </motion.div>
      </form>

      {/* Quick Suggestions */}
      <div className="flex flex-wrap gap-2 mt-4 justify-center">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setQuery(s);
              onSearch(s);
            }}
            className="px-3 py-1.5 rounded-full text-xs font-mono border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
