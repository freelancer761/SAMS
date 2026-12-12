/*
 * SAMS · Nhóm 8 · Sao lưu và phục hồi SQLite
 * Thiết kế CSDL — Bùi Trần Thanh Tùng
 * Lập trình CSDL — Hoàng Phúc Vũ Trụ
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
const base = fileURLToPath(new URL('../backend/demo/data/', import.meta.url));
const active = path.resolve(process.env.SAMS_DATA_FILE || path.join(base, 'sams.sqlite'));
if (process.env.SAMS_DB === 'mysql') throw Error('Dùng MySQL Workbench Data Export cho chế độ MySQL.');
const source = process.argv[2] ? path.resolve(process.argv[2]) : active;
const db = new DatabaseSync(source, { readOnly: true });
if (
  db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok' ||
  db.prepare('PRAGMA foreign_key_check').all().length ||
  !db.prepare('SELECT id FROM sams_meta WHERE id=1').get()
)
  throw Error('Bản nguồn không hợp lệ');
const stamp = new Date().toISOString().replace(/\D/g, '') + '-' + randomBytes(3).toString('hex');
const target = path.join(
  base,
  process.argv[2] ? 'restored-' + stamp + '.sqlite' : 'backups/sams-' + stamp + '.sqlite',
);
fs.mkdirSync(path.dirname(target), { recursive: true });
db.prepare('VACUUM INTO ?').run(target);
db.close();
const check = new DatabaseSync(target, { readOnly: true });
if (
  check.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok' ||
  check.prepare('PRAGMA foreign_key_check').all().length
)
  throw Error('Bản sao bị lỗi');
check.close();
console.log('Bản sao đã kiểm tra:', target);
if (process.argv[2])
  console.log(
    'Dùng trên PowerShell:\n$env:SAMS_DATA_FILE = "' + target + '"\nnode backend/demo/server.mjs',
  );
