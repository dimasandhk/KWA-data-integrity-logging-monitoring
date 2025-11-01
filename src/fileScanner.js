import { promises as fs } from "fs";
import path from "path";

export const listFilesRecursively = async (rootDir) => {
  const result = [];

  const walk = async (currentDir) => {
    const entries = await fs.readdir(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        const relativePath = path
          .relative(rootDir, fullPath)
          .replace(/\\/g, "/");
        result.push({ fullPath, relativePath });
      }
    }
  };

  await walk(rootDir);
  return result;
};
