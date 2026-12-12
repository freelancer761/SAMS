/*
 * SAMS · Nhóm 8 · Khởi tạo tài khoản và đăng nhập
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React, { useState } from 'react';
import { Plane, ArrowRight, ShieldCheck } from 'lucide-react';
import { request } from '../context/AppContext';
export function Login({ setup, ready }: { setup: boolean; ready: () => Promise<void> }) {
  const [error, setError] = useState(''),
    [demo, setDemo] = useState(false),
    [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (setup && data.password !== data.confirm) throw Error('Hai mật khẩu quản trị chưa trùng nhau');
      await request('/auth/' + (setup ? 'setup' : 'login'), data);
      await ready();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="entry">
      <section className="welcome">
        <div className="flex items-center gap-3 font-bold text-2xl tracking-widest">
          <Plane className="text-sky-300" size={32} />
          SAMS
        </div>
        <div className="my-8">
          <p className="eyebrow">PTIT &nbsp; / &nbsp; NHÓM 08</p>
          <h1 className="mt-3 text-3xl sm:text-4xl leading-tight font-semibold">
            Điều hành
            <br />
            hàng không
          </h1>
        </div>
        <svg viewBox="0 0 390 174" className="w-full hidden md:block" aria-hidden="true">
          <g fill="none" stroke="#87ceef" opacity=".25">
            {[38, 78, 118, 158].map((r) => (
              <circle key={r} cx="208" cy="160" r={r} />
            ))}
            <path d="M14 160H376M208 0V172M74 32L349 172M68 172L350 32" />
          </g>
          <path
            d="M32 145 Q165 -92 353 145"
            fill="none"
            stroke="#45c9fa"
            strokeDasharray="6 5"
            strokeWidth="1.6"
          />
          <g fill="#bfeafd" fontSize="13" fontFamily="monospace">
            <circle cx="32" cy="145" r="5" />
            <circle cx="353" cy="145" r="5" />
            <text x="20" y="170">
              HAN
            </text>
            <text x="341" y="170">
              SGN
            </text>
          </g>
          <g transform="translate(208 8) rotate(58 17 17)">
            <Plane size={34} fill="#bfeafd" color="#bfeafd" />
          </g>
        </svg>
        <p className="text-sm text-sky-200/80"></p>
      </section>
      <form className="auth-form" onSubmit={submit}>
        <ShieldCheck size={27} className="text-sky-400" />
        <h2 className="text-2xl font-semibold">{setup ? 'Khởi tạo hệ thống' : 'Đăng nhập SAMS'}</h2>
        {setup ? (
          <p>
            Đặt mật khẩu cho tài khoản <b className="text-white">admin_sams</b>. Mật khẩu cần ít nhất 10 ký
            tự.
          </p>
        ) : (
          <label>
            Tên đăng nhập
            <input name="username" autoComplete="username" required defaultValue="admin_sams" />
          </label>
        )}
        <label>
          {setup ? 'Mật khẩu quản trị' : 'Mật khẩu'}
          <input
            name="password"
            type="password"
            minLength={10}
            maxLength={128}
            required
            autoComplete={setup ? 'new-password' : 'current-password'}
          />
        </label>
        {setup ? (
          <>
            <label>
              Nhập lại mật khẩu
              <input name="confirm" type="password" required autoComplete="new-password" />
            </label>
            <label className="flex gap-2 items-center">
              <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} />
              Mở thêm 8 tài khoản mẫu để thử phân quyền
            </label>
            {demo && (
              <label>
                Mật khẩu mẫu chung, khác mật khẩu quản trị
                <input type="password" name="demo" minLength={10} required autoComplete="new-password" />
              </label>
            )}
          </>
        ) : (
          <label>
            Mã xác thực nếu đã bật MFA
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              name="code"
              placeholder="6 chữ số"
              maxLength={6}
            />
          </label>
        )}
        {error && (
          <p className="text-rose-300" role="alert">
            {error}
          </p>
        )}
        <button disabled={busy} className="primary justify-center">
          {busy ? 'Đang xử lý…' : setup ? 'Tạo tài khoản và vào SAMS' : 'Đăng nhập'}
          <ArrowRight size={17} />
        </button>
      </form>
    </main>
  );
}
