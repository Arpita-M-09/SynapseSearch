/**
 * Search API routes
 */
import express from "express";
import { getAllEntities } from "../db/connection.js";
import { performSearch } from "../services/searchEngine.js";

const router = express.Router();

/**
 * POST /search - Semantic search
 * Body: { query: string, filters?: { categories, dateStart, dateEnd } }
 */
router.post("/", (req, res) => {
  try {
    const { query, filters = {} } = req.body || {};

    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Query is required", results: [] });
    }

    const entities = getAllEntities();
    const results = performSearch(entities, query.trim(), filters);

    // Normalize entity shape for frontend
    const normalized = results.map(r => ({
      entity: {
        id: r.entity.id,
        title: r.entity.title,
        description: r.entity.description,
        category: r.entity.category,
        tags: Array.isArray(r.entity.tags) ? r.entity.tags : JSON.parse(r.entity.tags || "[]"),
        date: r.entity.date,
        priority: r.entity.priority ?? r.entity.priority_weight ?? 0.5,
        relatedIds: Array.isArray(r.entity.relatedIds) ? r.entity.relatedIds : JSON.parse(r.entity.related_ids || "[]"),
        pdfPath: r.entity.pdf_path,
      },
      scores: r.scores,
    }));

    return res.json({ results: normalized });
  } catch (err) {
    console.error("Search error:", err);
    return res.status(500).json({ error: "Search failed", results: [] });
  }
});

export default router;
