/*
 * SAMS · Nhóm 8 · Xác thực người dùng và quản lý phiên
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
import { randomBytes, createHmac, timingSafeEqual, scryptSync } from 'node:crypto';
import { DomainError } from './domain.mjs';
import { now, uid } from './db.mjs';
export const deny = (message, status = 400) => {
  throw new DomainError(status, message);
};
export const validate = (v, n = 1, m = 200) =>
  typeof v === 'string' && v.trim().length >= n && v.trim().length <= m
    ? v.trim()
    : deny('Nội dung phải có từ ' + n + ' đến ' + m + ' ký tự');
export const roles = ['QTHT', 'NVVP', 'NVMD', 'NVKT', 'BGD', 'QLNS', 'NVTB', 'KH', 'NVKTTC'];
const key = () => randomBytes(32).toString('hex');
const hash = (p, salt = key()) => salt + ':' + scryptSync(p, salt, 64).toString('hex');
function password(p) {
  if (typeof p !== 'string' || p.trim().length < 10 || p.length > 128) deny('Mật khẩu cần 10–128 ký tự');
  return hash(p);
}
const matches = (p, h) => {
  if (!h.includes(':') || typeof p !== 'string' || p.length > 128) return false;
  return timingSafeEqual(Buffer.from(hash(p, h.split(':')[0])), Buffer.from(h));
};
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const secret = () => Array.from(randomBytes(32), (n) => alphabet[n % 32]).join('');
export function otp(k, t) {
  const bits = [...k].map((x) => alphabet.indexOf(x).toString(2).padStart(5, '0')).join('');
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(t));
  const h = createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((s) => parseInt(s, 2))))
    .update(counter)
    .digest();
  return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1000000).padStart(6, '0');
}
function checkOTP(k, code, last) {
  const t = Math.floor(Date.now() / 30000);
  for (const n of [t, t - 1, t + 1]) if (n > Number(last) && otp(k, n) === code) return n;
  deny('Mã xác thực không hợp lệ hoặc đã dùng', 401);
}
export async function audit(db, user, action, table, id, details, airport) {
  await db.run(
    'INSERT INTO nhat_ky_he_thong(ma_nguoi_dung,hanh_dong,bang_tac_dong,du_lieu_moi,thoi_gian,created_by) VALUES(?,?,?,?,?,?)',
    user.id,
    action,
    table,
    JSON.stringify({ id, details, airport }),
    now(),
    user.id,
  );
}
export const sessions = new Map();
const attempts = new Map();
export const sessionKey = (req) => req.headers.cookie?.match(/(?:^|; *)sams=([a-f0-9]{64})\b/)?.[1];
export const identify = async (db, req) => {
  const token = sessionKey(req),
    session = sessions.get(token);
  if (!session || session.expires < Date.now()) deny('Vui lòng đăng nhập lại', 401);
  const u = await db.one(
    "SELECT * FROM nguoi_dung WHERE ma_nguoi_dung=? AND trang_thai='HOAT_DONG'",
    session.id,
  );
  if (!u) deny('Tài khoản đã bị khóa', 401);
  return {
    id: u.ma_nguoi_dung,
    role: u.ma_vai_tro.slice(3),
    name: u.ten_dang_nhap,
    airport: u.airport,
    mfa: !!u.bat_mfa,
  };
};
function revoke(id) {
  for (const [t, s] of sessions) if (s.id === id) sessions.delete(t);
}
export async function auth(db, req, res, mode, x) {
  const token = sessionKey(req);
  if (mode === 'logout') {
    sessions.delete(token);
    res.setHeader('Set-Cookie', 'sams=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0');
    return {};
  }
  if (mode === 'setup') {
    if ((await db.one('SELECT installed FROM sams_meta')).installed)
      deny('Hệ thống đã có quản trị viên', 409);
    const h = password(x.password);
    await db.run(
      "UPDATE nguoi_dung SET mat_khau_hash=?,trang_thai='HOAT_DONG',airport='*' WHERE ma_nguoi_dung='ND_ADMIN'",
      h,
    );
    await db.run('UPDATE sams_meta SET installed=1');
    if (x.demo) {
      if (x.demo === x.password) deny('Mật khẩu demo phải khác mật khẩu quản trị');
      const ids = ['ND_VP01', 'ND_MD01', 'ND_KT01', 'ND_TB01', 'ND_TC01', 'ND_BGD01', 'ND_KH01', 'ND_KH02'];
      for (const id of ids)
        await db.run(
          "UPDATE nguoi_dung SET mat_khau_hash=?,trang_thai='HOAT_DONG' WHERE ma_nguoi_dung=?",
          password(x.demo),
          id,
        );
    }
    x.username = 'admin_sams';
  }
  if (mode === 'login' || mode === 'setup') {
    const login = validate(x.username, 1, 50).toLowerCase();
    const nowMS = Date.now();
    for (const [t, s] of sessions) if (s.expires < nowMS) sessions.delete(t);
    for (const [k, a] of attempts) if (a.until <= nowMS) attempts.delete(k);
    const a = attempts.get(login) || { n: 0, until: nowMS + 60000 };
    if (a.n >= 6 || attempts.size > 100) deny('Quá nhiều lần thử, vui lòng chờ một phút', 429);
    const u = await db.one(
      "SELECT * FROM nguoi_dung WHERE ten_dang_nhap=? AND trang_thai='HOAT_DONG'",
      login,
    );
    a.n++;
    attempts.set(login, a);
    if (!u || !matches(x.password, u.mat_khau_hash))
      deny('Sai thông tin đăng nhập hoặc tài khoản bị khóa', 401);
    if (u.bat_mfa) {
      const step = checkOTP(u.totp_secret, x.code, u.totp_last);
      await db.run('UPDATE nguoi_dung SET totp_last=? WHERE ma_nguoi_dung=?', step, u.ma_nguoi_dung);
    }
    attempts.delete(login);
    await audit(
      db,
      { id: u.ma_nguoi_dung },
      'LOGIN',
      'nguoi_dung',
      u.ma_nguoi_dung,
      'Đăng nhập',
      u.airport,
    );
    const n = key();
    sessions.delete(token);
    sessions.set(n, { id: u.ma_nguoi_dung, expires: nowMS + 28800000 });
    res.setHeader('Set-Cookie', 'sams=' + n + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800');
    return { airport: u.airport };
  }
  const user = await identify(db, req);
  const session = sessions.get(token);
  const account = await db.one('SELECT * FROM nguoi_dung WHERE ma_nguoi_dung=?', user.id);
  if (!matches(x.password, account.mat_khau_hash)) deny('Mật khẩu hiện tại không đúng', 403);
  if (mode === 'enroll' && !user.mfa) {
    session.pending = secret();
    return { secret: session.pending };
  }
  if (mode === 'verify' && session.pending && !user.mfa) {
    const step = checkOTP(session.pending, x.code, 0);
    await db.run(
      'UPDATE nguoi_dung SET bat_mfa=1,totp_secret=?,totp_last=? WHERE ma_nguoi_dung=?',
      session.pending,
      step,
      user.id,
    );
    delete session.pending;
  } else if (mode === 'password') {
    await db.run(
      'UPDATE nguoi_dung SET mat_khau_hash=? WHERE ma_nguoi_dung=?',
      password(x.newPassword),
      user.id,
    );
  } else deny('Yêu cầu không hợp lệ');
  for (const [t, s] of sessions) if (s.id === user.id && t !== token) sessions.delete(t);
  await audit(db, user, mode, 'nguoi_dung', user.id, 'Cập nhật tài khoản', user.airport);
  return {};
}
export async function manageUser(db, user, op, x) {
  if (user.role !== 'QTHT') deny('Cần quyền quản trị', 403);
  if (op === 'addUser') {
    const name = validate(x.name, 3, 40).toLowerCase();
    if (!/^[a-z0-9._-]+$/.test(name) || !roles.includes(x.role))
      deny('Tên đăng nhập hoặc vai trò không hợp lệ');
    if (await db.one('SELECT 1 FROM nguoi_dung WHERE ten_dang_nhap=?', name))
      deny('Tên tài khoản đã tồn tại', 409);
    if (!(await db.one('SELECT 1 FROM san_bay WHERE ma_iata=?', x.airport || ''))) deny('Chọn sân bay');
    const id = uid('ND_');
    await db.run(
      "INSERT INTO nguoi_dung(ma_nguoi_dung,ma_vai_tro,ten_dang_nhap,mat_khau_hash,airport,trang_thai) VALUES(?,?,?,?,?,'HOAT_DONG')",
      id,
      'VT_' + x.role,
      name,
      password(x.password),
      x.role === 'QTHT' ? '*' : x.airport,
    );
    if (!['QTHT', 'KH', 'BGD'].includes(x.role)) {
      const type = { NVMD: 'MAT_DAT', NVKT: 'KY_THUAT', NVTB: 'TO_BAY' }[x.role] || 'HANG_KHONG';
      await db.run(
        'INSERT INTO nhan_vien(ma_nhan_vien,ma_nguoi_dung,ho_ten,loai_nhan_vien,bo_phan,airport) VALUES(?,?,?,?,?,?)',
        uid('NV_'),
        id,
        x.fullName ? validate(x.fullName, 2, 80) : name,
        type,
        x.role,
        x.airport,
      );
    }
    return id;
  }
  if (x.id === user.id || x.id === 'ND_ADMIN') deny('Không thể thay đổi tài khoản này', 403);
  const target = await db.one('SELECT * FROM nguoi_dung WHERE ma_nguoi_dung=?', x.id || '');
  if (!target) deny('Không có tài khoản', 404);
  if (op === 'resetUser')
    await db.run(
      'UPDATE nguoi_dung SET mat_khau_hash=?,bat_mfa=0,totp_secret=NULL,totp_last=NULL WHERE ma_nguoi_dung=?',
      password(x.password),
      x.id,
    );
  else {
    if (target.mat_khau_hash === '!') deny('Hãy đặt mật khẩu trước khi mở khóa');
    await db.run(
      'UPDATE nguoi_dung SET trang_thai=? WHERE ma_nguoi_dung=?',
      target.trang_thai === 'KHOA' ? 'HOAT_DONG' : 'KHOA',
      x.id,
    );
  }
  revoke(x.id);
  return x.id;
}
