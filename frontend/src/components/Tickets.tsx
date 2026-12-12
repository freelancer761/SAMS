/*
 * SAMS · Nhóm 8 · Vé, thủ tục bay và xác nhận lên máy bay
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import jsQR from 'jsqr';
import { useApp } from '../context/AppContext';
import { Heading, Panel, Rows, Input, Form, Do, money, dateTime } from './Tools';
import { Plane, Ticket } from 'lucide-react';
export function Tickets() {
  const { extra, seats, flights, currentAirportIata, execute, busy, user, baggages } = useApp();
  const [day, date] = useState('2026-11-20'),
    [to, dest] = useState(''),
    [ref, select] = useState(''),
    [seat, choose] = useState(''),
    [q, search] = useState(''),
    [qr, show] = useState('');
  const list = flights.filter(
    (f) =>
      f.sanBayDi === currentAirportIata &&
      f.maCong &&
      f.maMayBay &&
      !['DANG_BAY', 'DA_HA_CANH', 'DA_HUY'].includes(f.trangThai) &&
      (!day || f.ngayBay === day) &&
      (!to || f.sanBayDen === to),
  );
  const f = list.find((f) => f.maChuyenBay === ref) || list[0];
  const rows = f ? seats[f.maMayBay!] || [] : [];
  const taken = new Set(extra.booked.filter((t) => t.flight === f?.maChuyenBay).map((t) => t.seat));
  const available = rows.filter((t) => !taken.has(t.maGhe) && t.trangThai === 'HOAT_DONG');
  const chosen = available.find((t) => t.maGhe === seat);
  const staff = ['QTHT', 'NVMD'].includes(user.role),
    canCheck = staff || user.role === 'KH';
  const tickets = extra.tickets.filter((t) =>
    [t.ho_ten, t.ma_pnr, t.soHieu, t.so_ghe].join(' ').toLowerCase().includes(q.trim().toLowerCase()),
  );
  const other = user.role === 'KH' ? extra.tickets.find((t) => t.ma_nguoi_dung === user.id) : undefined;
  const cols = rows.some((t) => t.soGhe.endsWith('J')) ? 9 : 6;
  const current = extra.tickets.find((t) => t.ma_ve === qr && t.trang_thai_ve === 'DA_XUAT');
  return (
    <div className="workspace">
      <Heading code="F07 · F08 · F09 · F15" title="Đặt vé và làm thủ tục">
        <small>Giao dịch mô phỏng · Không nhập thông tin cá nhân thật.</small>
      </Heading>
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Chọn chuyến đi">
          <div className="lineform">
            <label>
              Ngày khởi hành
              <input type="date" value={day} onChange={(e) => date(e.target.value)} />
            </label>
            <label>
              Nơi đến
              <select value={to} onChange={(e) => dest(e.target.value)}>
                <option value="">Tất cả</option>
                {[
                  ...new Set(
                    flights.filter((t) => t.sanBayDi === currentAirportIata).map((t) => t.sanBayDen),
                  ),
                ].map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="space-y-2 mt-4 max-h-80 overflow-auto">
            {list.map((t) => (
              <button
                key={t.maChuyenBay}
                onClick={() => {
                  select(t.maChuyenBay);
                  choose('');
                }}
                className={
                  'w-full text-left rounded-xl p-4 flex justify-between items-center border ' +
                  (f === t ? 'bg-sky-950 border-sky-500' : 'bg-slate-950 border-slate-700')
                }
              >
                <span>
                  <b className="text-sky-300">{t.soHieuChuyenBay}</b>
                  <span className="block mt-1">{dateTime(t.gioKhoiHanhDuKien)}</span>
                </span>
                <span className="flex gap-3 items-center text-lg font-semibold">
                  {t.sanBayDi}
                  <Plane size={18} />
                  {t.sanBayDen}
                </span>
              </button>
            ))}
            {!list.length && <p>Không có chuyến đã phân bổ phù hợp. Thử ngày 20/11/2026 tại HAN.</p>}
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Giá gồm phí mẫu 400.000 ₫. Mã AUTUMN2026 giảm 10% cho các ngày bay đủ điều kiện.
          </p>
        </Panel>
        <Panel
          title={
            f ? 'Chọn ghế · ' + f.soHieuChuyenBay + ' · ' + available.length + ' ghế trống' : 'Chọn ghế'
          }
        >
          {f && (
            <>
              <div className="flex justify-between text-xs text-slate-400 mb-3">
                <span>Phổ thông · 1.850.000 ₫</span>
                <span className="text-amber-300">Thương gia · 2.600.000 ₫</span>
              </div>
              <div
                style={{ gridTemplateColumns: 'repeat(' + cols + ', minmax(32px,1fr))' }}
                className="grid gap-1 overflow-auto max-h-44 rounded-xl bg-slate-950 p-3 mb-4"
              >
                {rows.map((t) => (
                  <button
                    key={t.maGhe}
                    style={{ gridColumnStart: 'ABCDEFGHJ'.indexOf(t.soGhe.slice(-1)) + 1 }}
                    title={t.soGhe + ' · ' + (taken.has(t.maGhe) ? 'Đã bán' : t.trangThai)}
                    disabled={taken.has(t.maGhe) || t.trangThai !== 'HOAT_DONG'}
                    onClick={() => choose(t.maGhe)}
                    className={
                      'rounded py-2 text-xs disabled:bg-slate-800 disabled:text-slate-400 disabled:line-through ' +
                      (chosen === t
                        ? 'bg-sky-500 text-white'
                        : t.hangKhoang === 'THUONG_GIA'
                          ? 'bg-amber-900 text-amber-200'
                          : 'bg-slate-700 hover:bg-sky-800')
                    }
                  >
                    {t.soGhe}
                  </button>
                ))}
              </div>
              <form
                className="lineform"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const r = await execute('book', [
                    { ...Object.fromEntries(new FormData(form)), seat, flight: f.maChuyenBay },
                  ]);
                  if (r.success) {
                    form.reset();
                    choose('');
                    search('');
                  }
                }}
              >
                <Input
                  label="Họ tên mẫu"
                  name="name"
                  key={other?.ho_ten}
                  defaultValue={other?.ho_ten}
                  readOnly={!!other}
                  minLength={2}
                />
                <Input label="Mã giảm giá" name="voucher" required={false} />
                <button className="primary" disabled={!chosen || busy}>
                  <Ticket size={16} />
                  {chosen
                    ? 'Xuất vé ' +
                      chosen.soGhe +
                      ' · ' +
                      money(chosen.hangKhoang === 'THUONG_GIA' ? 2600000 : 1850000)
                    : 'Chọn ghế trống'}
                </button>
              </form>
              <small>Giá trên nút hiển thị trước khi trừ mã giảm giá.</small>
            </>
          )}
        </Panel>
      </div>
      <Panel title="Danh sách vé">
        <div className="mb-3 max-w-sm">
          <input
            aria-label="Tìm vé"
            type="search"
            value={q}
            placeholder="Tên, PNR, số hiệu, ghế…"
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <Rows
          labels={['PNR', 'Hành khách', 'Chuyến · Ghế', 'Giá vé', 'Trạng thái', 'Thao tác']}
          data={tickets.map((t) => {
            const active = t.trang_thai_ve === 'DA_XUAT',
              landed = flights.find((f) => f.maChuyenBay === t.ma_chuyen_bay)?.trangThai === 'DA_HA_CANH';
            return [
              t.ma_pnr,
              <div>
                {t.ho_ten}
                <small className="block">
                  {t.hang_the_hoi_vien} · {t.diem_dam_bay} dặm
                </small>
              </div>,
              t.soHieu + ' · ' + t.so_ghe,
              money(t.tong_tien),
              !active
                ? t.trang_thai_ve
                : t.thoi_gian_qua_cua
                  ? 'Đã qua cửa'
                  : t.ma_the
                    ? 'Đã check-in'
                    : 'Đã xuất vé',
              active && (
                <div className="flex gap-2">
                  {t.ma_the ? (
                    <button className="minor" onClick={() => show(t.ma_ve)}>
                      Xem thẻ QR
                    </button>
                  ) : (
                    !landed && (
                      <>
                        {canCheck && <Do op="checkin" value={t.ma_ve} label="Check-in" />}
                        <Do
                          op="refund"
                          value={t.ma_ve}
                          label="Hủy vé"
                          confirmText={'Hủy vé ' + t.ma_pnr + ' và giải phóng ghế?'}
                        />
                      </>
                    )
                  )}
                  {landed && canCheck && (
                    <button
                      className="minor"
                      onClick={() => {
                        const score = prompt('Điểm từ 1 đến 5');
                        if (score) {
                          const note = prompt('Nhận xét');
                          if (note) void execute('review', [{ id: t.ma_ve, score, note }]);
                        }
                      }}
                    >
                      Đánh giá
                    </button>
                  )}
                </div>
              ),
            ];
          })}
        />
      </Panel>
      {current && (
        <div
          className="fixed inset-0 bg-black/70 flex justify-center items-center p-4 z-50"
          onClick={() => show('')}
        >
          <div
            role="dialog"
            aria-label="Thẻ lên máy bay"
            className="panel w-full max-w-lg max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3>Thẻ mẫu · {current.soHieu}</h3>
              <div className="flex gap-2">
                <button className="minor" onClick={() => window.print()}>
                  In thẻ
                </button>
                <button className="minor" onClick={() => show('')}>
                  Đóng
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 items-center mb-4">
              <QRCodeSVG value={current.ma_qr_boarding} size={144} marginSize={4} />
              <div>
                <b>{current.ho_ten}</b>
                <p>
                  {dateTime(
                    flights.find((f) => f.maChuyenBay === current.ma_chuyen_bay)?.gioKhoiHanhDuKien || '',
                  )}{' '}
                  · {current.ma_pnr}
                </p>
                <p>
                  Ghế {current.so_ghe} ·{' '}
                  {flights.find((f) => f.maChuyenBay === current.ma_chuyen_bay)?.maCong}
                </p>
                <small className="break-all">{current.ma_qr_boarding}</small>
              </div>
            </div>
            {staff && !current.thoi_gian_qua_cua && (
              <Form op="addBag" title="Ký gửi">
                <input type="hidden" name="id" value={current.ma_ve} />
                <Input name="kg" label="Khối lượng (kg)" min=".01" max="50" step=".01" type="number" />
              </Form>
            )}
            {baggages
              .filter((b) => b.maVe === current.ma_ve)
              .map((b) => (
                <div key={b.maHanhLy} className="flex gap-4 items-center mt-4">
                  <QRCodeSVG value={b.maTheQR} size={100} marginSize={4} />
                  <div>
                    {b.trongLuongKg} kg · {b.trangThai}
                    <br />
                    Phụ thu {money(b.cuocQuaCan)}
                    <br />
                    <small>{b.maTheQR}</small>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
export function Reader() {
  const { execute, baggages, boardingPasses } = useApp(),
    [code, set] = useState(''),
    [error, alert] = useState('');
  async function read(v: string) {
    const value = v.trim(),
      bag = baggages.find((b) => b.maTheQR === value),
      pass = boardingPasses.find((p) => p.maQR === value);
    if (!bag && !pass) {
      alert('Mã không khớp thẻ lên máy bay hoặc thẻ hành lý.');
      return;
    }
    alert('');
    if ((await execute(bag ? 'advanceBaggageStage' : 'scanBoardingPass', [value])).success) set('');
  }
  return (
    <div className="workspace mb-5">
      <Panel title="Quét mã tại quầy">
        <form
          className="lineform"
          onSubmit={(e) => {
            e.preventDefault();
            void read(code);
          }}
        >
          <Input
            label="Máy quét USB hoặc nhập mã"
            value={code}
            onChange={(e) => set(e.target.value)}
            placeholder="QR-BP-… / SAMS-BAG-…"
          />
          <button className="primary">Xác nhận quét</button>
          <Input
            label="Đọc ảnh QR từ máy"
            type="file"
            accept="image/png,image/jpeg"
            required={false}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                if (file.size > 5000000) throw Error();
                const bitmap = await createImageBitmap(file),
                  canvas = document.createElement('canvas'),
                  scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
                canvas.width = bitmap.width * scale;
                canvas.height = bitmap.height * scale;
                const ctx = canvas.getContext('2d')!;
                ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                bitmap.close();
                const data = jsQR(
                  ctx.getImageData(0, 0, canvas.width, canvas.height).data,
                  canvas.width,
                  canvas.height,
                );
                if (!data) throw Error();
                set(data.data);
                alert('Đã đọc ảnh. Kiểm tra mã rồi xác nhận quét.');
              } catch {
                alert('Chưa đọc được QR. Dùng ảnh rõ nét dưới 5 MB.');
              }
            }}
          />
        </form>
        {error && <p className="text-amber-300 mt-3">{error}</p>}
      </Panel>
      <details className="panel">
        <summary className="cursor-pointer">Truy vết hành lý và lập hồ sơ thất lạc</summary>
        {baggages.map((b) => (
          <div className="mt-4" key={b.maHanhLy}>
            <b>
              {b.maTheQR} · {b.trongLuongKg} kg · {money(b.cuocQuaCan)}{' '}
            </b>
            {b.pir || b.trangThai === 'DA_TRA' ? (
              b.pir
            ) : (
              <Do
                op="lostBag"
                label="Lập PIR"
                value={b.maHanhLy}
                confirmText="Ghi nhận hành lý thất lạc?"
              />
            )}
            {b.history.map((r) => (
              <div key={r.ma_lich_su_quet}>
                {dateTime(r.thoi_gian_quet)} · {r.vi_tri_quet}
              </div>
            ))}
          </div>
        ))}
      </details>
    </div>
  );
}
