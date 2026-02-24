/**
 * SynapseSearch API Server
 * Node.js + Express backend for semantic search and PDF handling
 */
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import searchRoutes from "./routes/search.js";
import pdfRoutes from "./routes/pdf.js";
import { ensureSeeded } from "./db/connection.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;

ensureSeeded();

const app = express();
app.use(cors());
app.use(express.json());

// API routes
app.use("/search", searchRoutes);
app.use("/", pdfRoutes);

app.get("/health", (_, res) => res.json({ status: "ok", service: "SynapseSearch API" }));

app.listen(PORT, () => {
  console.log(`SynapseSearch API running at http://localhost:${PORT}`);
});
