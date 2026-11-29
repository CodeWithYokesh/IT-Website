const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const db = new Database(process.env.DB_PATH || path.join(__dirname, "enquiries.sqlite"));

db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    course TEXT NOT NULL,
    message TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many enquiries from this connection. Please try again later." }
});

const insertEnquiry = db.prepare(`
  INSERT INTO enquiries (name, phone, course, message)
  VALUES (@name, @phone, @course, @message)
`);

app.post("/api/enquiries", enquiryLimiter, (req, res) => {
  const { name, phone, course, message = "" } = req.body || {};
  const clean = {
    name: typeof name === "string" ? name.trim() : "",
    phone: typeof phone === "string" ? phone.trim() : "",
    course: typeof course === "string" ? course.trim() : "",
    message: typeof message === "string" ? message.trim() : ""
  };

  if (clean.name.length < 2 || clean.name.length > 80) {
    return res.status(400).json({ error: "Please enter a name between 2 and 80 characters." });
  }
  if (!/^[+0-9()\-\s]{7,18}$/.test(clean.phone)) {
    return res.status(400).json({ error: "Please enter a valid phone number." });
  }
  if (clean.course.length < 2 || clean.course.length > 80) {
    return res.status(400).json({ error: "Please select a course or programme." });
  }
  if (clean.message.length > 500) {
    return res.status(400).json({ error: "Message must be 500 characters or fewer." });
  }

  const result = insertEnquiry.run(clean);
  res.status(201).json({ success: true, enquiryId: result.lastInsertRowid });
});

app.get("/api/admin/enquiries.csv", (req, res) => {
  const adminKey = process.env.ADMIN_KEY;
  if (!adminKey || req.get("x-admin-key") !== adminKey) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const rows = db.prepare("SELECT id, name, phone, course, message, created_at FROM enquiries ORDER BY id DESC").all();
  const columns = ["id", "name", "phone", "course", "message", "created_at"];
  const escapeCsv = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [columns.join(","), ...rows.map(row => columns.map(key => escapeCsv(row[key])).join(","))].join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", "attachment; filename=balaji-it-enquiries.csv");
  res.send("\uFEFF" + csv);
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Balaji IT website running at http://localhost:${PORT}`);
});
