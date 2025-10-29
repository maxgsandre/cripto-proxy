import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);
const REQUIRE_AUTH = !!process.env.PROXY_AUTH_TOKEN;

const app = express();
app.use(helmet());
app.use(rateLimit({ windowMs: 60 * 1000, max: 60 }));
app.use(express.json());
app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    if (ALLOWED_ORIGINS.length === 0) return cb(null, true);
    return cb(null, ALLOWED_ORIGINS.includes(origin));
  }
}));

// Auth opcional
app.use((req, res, next) => {
  if (REQUIRE_AUTH) {
    const token = req.header("x-proxy-auth") || req.query.token;
    if (!token || token !== process.env.PROXY_AUTH_TOKEN) {
      return res.status(401).json({ error: "Unauthorized" });
    }
  }
  next();
});

// Logs simples
app.use((req, res, next) => {
  const t = Date.now();
  res.on("finish", () =>
    console.log(`${req.method} ${req.path} -> ${res.statusCode} in ${Date.now()-t}ms`)
  );
  next();
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.get("/time", async (req, res) => {
  try {
    const r = await fetch("https://api.binance.com/api/v3/time");
    const j = await r.json();
    res.status(r.status).json(j);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

// Relay: recebe URL já assinada e cabeçalhos, e repassa
app.post("/relay", async (req, res) => {
  try {
    const { url, headers } = req.body || {};
    if (!url) return res.status(400).json({ error: "url required" });
    const r = await fetch(url, { headers });
    const text = await r.text();
    let body; try { body = JSON.parse(text); } catch { body = { raw: text }; }
    return res.status(r.status).json(body);
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
});

app.listen(PORT, () => console.log(`Binance Proxy listening on http://localhost:${PORT}`));

export default app;