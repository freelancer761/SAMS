/*
 * SAMS · Nhóm 8 · Khởi động ứng dụng cục bộ
 * Triển khai hệ thống — Nguyễn Duy Hoàng
 * Rà soát triển khai — Nguyễn Anh Trường
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 14)) {
  console.error('Can Node.js 22.14+ hoac 24.');
  process.exit(1);
}
if (!existsSync(new URL('../frontend/dist/index.html', import.meta.url))) {
  console.error('Chua co giao dien. Chay npm run install:frontend va npm run build');
  process.exit(1);
}
try {
  const { default: server } = await import('../backend/demo/server.mjs');
  server.once('error', (e) => {
    console.error(
      e.code === 'EADDRINUSE' ? 'Cong dang duoc su dung. Hay dong ban SAMS khac hoac dat PORT.' : e.message,
    );
    process.exit(1);
  });
  server.once('listening', () => {
    if (process.platform === 'win32' && !process.env.SAMS_NO_BROWSER)
      spawn('explorer.exe', ['http://127.0.0.1:' + server.address().port + '/'], {
        detached: true,
        stdio: 'ignore',
      })
        .on('error', () => console.log('Mo trinh duyet theo dia chi tren.'))
        .unref();
  });
} catch (e) {
  console.error('SAMS:', e.message);
  process.exit(1);
}
