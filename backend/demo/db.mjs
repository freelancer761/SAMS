/*
 * SAMS · Nhóm 8 · Kết nối, khởi tạo và giao dịch SQL
 * Thiết kế CSDL — Bùi Trần Thanh Tùng
 * Lập trình CSDL — Hoàng Phúc Vũ Trụ
 * Rà soát phần lập trình CSDL — Vũ Hải Dương
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
const sqlFile = (name) =>
  fs
    .readFileSync(new URL('../database/mysql/' + name + '_sams.sql', import.meta.url), 'utf8')
    .replace(/^\s*--.*$/gm, '');
// Chỉ khởi tạo trên CSDL trống. Tạo mới view để tài khoản MySQL không cần quyền DROP.
const ddl = [...sqlFile('schema').matchAll(/CREATE TABLE [\s\S]*?;|CREATE OR REPLACE VIEW [\s\S]*?;/g)].map(
  (x) => x[0].replace(/^CREATE OR REPLACE VIEW/, 'CREATE VIEW'),
);
const seed = [...sqlFile('seed').matchAll(/INSERT INTO [\s\S]*?;(?=\s*(?:INSERT INTO|$))/g)].map(
  (x) => x[0],
);
// Only table/view definitions and INSERTs from the project. Never run DROP, USE or change FK checks.
if (ddl.length !== 45 || seed.length !== 43)
  throw Error('Bộ SQL khác bản 43 bảng được hỗ trợ. Hãy kiểm tra trước khi khởi tạo.');
const extra = [
  'CREATE TABLE sams_meta (id INT PRIMARY KEY, revision BIGINT NOT NULL, installed INT NOT NULL)',
  'ALTER TABLE nguoi_dung ADD airport VARCHAR(5) NULL',
  'ALTER TABLE nguoi_dung ADD totp_secret VARCHAR(64) NULL',
  'ALTER TABLE nguoi_dung ADD totp_last BIGINT NULL',
  'ALTER TABLE chuyen_bay ADD ly_do VARCHAR(400) NULL',
  'ALTER TABLE chuyen_bay ADD std_goc DATETIME NULL',
  'ALTER TABLE may_bay ADD ly_do_aog VARCHAR(400) NULL',
  'ALTER TABLE may_bay ADD code_canh VARCHAR(12) NULL',
  'ALTER TABLE cong_ra_may_bay ADD code_canh VARCHAR(12) NULL',
  'ALTER TABLE su_co ADD airport VARCHAR(5) NULL',
  'ALTER TABLE nhan_vien ADD airport VARCHAR(5) NULL',
  'ALTER TABLE ve_may_bay ADD ghe_giu VARCHAR(20) NULL',
  'CREATE UNIQUE INDEX uq_so_hieu_ngay ON chuyen_bay(so_hieu_chuyen_bay,ngay_bay)',
  'CREATE UNIQUE INDEX uq_ghe_tau ON ghe_ngoi(ma_may_bay,so_ghe)',
  'CREATE UNIQUE INDEX uq_ghe_dat ON ve_may_bay(ma_chuyen_bay,ghe_giu)',
  'CREATE INDEX ix_ma_ve_hanh_ly ON hanh_ly(ma_ve)',
];
function sqliteDDL(sql) {
  const auto = sql.match(/(\w+)\s+BIGINT\s+NOT NULL AUTO_INCREMENT/);
  if (auto)
    sql = sql
      .replace(auto[0], auto[1] + ' INTEGER PRIMARY KEY AUTOINCREMENT')
      .replace('PRIMARY KEY (' + auto[1] + '),', '');
  return sql
    .replace(/\) ENGINE=.*;/, ');')
    .replace(/CURRENT_TIMESTAMP\(6\)/g, 'CURRENT_TIMESTAMP')
    .replace(/^\s*INDEX .*$/gm, '')
    .replace(/,\s*\);/, ');');
}
export const uid = (prefix = '') => prefix + randomBytes(7).toString('hex').toUpperCase();
export const now = () => new Date(Date.now() + 25200000).toISOString().slice(0, 19).replace('T', ' ');
export async function openDB() {
  if (process.env.SAMS_DB && !['sqlite', 'mysql'].includes(process.env.SAMS_DB))
    throw Error('SAMS_DB chỉ nhận sqlite hoặc mysql');
  const mysql = process.env.SAMS_DB === 'mysql';
  let conn, query, run;
  if (mysql) {
    if (!process.env.MYSQL_USER || !process.env.MYSQL_PASSWORD)
      throw Error('Thiếu MYSQL_USER hoặc MYSQL_PASSWORD');
    const driver = await import('mysql2/promise');
    const database = process.env.MYSQL_DATABASE || 'sams_btl_v2';
    if (!/^sams_btl_[a-z0-9_]+$/.test(database)) throw Error('Dùng database riêng có tiền tố sams_btl_');
    conn = await driver.createConnection({
      host: '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3306),
      database,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      allowPublicKeyRetrieval: process.env.SAMS_TEST_MYSQL === '1',
      dateStrings: true,
      decimalNumbers: true,
      charset: 'utf8mb4',
      timezone: '+07:00',
    });
    query = async (sql, ...args) =>
      args.length ? (await conn.execute(sql, args))[0] : (await conn.query(sql))[0];
    run = query;
    const [lock] = await query("SELECT GET_LOCK(CONCAT('sams.',DATABASE()),2) AS ok");
    if (lock.ok !== 1) throw Error('Đã có tiến trình SAMS khác sử dụng database này');
  } else {
    const { DatabaseSync } = await import('node:sqlite');
    const file =
      process.env.SAMS_DATA_FILE || fileURLToPath(new URL('./data/sams.sqlite', import.meta.url));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    conn = new DatabaseSync(file);
    conn.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000; PRAGMA journal_mode=WAL;');
    query = async (sql, ...args) => conn.prepare(sql).all(...args);
    run = async (sql, ...args) => conn.prepare(sql).run(...args);
  }
  const one = async (...args) => (await query(...args))[0];
  const db = {
    mysql,
    run,
    query,
    one,
    close: () => (mysql ? conn.end() : conn.close()),
    storage: mysql ? 'MySQL' : 'SQLite',
  };
  let chain = Promise.resolve();
  db.tx = (fn) => {
    const result = chain.then(async () => {
      await run(mysql ? 'START TRANSACTION' : 'BEGIN IMMEDIATE');
      try {
        const v = await fn();
        await run('COMMIT');
        return v;
      } catch (e) {
        await run('ROLLBACK');
        throw e;
      }
    });
    chain = result.catch(() => {});
    return result;
  };
  const tables = await query(
    mysql
      ? 'SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()'
      : "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'",
  );
  if (!tables.length) {
    const init = async () => {
      for (const sql of [...ddl, ...extra]) await run(mysql ? sql : sqliteDDL(sql));
      for (const sql of seed) await run(sql);
      await run('INSERT INTO sams_meta VALUES (1,0,0)');
      await run("UPDATE nguoi_dung SET trang_thai='KHOA',bat_mfa=0,airport='HAN',mat_khau_hash='!'");
      await run("UPDATE nhan_vien SET airport='HAN'");
      await run("UPDATE su_co SET airport='HAN'");
      await run('UPDATE ve_may_bay SET ghe_giu=ma_ghe');
      await run("UPDATE may_bay SET code_canh=CASE WHEN tong_so_ghe>220 THEN 'CODE_E' ELSE 'CODE_C' END");
      await run(
        "UPDATE cong_ra_may_bay SET code_canh=CASE WHEN ma_cong='CG_HAN_04' THEN 'CODE_C' ELSE 'CODE_E' END",
      );
      await run(
        "UPDATE chuyen_bay SET std_goc=gio_khoi_hanh_du_kien,trang_thai=CASE WHEN trang_thai='TRE' THEN 'TRE_CHUYEN' WHEN trang_thai='DA_LEN_LICH' AND ma_may_bay IS NOT NULL THEN 'SAN_SANG_KHAI_THAC' ELSE trang_thai END",
      );
      await run(
        "UPDATE cong_ra_may_bay SET trang_thai='DANG_SU_DUNG' WHERE ma_cong IN (SELECT ma_cong_di FROM chuyen_bay)",
      );
      for (const a of await query('SELECT * FROM may_bay'))
        await fillSeats(db, a.ma_may_bay, a.tong_so_ghe);
    };
    if (mysql) await init();
    else await db.tx(init);
  } else if (
    !tables.some((t) => t.name === 'sams_meta') ||
    !(await one('SELECT id FROM sams_meta WHERE id=1'))
  )
    throw Error('Database có dữ liệu khác hoặc khởi tạo dở. Chọn database mới, không ghi đè.');
  return db;
}
export async function fillSeats(db, id, total) {
  const rows = await db.query('SELECT so_ghe FROM ghe_ngoi WHERE ma_may_bay=?', id);
  const found = new Set(rows.map((r) => r.so_ghe));
  const letters = total > 220 ? 'ABCDEFGHJ' : 'ABCDEF';
  for (let i = 0; found.size < total; i++) {
    const row = Math.floor(i / letters.length) + 1,
      seat = row + letters[i % letters.length];
    if (found.has(seat)) continue;
    await db.run(
      'INSERT INTO ghe_ngoi(ma_ghe,ma_may_bay,so_ghe,hang_khoang,cua_thoat_hiem) VALUES(?,?,?,?,?)',
      uid('GH_'),
      id,
      seat,
      row <= 2 ? 'THUONG_GIA' : 'PHO_THONG',
      row === 12 ? 1 : 0,
    );
    found.add(seat);
  }
}
