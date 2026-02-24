/**
 * PDF Service - Generate and serve PDFs for entities
 * Uses pdfkit to generate PDFs on-the-fly
 */
import PDFDocument from "pdfkit";

/**
 * Generate a PDF buffer for a single entity
 */
export function generateEntityPdf(entity) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const title = entity.title || "Untitled";
    const desc = entity.description || "";
    const category = entity.category || "";
    const tags = Array.isArray(entity.tags) ? entity.tags.join(", ") : entity.tags || "";
    const date = entity.date || "";
    const id = entity.id || "";

    doc.fontSize(20).font("Helvetica-Bold").text(title, { align: "left" });
    doc.moveDown(0.5);
    doc.fontSize(10).font("Helvetica").fillColor("#666666").text(`${category} · ${id}`, { align: "left" });
    doc.moveDown(1);
    doc.fontSize(12).font("Helvetica").fillColor("#333333").text(desc, { align: "left", width: 500 });
    doc.moveDown(1);
    if (tags) doc.fontSize(10).font("Helvetica-Oblique").text(`Tags: ${tags}`, { align: "left" });
    doc.moveDown(0.5);
    doc.fontSize(10).text(`Date: ${date}`, { align: "left" });
    doc.end();
  });
}

/**
 * Generate a consolidated PDF containing all search results
 */
export function generateAllResultsPdf(results) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(24).font("Helvetica-Bold").text("SynapseSearch – Search Results", { align: "left" });
    doc.moveDown(1);

    results.forEach((r, idx) => {
      const e = r.entity;
      const s = r.scores;

      doc.fontSize(14).font("Helvetica-Bold").text(`${idx + 1}. ${e.title}`, { align: "left" });
      doc.fontSize(9).font("Helvetica").fillColor("#666666").text(`${e.category} · ${e.id} · Match: ${s.finalScore}%`, { align: "left" });
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica").fillColor("#333333").text(e.description || "", { align: "left", width: 500 });
      doc.fontSize(9).text(`Tags: ${Array.isArray(e.tags) ? e.tags.join(", ") : e.tags || ""} | Date: ${e.date || ""}`, { align: "left" });
      doc.moveDown(1);
    });

    doc.end();
  });
}
