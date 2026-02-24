/**
 * PDF API routes - View, Download single PDF, Download all results
 */
import express from "express";
import { getAllEntities, getEntityById } from "../db/connection.js";
import { performSearch } from "../services/searchEngine.js";
import { generateEntityPdf, generateAllResultsPdf } from "../services/pdfService.js";

const router = express.Router();

function normalizeEntity(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: typeof row.tags === "string" ? JSON.parse(row.tags || "[]") : row.tags,
    date: row.date,
    priority: row.priority_weight ?? 0.5,
    relatedIds: typeof row.related_ids === "string" ? JSON.parse(row.related_ids || "[]") : [],
    pdfPath: row.pdf_path,
  };
}

/**
 * GET /view-pdf/:id - Open PDF in browser
 */
router.get("/view-pdf/:id", async (req, res) => {
  try {
    const row = getEntityById(req.params.id);
    if (!row) {
      return res.status(404).json({ error: "Entity not found" });
    }

    const entity = normalizeEntity(row);
    const pdfBuffer = await generateEntityPdf(entity);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${entity.id}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error("View PDF error:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

/**
 * GET /download-pdf/:id - Download single PDF
 */
router.get("/download-pdf/:id", async (req, res) => {
  try {
    const row = getEntityById(req.params.id);
    if (!row) {
      return res.status(404).json({ error: "Entity not found" });
    }

    const entity = normalizeEntity(row);
    const pdfBuffer = await generateEntityPdf(entity);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${entity.id}-${entity.title?.slice(0, 30).replace(/\s/g, "_") || "document"}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error("Download PDF error:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

/**
 * GET /download-all-pdf - Generate consolidated PDF of current search results
 * Query params: query, categories (JSON array), dateStart, dateEnd
 */
router.get("/download-all-pdf", async (req, res) => {
  try {
    const { query, categories, dateStart, dateEnd } = req.query;

    let filters = {};
    if (categories) {
      try {
        filters.categories = JSON.parse(categories);
      } catch (_) {}
    }
    if (dateStart) filters.dateStart = dateStart;
    if (dateEnd) filters.dateEnd = dateEnd;

    const entities = getAllEntities();
    const results = performSearch(entities, (query || "").trim(), filters);

    if (results.length === 0) {
      return res.status(404).json({ error: "No results to export" });
    }

    const normalized = results.map(r => ({
      entity: {
        ...r.entity,
        tags: Array.isArray(r.entity.tags) ? r.entity.tags : JSON.parse(r.entity.tags || "[]"),
        relatedIds: Array.isArray(r.entity.relatedIds) ? r.entity.relatedIds : JSON.parse(r.entity.related_ids || "[]"),
      },
      scores: r.scores,
    }));

    const pdfBuffer = await generateAllResultsPdf(normalized);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="synapse-search-results.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error("Download all PDF error:", err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

export default router;
