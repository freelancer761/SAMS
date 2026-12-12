/*
 * SAMS · Nhóm 8 · Môi trường phát triển
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vite = path.join(root, 'frontend', 'node_modules', 'vite', 'bin', 'vite.js');
if (!existsSync(vite)) {
  console.error('Chạy npm run install:frontend trước.');
  process.exit(1);
}
const children = [
  spawn(process.execPath, [path.join(root, 'backend/demo/server.mjs')], { stdio: 'inherit', cwd: root }),
  spawn(process.execPath, [vite], { stdio: 'inherit', cwd: path.join(root, 'frontend') }),
];
let stopping = false;
const stop = (code = 0) => {
  if (stopping) return;
  stopping = true;
  children.forEach((p) => p.kill());
  process.exitCode = code;
};
children.forEach((p) => {
  p.on('exit', (code) => stop(code ?? 1));
  p.on('error', (e) => {
    console.error(e);
    stop(1);
  });
});
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
