import { promises as fs } from "fs";
import path from "path";

const LOG_DIR = path.resolve(process.cwd(), "logs");
const LOG_FILE = path.join(LOG_DIR, "security.log");

const ensureLogDir = async () => {
  await fs.mkdir(LOG_DIR, { recursive: true });
};

const pad = (value) => value.toString().padStart(2, "0");

const formatTimestamp = (date = new Date()) => {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

export const logEvent = async (level, message) => {
  const timestamp = formatTimestamp();
  const line = `[${timestamp}] ${level}: ${message}`;
  await ensureLogDir();
  await fs.appendFile(LOG_FILE, `${line}\n`, "utf8");
  console.log(line);
  return line;
};

export const logger = {
  info: (message) => logEvent("INFO", message),
  warning: (message) => logEvent("WARNING", message),
  alert: (message) => logEvent("ALERT", message)
};

export const getLogFilePath = () => LOG_FILE;
