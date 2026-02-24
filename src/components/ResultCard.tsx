import type { SearchResult } from "@/lib/api";
import { getViewPdfUrl, getDownloadPdfUrl } from "@/lib/api";
import { Eye, Download, FileText, Tag } from "lucide-react";
import { motion } from "framer-motion";

const CATEGORY_COLORS: Record<string, string> = {
  Technology: "bg-primary/15 text-primary border-primary/30",
  Patent: "bg-accent/15 text-accent border-accent/30",
  Publication: "bg-info/15 text-info border-info/30",
  Employee: "bg-success/15 text-success border-success/30",
  Company: "bg-warning/15 text-warning border-warning/30",
};

interface ResultCardProps {
  result: SearchResult;
  index: number;
  onViewDetails: () => void;
}

export function ResultCard({ result, index, onViewDetails }: ResultCardProps) {
  const { entity, scores } = result;
  const colorClass = CATEGORY_COLORS[entity.category] || "bg-muted text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group rounded-xl border border-border bg-card hover:border-primary/40 transition-all duration-300 hover:shadow-[0_0_20px_-5px_hsl(var(--primary)/0.15)] overflow-hidden"
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase border ${colorClass}`}>
                {entity.category}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground">{entity.id}</span>
            </div>
            <h3 className="text-foreground font-semibold leading-tight">{entity.title}</h3>
          </div>
          {/* Score Badge */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="relative w-12 h-12">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="3"
                  strokeDasharray={`${scores.finalScore * 0.88} 88`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold text-primary">
                {scores.finalScore}
              </span>
            </div>
            <span className="text-[9px] font-mono text-muted-foreground mt-0.5">MATCH</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{entity.description}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {entity.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-secondary text-secondary-foreground">
              <Tag className="h-2.5 w-2.5" />
              {tag}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="text-xs font-mono text-muted-foreground">{entity.date}</span>
          <div className="flex flex-wrap gap-2">
            <a
              href={getViewPdfUrl(entity.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <FileText className="h-3 w-3" />
              View PDF
            </a>
            <a
              href={getDownloadPdfUrl(entity.id)}
              download
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-secondary text-secondary-foreground hover:bg-muted transition-colors"
            >
              <Download className="h-3 w-3" />
              Download PDF
            </a>
            <button
              onClick={onViewDetails}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            >
              <Eye className="h-3 w-3" />
              View Details
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
