import { Category } from "@/lib/data";
import type { SearchFilters } from "@/lib/api";
import { SlidersHorizontal, Calendar } from "lucide-react";

interface FilterPanelProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  resultCount: number;
}

const CATEGORIES: { label: string; value: Category; icon: string }[] = [
  { label: "Technology", value: "Technology", icon: "⚡" },
  { label: "Patent", value: "Patent", icon: "📜" },
  { label: "Publication", value: "Publication", icon: "📄" },
  { label: "Employee", value: "Employee", icon: "👤" },
  { label: "Company", value: "Company", icon: "🏢" },
];

export function FilterPanel({ filters, onChange, resultCount }: FilterPanelProps) {
  const toggleCategory = (cat: Category) => {
    const cats = filters.categories.includes(cat)
      ? filters.categories.filter((c) => c !== cat)
      : [...filters.categories, cat];
    onChange({ ...filters, categories: cats });
  };

  return (
    <div className="w-full lg:w-64 shrink-0 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2 text-foreground font-semibold">
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <span>Filters</span>
        {resultCount > 0 && (
          <span className="ml-auto text-xs font-mono text-primary">{resultCount} results</span>
        )}
      </div>

      {/* Categories */}
      <div className="space-y-2">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Category</p>
        {CATEGORIES.map(({ label, value, icon }) => {
          const active = filters.categories.includes(value);
          return (
            <button
              key={value}
              onClick={() => toggleCategory(value)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                active
                  ? "bg-primary/10 text-primary border border-primary/30"
                  : "text-muted-foreground hover:bg-secondary border border-transparent"
              }`}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Date Range */}
      <div className="space-y-2">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          <Calendar className="h-3 w-3" /> Date Range
        </p>
        <div className="space-y-2">
          <input
            type="date"
            value={filters.dateStart || ""}
            onChange={(e) => onChange({ ...filters, dateStart: e.target.value || undefined })}
            className="w-full px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm border border-border focus:border-primary outline-none"
          />
          <input
            type="date"
            value={filters.dateEnd || ""}
            onChange={(e) => onChange({ ...filters, dateEnd: e.target.value || undefined })}
            className="w-full px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm border border-border focus:border-primary outline-none"
          />
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={() =>
          onChange({ categories: [], dateStart: undefined, dateEnd: undefined })
        }
        className="w-full text-xs text-muted-foreground hover:text-primary transition-colors underline"
      >
        Reset all filters
      </button>
    </div>
  );
}
