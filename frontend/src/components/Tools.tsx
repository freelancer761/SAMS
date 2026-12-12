/*
 * SAMS · Nhóm 8 · Thành phần biểu mẫu dùng chung
 * Quy ước lập trình — Bùi Trần Thanh Tùng
 */
import React from 'react';
import { useApp } from '../context/AppContext';
export const money = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
export const dateTime = (s: string) => s?.slice(0, 16).replace('T', ' ') || '—';
export function Heading({
  code,
  title,
  children,
}: {
  code: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p className="eyebrow">{code}</p>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="panel">
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
export function Rows({ labels, data }: { labels: string[]; data: React.ReactNode[][] }) {
  return data.length ? (
    <div className="rows">
      <table>
        <thead>
          <tr>
            {labels.map((l, i) => (
              <th key={i}>{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v ?? '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="text-slate-400 py-2">Chưa có dữ liệu trong phạm vi này.</p>
  );
}
export const Input = ({
  label,
  name,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) => (
  <label>
    {label}
    <input name={name} required {...props} />
  </label>
);
export function Pick({ label, name, options }: { label: string; name: string; options: string[][] }) {
  return (
    <label>
      {label}
      <select name={name} required>
        {options.length ? (
          options.map(([id, l]) => (
            <option key={id} value={id}>
              {l || id}
            </option>
          ))
        ) : (
          <option value="">Không có lựa chọn</option>
        )}
      </select>
    </label>
  );
}
export function Form({
  op,
  children,
  title,
  confirmText,
  after,
}: {
  op: string;
  children: React.ReactNode;
  title: string;
  confirmText?: string;
  after?: () => void;
}) {
  const { execute, busy } = useApp();
  return (
    <form
      className="lineform"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        if (confirmText && !window.confirm(confirmText)) return;
        const r = await execute(op, [Object.fromEntries(new FormData(f))]);
        if (r.success) {
          f.reset();
          after?.();
        }
      }}
    >
      {children}
      <button disabled={busy} className="primary">
        {title}
      </button>
    </form>
  );
}
export function Do({
  op,
  value,
  label,
  confirmText,
}: {
  op: string;
  value: unknown;
  label: string;
  confirmText?: string;
}) {
  const { busy, execute } = useApp();
  return (
    <button
      className={confirmText ? 'warn' : 'minor'}
      disabled={busy}
      onClick={() => {
        if (!confirmText || window.confirm(confirmText)) void execute(op, [value]);
      }}
    >
      {label}
    </button>
  );
}
export function Metrics({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <div className="metrics">
      {items.map(([l, v]) => (
        <div className="panel" key={l}>
          <small>{l}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
export const options = (items: string[]) => items.map((s) => [s, s.replaceAll('_', ' ')]);
export function exportCSV(name: string, data: (string | number)[][]) {
  const csv = data
    .map((row) =>
      row
        .map((v) => {
          let s = String(v ?? '');
          if (/^[\s]*[-=+@]/.test(s)) s = "'" + s;
          return '"' + s.replaceAll('"', '""') + '"';
        })
        .join(','),
    )
    .join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8;' }));
  link.download = name + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
