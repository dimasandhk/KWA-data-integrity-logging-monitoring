import { promises as fs } from "fs";
import path from "path";
import { getLogFilePath } from "./logger.js";

const LOG_FILE = getLogFilePath();
const LOG_PATTERN =
  /^\[(?<timestamp>[^\]]+)]\s+(?<level>INFO|WARNING|ALERT):\s+(?<message>.+)$/;

const parseLine = (line) => {
  const match = LOG_PATTERN.exec(line);
  if (!match) {
    return null;
  }
  return {
    timestamp: match.groups.timestamp,
    level: match.groups.level,
    message: match.groups.message
  };
};

export const readLogEntries = async () => {
  try {
    const content = await fs.readFile(LOG_FILE, "utf8");
    return content
      .split(/\r?\n/)
      .filter(Boolean)
      .map(parseLine)
      .filter((entry) => entry !== null);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
};

export const summarizeEntries = (entries) => {
  const statusByFile = new Map();
  let lastAnomaly = null;

  for (const entry of entries) {
    const fileMatch = entry.message.match(/"(.+?)"/);
    const fileName = fileMatch ? fileMatch[1] : null;

    if (entry.level === "INFO") {
      if (entry.message.includes("verified OK")) {
        if (fileName) {
          statusByFile.set(fileName, "safe");
        }
      } else if (entry.message.includes("baseline recorded")) {
        if (fileName && !statusByFile.has(fileName)) {
          statusByFile.set(fileName, "safe");
        }
      }
    }

    if (entry.level === "WARNING" || entry.level === "ALERT") {
      if (fileName) {
        statusByFile.set(fileName, "compromised");
      }
      lastAnomaly = entry.timestamp;
    }
  }

  let safeCount = 0;
  let compromisedCount = 0;

  for (const status of statusByFile.values()) {
    if (status === "safe") {
      safeCount += 1;
    } else if (status === "compromised") {
      compromisedCount += 1;
    }
  }

  return {
    safeCount,
    compromisedCount,
    lastAnomaly,
    statuses: Object.fromEntries(statusByFile)
  };
};

export const getLogFileRelativePath = () =>
  path.relative(process.cwd(), LOG_FILE);
