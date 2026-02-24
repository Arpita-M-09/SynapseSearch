/**
 * SynapseSearch API client
 */
const API_BASE = import.meta.env.VITE_API_URL || "";

export interface SearchFilters {
  categories: string[];
  dateStart?: string;
  dateEnd?: string;
}

export interface SearchResult {
  entity: {
    id: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    date: string;
    priority: number;
    relatedIds: string[];
    pdfPath?: string;
  };
  scores: {
    exactScore: number;
    fuzzyScore: number;
    semanticScore: number;
    priorityWeight: number;
    finalScore: number;
  };
}

export async function search(query: string, filters: SearchFilters): Promise<SearchResult[]> {
  const res = await fetch(`${API_BASE}/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: query.trim(), filters }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Search failed");
  return data.results || [];
}

export function getViewPdfUrl(id: string): string {
  return `${API_BASE}/view-pdf/${id}`;
}

export function getDownloadPdfUrl(id: string): string {
  return `${API_BASE}/download-pdf/${id}`;
}

export function getDownloadAllPdfUrl(query: string, filters: SearchFilters): string {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (filters.categories?.length) params.set("categories", JSON.stringify(filters.categories));
  if (filters.dateStart) params.set("dateStart", filters.dateStart);
  if (filters.dateEnd) params.set("dateEnd", filters.dateEnd);
  return `${API_BASE}/download-all-pdf?${params.toString()}`;
}
