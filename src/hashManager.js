import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const BASELINE_FILE = path.resolve(process.cwd(), "hash_db.json");

export const computeFileHash = async (filePath) => {
  const fileBuffer = await fs.readFile(filePath);
  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
};

export const loadBaseline = async () => {
  try {
    const data = await fs.readFile(BASELINE_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      return {};
    }
    throw error;
  }
};

export const saveBaseline = async (baseline) => {
  await fs.writeFile(BASELINE_FILE, JSON.stringify(baseline, null, 2), "utf8");
};

export const getBaselineFilePath = () => BASELINE_FILE;
