import express from "express";
import { readLogEntries, summarizeEntries } from "./logSummary.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/api/summary", async (_req, res) => {
  try {
    const entries = await readLogEntries();
    const summary = summarizeEntries(entries);
    res.json({
      ...summary,
      entries
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Gagal membaca log", error: error.message });
  }
});

app.get("/", async (_req, res) => {
  try {
    const entries = await readLogEntries();
    const summary = summarizeEntries(entries);
    const rows = Object.entries(summary.statuses)
      .map(
        ([file, status]) => `
          <tr>
            <td>${file}</td>
            <td>${status === "safe" ? "Aman" : "Bermasalah"}</td>
          </tr>`
      )
      .join("");

    res.send(`
      <!doctype html>
      <html lang="id">
        <head>
          <meta charset="utf-8" />
          <title>Security Monitor</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 2rem; background: #f6f8fa; }
            h1 { color: #0b3d91; }
            .cards { display: flex; gap: 1rem; margin-bottom: 2rem; }
            .card { background: #fff; padding: 1.5rem; border-radius: 12px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.1); min-width: 200px; }
            .card h2 { margin: 0; font-size: 1.2rem; color: #475569; }
            .card p { font-size: 1.8rem; margin: 0.5rem 0 0; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); }
            th, td { padding: 0.75rem 1rem; text-align: left; }
            th { background: #0b3d91; color: #fff; letter-spacing: 0.05em; }
            tr:nth-child(even) { background: #f8fafc; }
            .timestamp { color: #0b3d91; font-weight: bold; }
            footer { margin-top: 2rem; color: #64748b; font-size: 0.9rem; }
          </style>
        </head>
        <body>
          <h1>Security Monitor Dashboard</h1>
          <div class="cards">
            <div class="card">
              <h2>File Aman</h2>
              <p>${summary.safeCount}</p>
            </div>
            <div class="card">
              <h2>Issue Terbuka</h2>
              <p>${summary.compromisedCount}</p>
            </div>
            <div class="card">
              <h2>Anomali Terakhir</h2>
              <p class="timestamp">${summary.lastAnomaly ?? "Tidak ada"}</p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>File</th>
                <th>Status Terakhir</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="2">Belum ada data.</td></tr>'}
            </tbody>
          </table>
        </body>
      </html>
    `);
  } catch (error) {
    res.status(500).send(`<p>Gagal membaca log: ${error.message}</p>`);
  }
});

app.listen(PORT, () => {
  console.log(`Dashboard berjalan di http://localhost:${PORT}`);
});
