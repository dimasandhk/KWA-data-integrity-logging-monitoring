import { promises as fs } from "fs";
import path from "path";
import chokidar from "chokidar";
import { logger } from "./logger.js";
import { computeFileHash, loadBaseline, saveBaseline } from "./hashManager.js";
import { listFilesRecursively } from "./fileScanner.js";

const SECURE_DIR = path.resolve(process.cwd(), "secure_files");

const normalizeRelativePath = (absolutePath) =>
  path.relative(SECURE_DIR, absolutePath).replace(/\\/g, "/");

const ensureSecureDir = async () => {
  await fs.mkdir(SECURE_DIR, { recursive: true });
};

const computeCurrentHashes = async () => {
  const files = await listFilesRecursively(SECURE_DIR);
  const current = {};

  for (const { fullPath, relativePath } of files) {
    const hash = await computeFileHash(fullPath);
    current[relativePath] = { hash };
  }

  return current;
};

const simulateAlert = (message) => {
  console.warn(`[ALERT-SIMULATION] ${message}`);
};

const evaluateIntegrity = async () => {
  await ensureSecureDir();
  const baseline = await loadBaseline();
  const baselineKeys = Object.keys(baseline);
  const hasExistingBaseline = baselineKeys.length > 0;

  const current = await computeCurrentHashes();
  const seen = new Set(Object.keys(current));

  for (const [relativePath, { hash }] of Object.entries(current)) {
    if (!hasExistingBaseline) {
      await logger.info(`File "${relativePath}" baseline recorded.`);
      continue;
    }

    if (!baseline[relativePath]) {
      await logger.alert(`Unknown file "${relativePath}" detected.`);
      simulateAlert(`Unknown file detected: ${relativePath}`);
    } else if (baseline[relativePath].hash === hash) {
      await logger.info(`File "${relativePath}" verified OK.`);
    } else {
      await logger.warning(`File "${relativePath}" integrity failed!`);
      simulateAlert(`Integrity failed for ${relativePath}`);
    }
  }

  if (hasExistingBaseline) {
    for (const relativePath of baselineKeys) {
      if (!seen.has(relativePath)) {
        await logger.alert(`Baseline file "${relativePath}" missing!`);
        simulateAlert(`Baseline file missing: ${relativePath}`);
      }
    }
  }

  await saveBaseline(current);
  return current;
};

const handleAdd = async (filePath, baseline) => {
  let stat;
  try {
    stat = await fs.stat(filePath);
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  if (!stat.isFile()) return;

  const relativePath = normalizeRelativePath(filePath);
  await logger.alert(`Unknown file "${relativePath}" detected.`);
  simulateAlert(`Unknown file detected: ${relativePath}`);

  const hash = await computeFileHash(filePath);
  baseline[relativePath] = { hash };
  await saveBaseline(baseline);
};

const handleChange = async (filePath, baseline) => {
  let stat;
  try {
    stat = await fs.stat(filePath);
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  if (!stat.isFile()) return;

  const relativePath = normalizeRelativePath(filePath);
  const hash = await computeFileHash(filePath);

  if (!baseline[relativePath]) {
    await logger.alert(`Unknown file "${relativePath}" detected.`);
    simulateAlert(`Unknown file detected: ${relativePath}`);
  } else if (baseline[relativePath].hash === hash) {
    await logger.info(`File "${relativePath}" verified OK.`);
  } else {
    await logger.warning(`File "${relativePath}" integrity failed!`);
    simulateAlert(`Integrity failed for ${relativePath}`);
  }

  baseline[relativePath] = { hash };
  await saveBaseline(baseline);
};

const handleUnlink = async (filePath, baseline) => {
  const relativePath = normalizeRelativePath(filePath);

  if (baseline[relativePath]) {
    await logger.alert(`Baseline file "${relativePath}" missing!`);
    simulateAlert(`Baseline file missing: ${relativePath}`);
    delete baseline[relativePath];
    await saveBaseline(baseline);
  } else {
    await logger.info(`Non-baseline file "${relativePath}" removed.`);
  }
};

const startWatcher = async (baseline) => {
  const watcher = chokidar.watch(SECURE_DIR, {
    persistent: true,
    ignoreInitial: true,
    depth: 99
  });

  const attach = (event, handler) => {
    watcher.on(event, (filePath) => {
      handler(filePath, baseline).catch((error) => {
        logger.warning(
          `Watcher ${event} error on ${normalizeRelativePath(filePath)}: ${
            error.message
          }`
        );
      });
    });
  };

  attach("add", handleAdd);
  attach("change", handleChange);
  attach("unlink", handleUnlink);

  watcher.on("error", (error) => {
    logger.warning(`Watcher error: ${error.message}`);
  });

  await logger.info(
    `Watching directory "${
      path.relative(process.cwd(), SECURE_DIR) || "."
    }" for changes...`
  );
};

const run = async () => {
  const once = process.argv.includes("--once");

  const baseline = await evaluateIntegrity();

  if (once) {
    return;
  }

  await startWatcher(baseline);
};

run().catch((error) => {
  console.error("Failed to start monitor:", error);
  process.exitCode = 1;
});
