import {
  readLogEntries,
  summarizeEntries,
  getLogFileRelativePath
} from "./logSummary.js";

const printSummary = ({ safeCount, compromisedCount, lastAnomaly }) => {
  console.log("=== Security Log Summary ===");
  console.log(`Log file        : ${getLogFileRelativePath()}`);
  console.log(`Total safe files: ${safeCount}`);
  console.log(`Total issues    : ${compromisedCount}`);
  console.log(
    `Last anomaly    : ${lastAnomaly ?? "Tidak ada anomali yang tercatat"}`
  );
};

const run = async () => {
  const entries = await readLogEntries();

  if (entries.length === 0) {
    console.log(
      "Belum ada data log untuk dirangkum. Jalankan monitor terlebih dahulu."
    );
    return;
  }

  const summary = summarizeEntries(entries);
  printSummary(summary);
};

run().catch((error) => {
  console.error("Gagal membaca log:", error);
  process.exitCode = 1;
});
