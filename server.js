import "dotenv/config";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { formsRouter } from "./src/routes/forms.js";
import { getLeads, updateLeadStatus } from "./src/utils/db.js";

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({ origin: ["https://forms-project-theta.vercel.app", "http://localhost:5000"] }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/forms", formsRouter);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Server running" });
});

// Admin only: list leads, high priority first
app.get("/api/leads", async (req, res) => {
  if (!process.env.ADMIN_KEY) {
    return res.status(503).json({ error: "ADMIN_KEY not set" });
  }
  if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const leads = await getLeads();
    res.json({ leads });
  } catch (err) {
    console.error("getLeads failed:", err.message);
    res.status(500).json({ error: "Failed to load leads" });
  }
});

// Admin only: change lead status (new / contacted / closed)
app.patch("/api/leads/:id/status", async (req, res) => {
  if (!process.env.ADMIN_KEY) {
    return res.status(503).json({ error: "ADMIN_KEY not set" });
  }
  if (req.headers["x-admin-key"] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const id = Number(req.params.id);
  const { status } = req.body || {};
  const allowed = ["new", "contacted", "closed"];
  if (!Number.isInteger(id) || !allowed.includes(status)) {
    return res.status(400).json({ error: "Invalid id or status" });
  }
  try {
    const lead = await updateLeadStatus(id, status);
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    res.json({ lead });
  } catch (err) {
    console.error("updateLeadStatus failed:", err.message);
    res.status(500).json({ error: "Failed to update status" });
  }
});

// Only listen locally. On Vercel, Vercel will import app.
if (process.env.VERCEL !== "1" && process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

export default app;
