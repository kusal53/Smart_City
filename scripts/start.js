
import { spawn } from "node:child_process";

const processes = [
  ["API", ["scripts/php.js", "-S", "127.0.0.1:8000", "-t", ".", "api/router.php"]],
  ["app", ["node_modules/vite/bin/vite.js"]],
];

const children = processes.map(([, args]) => spawn(process.execPath, args, { stdio: "inherit" }));

let stopping = false;

function stopAll(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (child.exitCode === null) child.kill();
  process.exit(code);
}

