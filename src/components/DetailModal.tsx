import { getRelatedEntities } from "@/lib/data";
import { getViewPdfUrl, getDownloadPdfUrl } from "@/lib/api";
import type { SearchResult } from "@/lib/api";
import { X, Link, BarChart3, FileText, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DetailModalProps {
  result: SearchResult | null;
  onClose: () => void;
}

export function DetailModal({ result, onClose }: DetailModalProps) {
  if (!result) return null;
  const { entity, scores } = result;
  const related = getRelatedEntities(entity);

  const scoreItems = [
    { label: "Exact Match Score", value: scores.exactScore, color: "text-primary" },
    { label: "Fuzzy Similarity Score", value: scores.fuzzyScore, color: "text-accent" },
    { label: "Semantic Score", value: scores.semanticScore, color: "text-info" },
    { label: "Entity Priority Weight", value: scores.priorityWeight, color: "text-warning" },
    { label: "Final Ranking Score", value: scores.finalScore, color: "text-success" },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-start justify-between p-6 pb-4 border-b border-border bg-card rounded-t-2xl">
            <div>
              <span className="text-[10px] font-mono text-primary uppercase tracking-wider">{entity.category} · {entity.id}</span>
              <h2 className="text-xl font-bold text-foreground mt-1">{entity.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={getViewPdfUrl(entity.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              >
                <FileText className="h-3.5 w-3.5" />
                View PDF
              </a>
              <a
                href={getDownloadPdfUrl(entity.id)}
                download
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-secondary text-secondary-foreground hover:bg-muted transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </a>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed">{entity.description}</p>

            {/* Score Breakdown */}
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
                <BarChart3 className="h-4 w-4 text-primary" />
                Score Breakdown
              </h3>
              <div className="space-y-2">
                {scoreItems.map(({ label, value, color }) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-32 shrink-0">{label}</span>
                    <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                    <span className={`text-xs font-mono font-bold w-10 text-right ${color}`}>{value}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-secondary p-3">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Date</span>
                <p className="text-foreground font-mono mt-1">{entity.date}</p>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <span className="text-[10px] font-mono text-muted-foreground uppercase">Tags</span>
                <p className="text-foreground font-mono mt-1 text-xs">{entity.tags.join(", ")}</p>
              </div>
            </div>

            {/* Related Entities */}
            {related.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
                  <Link className="h-4 w-4 text-primary" />
                  Related Entities ({related.length})
                </h3>
                <div className="space-y-2">
                  {related.map((r) => (
                    <div key={r.id} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-secondary/50 border border-border">
                      <span className="text-[10px] font-mono text-primary">{r.id}</span>
                      <span className="text-xs text-muted-foreground">{r.category}</span>
                      <span className="text-sm text-foreground flex-1">{r.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
