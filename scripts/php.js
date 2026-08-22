
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const windows = process.platform === "win32";
const binary = windows ? "php.exe" : "php";

const fallbacks = windows
  ? ["C:/xampp/php", "C:/wamp64/bin/php", "C:/laragon/bin/php", "C:/php", "C:/tools/php"]
  : ["/usr/local/bin", "/usr/bin", "/opt/homebrew/bin"];

function findPhp() {
  const dirs = [...(process.env.PATH ?? "").split(path.delimiter), ...fallbacks];

  for (const dir of dirs) {
    if (!dir) continue;
    const candidate = path.join(dir.replace(/^"|"$/g, ""), binary);
    if (existsSync(candidate)) return candidate;
  }

