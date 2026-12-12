/*
 * SAMS · Nhóm 8 · API lịch bay, thông báo và bảng FIDS
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Thiết kế API F03 — Nguyễn Anh Trường
 * Frontend kết nối API F03 — Nguyễn Duy Hoàng
 * Rà soát mã nguồn F03 — Vũ Hải Dương
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DomainError } from './domain.mjs';
import { openDB } from './db.mjs';
import { auth, identify, deny, sessions, sessionKey } from './auth.mjs';
import { snapshot, flights, core } from './model.mjs';
import { available } from './operations.mjs';
import { act } from './services.mjs';
const dir = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
const db = await openDB(),
  streams = new Map();
const port = Number(process.env.PORT || 8080);
const send = (res, status, data, message = 'OK') => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(
    status === 204
      ? undefined
      : JSON.stringify({ code: status, message, data, timestamp: new Date().toISOString() }),
  );
};
async function body(req) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') deny('Yêu cầu JSON', 415);
  let chunks = [],
    size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) deny('Dữ liệu quá lớn', 413);
    chunks.push(chunk);
  }
  let x;
  try {
    x = JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    deny('JSON không hợp lệ');
  }
  if (!x || typeof x !== 'object' || Array.isArray(x)) deny('Nội dung không hợp lệ');
  return x;
}
function broadcast() {
  for (const [res, t] of streams) {
    if (!sessions.has(t) || sessions.get(t).expires < Date.now()) {
      res.write('event: expired\ndata: 1\n\n');
      res.end();
      streams.delete(res);
    } else res.write('data: changed\n\n');
  }
}
setInterval(() => {
  for (const [res, t] of streams) {
    if (!sessions.has(t) || sessions.get(t).expires < Date.now()) {
      res.write('event: expired\ndata: 1\n\n');
      res.end();
      streams.delete(res);
    } else res.write(': ping\n\n');
  }
}, 15000).unref();
const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  );
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  try {
    const u = new URL(req.url, 'http://localhost'),
      method = req.method,
      p = u.pathname;
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) deny('Host không hợp lệ', 403);
    if (
      req.headers.origin &&
      !['localhost', '127.0.0.1'].some((h) =>
        [3000, 4173, port].some((v) => req.headers.origin === 'http://' + h + ':' + v),
      )
    )
      deny('Không cho phép nguồn này', 403);
    if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) deny('Phương thức không hỗ trợ', 405);
    if (method === 'GET' && (p === '/' || /^\/assets\/[a-z0-9_.-]+\.(js|css|svg|png|woff2)$/i.test(p))) {
      const file = path.join(dir, p === '/' ? 'index.html' : p);
      if (!fs.existsSync(file)) deny('Cần chạy npm run build trước', 404);
      res.setHeader(
        'Content-Type',
        {
          '.css': 'text/css',
          '.js': 'text/javascript',
          '.html': 'text/html; charset=utf-8',
          '.png': 'image/png',
          '.svg': 'image/svg+xml',
          '.woff2': 'font/woff2',
        }[path.extname(file)],
      );
      return fs.createReadStream(file).pipe(res);
    }
    const x = method === 'GET' ? {} : await body(req);
    let change = false;
    const out = await db.tx(async () => {
      const meta = await db.one('SELECT * FROM sams_meta WHERE id=1');
      const revision = Number(meta.revision);
      if (p === '/api/v1/session' && method === 'GET') {
        if (!meta.installed || !sessions.has(sessionKey(req)))
          return [200, { setup: !meta.installed, loggedIn: false }];
        try {
          await identify(db, req);
          return [200, { setup: false, loggedIn: true }];
        } catch (e) {
          if (e.status === 401) return [200, { setup: false, loggedIn: false }];
          throw e;
        }
      }
      if (p === '/health' && method === 'GET')
        return [200, { status: 'UP', storage: db.storage, revision, setup: !meta.installed }];
      if (!p.startsWith('/api/v1/')) deny('Không tìm thấy API', 404);
      const route = p.slice(7);
      if (method === 'POST' && route.startsWith('/auth/')) {
        const data = await auth(db, req, res, route.slice(6), x);
        change = true;
        return [200, data];
      }
      const airportParam =
        u.searchParams.get('airport') || u.searchParams.get('maSanBay') || req.headers['x-airport-id'];
      // F03 · UC-014 · Chỉ cung cấp các trường công khai cho bảng FIDS.
      if (method === 'GET' && route === '/public/fids') {
        const day = u.searchParams.get('date') || u.searchParams.get('ngayBay'),
          direction = u.searchParams.get('direction');
        return [
          200,
          (await flights(db))
            .filter(
              (f) =>
                (!day || (direction === 'ARRIVAL' ? f.gioHaCanhDuKien.slice(0, 10) : f.ngayBay) === day) &&
                (!airportParam ||
                  (direction === 'DEPARTURE'
                    ? f.sanBayDi === airportParam
                    : direction === 'ARRIVAL'
                      ? f.sanBayDen === airportParam
                      : [f.sanBayDi, f.sanBayDen].includes(airportParam))),
            )
            .map(
              ({
                maChuyenBay,
                soHieuChuyenBay,
                sanBayDi,
                sanBayDen,
                ngayBay,
                gioKhoiHanhDuKien,
                gioHaCanhDuKien,
                gioCatCanhThucTe,
                gioHaCanhThucTe,
                maCong,
                trangThai,
              }) => ({
                maChuyenBay,
                soHieuChuyenBay,
                sanBayDi,
                sanBayDen,
                ngayBay,
                gioKhoiHanhDuKien,
                gioHaCanhDuKien,
                gioCatCanhThucTe,
                gioHaCanhThucTe,
                maCong,
                trangThai,
              }),
            ),
        ];
      }
      const user = await identify(db, req);
      if (x.airport && airportParam && x.airport !== airportParam) deny('Phạm vi không thống nhất', 400);
      const airport = airportParam || x.airport || (user.airport === '*' ? 'HAN' : user.airport);
      if (user.airport !== '*' && airport !== user.airport)
        deny('Tài khoản chưa được cấp sân bay này', 403);
      if (typeof airport !== 'string' || !(await db.one('SELECT 1 FROM san_bay WHERE ma_iata=?', airport)))
        deny('Sân bay không hợp lệ');
      if (x.role && x.role !== 'ROLE_' + user.role) deny('Vai trò không hợp lệ', 403);
      if (method === 'GET') {
        if (route === '/events') return ['stream', sessionKey(req)];
        const model = await snapshot(db, user, airport, revision),
          s = model.state;
        if (['/demo/state', '/state'].includes(route)) return [200, model];
        if (route === '/routes/active')
          return [
            200,
            s.routes
              .filter((t) => t.maSanBayDi === 'SB_' + airport && t.trangThai === 'HOAT_DONG')
              .map((t) => ({
                ...t,
                sanBayDi: airport,
                sanBayDen: t.maSanBayDen.slice(3),
                trangThaiHoatDong: true,
              })),
          ];
        if (route === '/f01/airports') return [200, s.airports];
        if (route === '/f02/aircrafts') return [200, s.aircraft];
        if (['/flights', '/f03/flights'].includes(route)) return [200, s.flights];
        const a = route.match(/^\/flights\/([\w-]+)\/available-resources$/);
        if (a && ['QTHT', 'NVVP'].includes(user.role))
          return [200, available(await core(db), a[1], airport)];
        deny('Không tìm thấy API', 404);
      }
      if ((x.revision ?? Number(req.headers['if-match'])) !== revision)
        deny('Dữ liệu vừa thay đổi. Hãy kiểm tra lại và thử lại.', 409);
      let op, args;
      const m = route.match(/^\/flights\/([\w-]+)(?:\/(assign|actual-times|adjust))?$/);
      if (method === 'POST' && ['/actions', '/demo/actions'].includes(route)) {
        op = x.action;
        args = x.args;
      } else if (method === 'POST' && route === '/flights') {
        op = 'createFlight';
        args = [x];
      } else if (m && method === 'DELETE' && !m[2]) {
        op = 'deleteFlight';
        args = [m[1]];
      } else if (m && method === 'POST' && m[2] === 'assign') {
        op = 'assignFlightResources';
        args = [m[1], x.maMayBay, x.maCong];
      } else if (m && method === 'PATCH' && m[2] === 'actual-times') {
        op = 'updateActualTimes';
        args = [m[1], x.gioCatCanhThucTe, x.gioHaCanhThucTe];
      } else if (m && method === 'PUT' && m[2] === 'adjust') {
        op = 'adjustFlight';
        args = [
          m[1],
          {
            isCancel: ['HUY', 'HUY_CHUYEN'].includes(x.loaiDieuChinh),
            newTime: x.gioKhoiHanhMoi,
            newGate: x.maCongMoi,
            newAircraft: x.maMayBayMoi,
            reason: x.lyDoDieuChinh,
          },
        ];
      } else deny('Không tìm thấy API', 404);
      const result = await act(db, user, airport, op, args);
      await db.run('UPDATE sams_meta SET revision=revision+1 WHERE id=1');
      change = true;
      if (method === 'DELETE') return [204];
      const next = await snapshot(db, user, airport, revision + 1);
      if (route.startsWith('/flights'))
        return [
          op === 'createFlight' ? 201 : 200,
          next.state.flights.find((f) => f.maChuyenBay === result.id),
          result.message,
        ];
      return [200, next, result.message];
    });
    if (out[0] === 'stream') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      streams.set(res, out[1]);
      res.write('retry: 3000\n: ready\n\n');
      res.on('close', () => streams.delete(res));
      return;
    }
    send(res, ...out);
    if (change) broadcast();
  } catch (e) {
    if (res.headersSent) return res.end();
    const status =
      e instanceof DomainError
        ? e.status
        : [1555, 2067, 787].includes(e.errcode) ||
            ['ER_DUP_ENTRY', 'ER_ROW_IS_REFERENCED_2'].includes(e.code)
          ? 409
          : 500;
    if (status === 500)
      console.error(
        e.code || e.name,
        e.stack?.split('\n').find((l) => l.includes('backend/demo/')),
      );
    send(
      res,
      status,
      null,
      e instanceof DomainError
        ? e.message
        : status === 409
          ? 'Dữ liệu trùng hoặc đã có liên kết'
          : 'Lỗi máy chủ. Thao tác chưa được ghi.',
    );
  }
});
server.listen(port, '127.0.0.1', () => console.log('SAMS · ' + db.storage + ' · http://127.0.0.1:' + port));

export default server;
