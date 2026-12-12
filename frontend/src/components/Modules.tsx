/*
 * SAMS · Nhóm 8 · Biểu mẫu quản trị và nghiệp vụ hỗ trợ
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React, { useState } from 'react';
import { useApp, request } from '../context/AppContext';
import {
  Heading,
  Panel,
  Rows,
  Input,
  Pick,
  Form,
  Do,
  Metrics,
  money,
  dateTime,
  options,
  exportCSV,
} from './Tools';
import { names } from './Navbar';
import { QRCodeSVG } from 'qrcode.react';
import { Flight } from '../types';
const flightList = (fs: Flight[]) => fs.map((t) => [t.maChuyenBay, t.soHieuChuyenBay + ' · ' + t.ngayBay]);
// F01 và F02 · Phân tích — Bùi Trần Thanh Tùng · Thiết kế — Nguyễn Duy Hoàng
export function Facilities({ fleet = false }: { fleet?: boolean }) {
  const { user, currentAirportIata, airports, gates, flights, aircraft, terminals } = useApp();
  const [build, setBuild] = useState('addTerminal');
  const conflicts = flights.filter(
    (f) =>
      !['DA_HUY', 'DA_HA_CANH'].includes(f.trangThai) &&
      aircraft.some((a) => a.maMayBay === f.maMayBay && ['AOG', 'BAO_DUONG'].includes(a.trangThaiKyThuat)),
  );
  return (
    <div className="workspace mb-4">
      {conflicts.length > 0 && (
        <p className="rounded-xl bg-amber-950 text-amber-200 p-3">
          Cần điều phối lại do tình trạng kỹ thuật · {conflicts.map((f) => f.soHieuChuyenBay).join(', ')}
        </p>
      )}
      <details className="panel">
        <summary className="cursor-pointer font-semibold text-sky-300">
          {fleet ? 'Thêm tàu bay và tạo sơ đồ ghế' : 'Thêm hạ tầng, đường bay và bảo trì cổng'}
        </summary>
        <div className="mt-4">
          {fleet ? (
            <Form op="addAircraft" title="Thêm máy bay">
              <Input label="Đăng ký" name="reg" placeholder="VN-A510" />
              <Input label="Dòng máy bay" name="model" />
              <Input label="Số seri" name="msn" />
              <Input type="number" label="Năm sản xuất" name="year" min="1950" />
              <Input label="Số ghế" name="size" type="number" min="1" max="600" />
              <Pick name="code" label="Mã sải cánh" options={options(['CODE_C', 'CODE_E', 'CODE_F'])} />
            </Form>
          ) : (
            <>
              {user.role !== 'NVKT' && (
                <div className="mb-6">
                  <div className="flex gap-2 flex-wrap mb-3">
                    {[
                      ['addTerminal', 'Nhà ga'],
                      ['addGate', 'Cổng'],
                      ['addStand', 'Bãi đỗ'],
                      ['addRunway', 'Đường băng'],
                      ...(user.role === 'QTHT' ? [['addAirport', 'Sân bay']] : []),
                    ].map(([op, title]) => (
                      <button
                        key={op}
                        className={op === build ? 'primary' : 'minor'}
                        onClick={() => setBuild(op)}
                      >
                        {title}
                      </button>
                    ))}
                  </div>
                  <Form key={build} op={build} title="Thêm hạ tầng">
                    <Input
                      label={build === 'addAirport' ? 'Mã IATA' : 'Mã tại sân bay'}
                      name="code"
                      maxLength={build === 'addAirport' ? 3 : 12}
                    />
                    {build !== 'addStand' && (
                      <Input label={build === 'addRunway' ? 'Ký hiệu' : 'Tên'} name="name" />
                    )}
                    {build === 'addAirport' && <Input label="Thành phố" name="city" />}
                    {build === 'addTerminal' && (
                      <>
                        <Pick
                          label="Loại"
                          name="kind"
                          options={[
                            ['NOI_DIA', 'Nội địa'],
                            ['QUOC_TE', 'Quốc tế'],
                          ]}
                        />
                        <Input label="Sức chứa" name="size" type="number" min={1} />
                      </>
                    )}
                    {build === 'addGate' && (
                      <>
                        <Pick
                          name="terminal"
                          label="Nhà ga"
                          options={terminals.map((t) => [t.maNhaGa, t.tenNhaGa])}
                        />
                        <Pick
                          label="Loại"
                          name="kind"
                          options={[
                            ['CAU_ONG_LONG', 'Cầu ống lồng'],
                            ['XE_BUYT', 'Xe buýt'],
                          ]}
                        />
                      </>
                    )}
                    {['addStand', 'addGate'].includes(build) && (
                      <Pick
                        name="wing"
                        label="Sải cánh"
                        options={options(['CODE_C', 'CODE_E', 'CODE_F'])}
                      />
                    )}
                    {build === 'addRunway' && (
                      <>
                        <Input label="Chiều dài (m)" type="number" name="length" />
                        <Input label="Chiều rộng (m)" type="number" name="width" />
                        <Input label="Slot/giờ" name="slots" type="number" />
                      </>
                    )}
                  </Form>
                </div>
              )}
              {user.role !== 'NVKT' && (
                <Form op="addRoute" title="Thêm đường bay">
                  <Pick
                    label={'Từ ' + currentAirportIata + ' đến'}
                    name="dest"
                    options={airports
                      .filter((a) => a.maIATA !== currentAirportIata)
                      .map((a) => [a.maIATA, a.thanhPho])}
                  />
                  <Input label="Quãng đường (km)" type="number" min="1" name="km" />
                  <Input label="Thời gian (phút)" type="number" min="1" name="minutes" />
                </Form>
              )}
              <Rows
                labels={['Mã cổng', 'Tên', 'Tình trạng', '']}
                data={gates.map((g) => [
                  g.maCong,
                  g.tenCong,
                  g.trangThai,
                  <Do
                    op="gateService"
                    value={g.maCong}
                    label={g.trangThai === 'BAO_TRI' ? 'Mở lại' : 'Bảo trì'}
                    confirmText="Xác nhận đổi tình trạng cổng?"
                  />,
                ])}
              />
            </>
          )}
        </div>
      </details>
    </div>
  );
}
export function Maintenance() {
  const { extra: s, user, aircraft } = useApp(),
    edit = user.role !== 'BGD';
  return (
    <div className="workspace">
      <Heading code="F12 · MRO" title="Bảo dưỡng và vật tư">
        <small>Đóng phiếu thực hành không cấp chứng chỉ CRS. Cập nhật trạng thái máy bay ở Đội bay.</small>
      </Heading>
      {edit && (
        <Panel title="Mở phiếu bảo dưỡng">
          <Form op="openOrder" title="Mở phiếu">
            <Pick label="Tàu bay" name="id" options={aircraft.map((t) => [t.maMayBay, t.soHieuDangKy])} />
            <Input name="note" label="Nội dung kỹ thuật" minLength={5} />
          </Form>
        </Panel>
      )}
      <Panel title="Lệnh công việc">
        {s.orders.map((o) => (
          <div className="border-t border-slate-700 py-4" key={o.ma_phieu}>
            <b>
              {o.ma_may_bay} · {o.ma_phieu} · {o.trang_thai}
            </b>
            <p className="my-3">{o.noi_dung_techlog}</p>
            {edit && o.trang_thai !== 'HOAN_THANH' && (
              <div className="flex gap-3 items-end flex-wrap">
                {s.parts.length > 0 && (
                  <Form op="usePart" title="Xuất kho">
                    <input type="hidden" name="id" value={o.ma_phieu} />
                    <Pick name="part" label="Mã vật tư" options={s.parts.map((t) => [t.ma_vat_tu])} />
                    <Input name="qty" type="number" label="Số lượng" min={1} />
                  </Form>
                )}
                <Do
                  op="closeOrder"
                  value={o.ma_phieu}
                  label="Đóng phiếu"
                  confirmText="Xác nhận đóng phiếu mẫu?"
                />
              </div>
            )}
          </div>
        ))}
        {!s.orders.length && 'Chưa có phiếu.'}
      </Panel>
      {edit && (
        <Panel title="Tồn kho">
          <Rows
            labels={['Mã', 'Vật tư', 'Lô', 'Còn lại', 'Tối thiểu', 'Đơn giá']}
            data={s.parts.map((p) => [
              p.ma_vat_tu,
              p.ten_vat_tu,
              p.so_lo_seri,
              <span className={p.so_luong_ton <= p.ton_kho_toi_thieu ? 'text-rose-300' : ''}>
                {p.so_luong_ton}
              </span>,
              p.ton_kho_toi_thieu,
              money(p.don_gia),
            ])}
          />
        </Panel>
      )}
    </div>
  );
}
export function Issues() {
  const { extra: s, user, flights, execute } = useApp();
  return (
    <div className="workspace">
      <Heading code="F13" title="Theo dõi sự cố" />
      {user.role !== 'BGD' && (
        <Panel title="Ghi nhận mới">
          <Form op="incident" title="Gửi báo cáo">
            <Pick label="Chuyến bay" name="flight" options={flightList(flights)} />
            <Pick
              label="Mức độ"
              name="level"
              options={[
                ['THAP', 'Thấp'],
                ['TRUNG_BINH', 'Trung bình'],
                ['CAO', 'Cao'],
              ]}
            />
            <Input label="Mô tả" name="note" minLength={4} />
          </Form>
        </Panel>
      )}
      {s.incidents.map((t) => (
        <Panel key={t.ma_su_co} title={t.ma_su_co + ' · ' + t.muc_do_nghiem_trong + ' · ' + t.trang_thai}>
          <small>
            {dateTime(t.thoi_gian_bao_cao)} · {t.ma_chuyen_bay}
          </small>
          <p className="my-3">{t.mo_ta}</p>
          {t.ket_qua_khac_phuc ||
            (['QTHT', 'NVVP', 'NVKT'].includes(user.role) && t.trang_thai !== 'DA_DONG' && (
              <button
                className="minor"
                onClick={() => {
                  const note = prompt('Kết quả xử lý (ít nhất 4 ký tự)');
                  if (note) void execute('resolve', [{ id: t.ma_su_co, note }]);
                }}
              >
                Ghi kết quả và đóng
              </button>
            ))}
        </Panel>
      ))}
      {!s.incidents.length && 'Chưa ghi nhận sự cố.'}
    </div>
  );
}
export function Staff() {
  const { extra: s, user, flights, currentAirportIata } = useApp();
  const manage = ['NVVP', 'QLNS', 'QTHT'].includes(user.role);
  const name = (id: string) => s.staff.find((t) => t.ma_nhan_vien === id)?.ho_ten || id;
  const confirm = (t: Record<string, any>) =>
    t.trang_thai_xac_nhan === 'DA_XAC_NHAN' ? (
      'Đã xác nhận'
    ) : user.role === 'QTHT' ||
      s.staff.find((p) => p.ma_nhan_vien === t.ma_nhan_vien)?.ma_nguoi_dung === user.id ? (
      <Do op="confirmShift" value={t.ma_phan_cong || t.ma_ca_truc} label="Xác nhận" />
    ) : (
      'Chờ xác nhận'
    );
  return (
    <div className="workspace">
      <Heading code="F04 · F05 · F06 · F16" title={manage ? 'Nhân sự và phân công' : 'Lịch cá nhân'} />
      {manage && (
        <Panel title="Lập lịch">
          <Form op="addShift" title="Xếp ca">
            <Pick label="Nhân viên" name="staff" options={s.staff.map((t) => [t.ma_nhan_vien, t.ho_ten])} />
            <Input type="date" name="date" label="Ngày" defaultValue="2026-11-20" />
            <Pick
              label="Ca"
              name="shift"
              options={[
                ['CA_SANG', 'Sáng'],
                ['CA_CHIEU', 'Chiều'],
                ['CA_TOI', 'Tối'],
              ]}
            />
            <Input name="location" label="Khu vực" />
          </Form>
          <hr className="my-5 border-slate-700" />
          <Form op="assignCrew" title="Xếp tổ bay">
            <Pick
              label="Thành viên"
              name="staff"
              options={s.staff
                .filter((t) => t.loai_nhan_vien === 'TO_BAY')
                .map((t) => [t.ma_nhan_vien, t.ho_ten])}
            />
            <Pick
              label="Chuyến đi"
              name="flight"
              options={flightList(flights.filter((f) => f.sanBayDi === currentAirportIata))}
            />
            <Input label="Vị trí" name="position" defaultValue="Cơ trưởng" />
          </Form>
          <small>Kiểm tra trùng giờ, chứng chỉ còn hạn và ngưỡng minh họa 8 giờ/ngày.</small>
        </Panel>
      )}
      {manage && (
        <details className="panel">
          <summary className="cursor-pointer text-sky-300 mb-3">Bổ sung chứng chỉ nhân sự</summary>
          <Form op="addCert" title="Lưu chứng chỉ">
            <Pick name="staff" label="Nhân viên" options={s.staff.map((t) => [t.ma_nhan_vien, t.ho_ten])} />
            <Input name="title" label="Chứng chỉ" />
            <Input name="start" type="date" label="Ngày cấp" />
            <Input name="end" type="date" label="Hết hạn" />
          </Form>
        </details>
      )}
      <Panel title="Ca trực">
        <Rows
          labels={['Họ tên', 'Ngày', 'Ca', 'Khu vực', 'Trạng thái', 'Vào / ra', 'Chấm công']}
          data={s.shifts.map((t) => [
            name(t.ma_nhan_vien),
            t.ngay_truc,
            t.khung_gio_ca,
            t.khu_vuc_truc,
            confirm(t),
            dateTime(t.gio_vao) + ' / ' + dateTime(t.gio_ra),
            !t.gio_ra &&
              t.trang_thai_xac_nhan === 'DA_XAC_NHAN' &&
              (user.role === 'QTHT' ||
                s.staff.find((p) => p.ma_nhan_vien === t.ma_nhan_vien)?.ma_nguoi_dung === user.id) && (
                <Do op="clock" value={t.ma_ca_truc} label={t.gio_vao ? 'Ra ca' : 'Vào ca'} />
              ),
          ])}
        />
      </Panel>
      <Panel title="Tổ bay">
        <Rows
          labels={['Họ tên', 'Chuyến', 'Vị trí', 'Giờ', 'Trạng thái']}
          data={s.crew.map((t) => [
            name(t.ma_nhan_vien),
            t.ma_chuyen_bay,
            t.vai_tro_chuyen_bay,
            Number(t.so_gio_nhiem_vu).toFixed(2),
            confirm(t),
          ])}
        />
      </Panel>
      <Panel title="Chứng chỉ">
        <Rows
          labels={['Họ tên', 'Chứng chỉ', 'Hết hạn']}
          data={s.certificates.map((t) => [
            name(t.ma_nhan_vien),
            t.ten_chung_chi,
            <span
              className={Date.parse(t.ngay_het_han) < Date.now() + 30 * 86400000 ? 'text-amber-300' : ''}
            >
              {t.ngay_het_han}
            </span>,
          ])}
        />
      </Panel>
    </div>
  );
}
export function Finance() {
  const { extra: s, user, flights, currentAirportIata, execute } = useApp(),
    edit = user.role !== 'BGD';
  const income = s.payments.reduce(
      (sum, t) => (t.trang_thai_doi_soat !== 'DA_HOAN' ? sum + t.so_tien : sum),
      0,
    ),
    cost = s.costs.reduce((sum, t) => sum + t.so_tien, 0);
  return (
    <div className="workspace">
      <Heading code="F14" title="Tài chính và đối soát">
        <small>
          Thanh toán mô phỏng theo cảng đi. Khoản chờ hoàn vẫn nằm trong tổng thu cho đến khi xử lý.
        </small>
      </Heading>
      <Metrics
        items={[
          ['Tổng thu vé', money(income)],
          ['Chi phí đã ghi', money(cost)],
          ['Chênh lệch', money(income - cost)],
        ]}
      />
      <Panel title="Giao dịch vé">
        <Rows
          labels={['Mã đặt chỗ', 'Ngày', 'Kênh', 'Số tiền', 'Đối soát', 'Phiếu thu mẫu', '']}
          data={s.payments.map((p) => [
            p.ma_pnr,
            dateTime(p.thoi_gian_giao_dich),
            p.kenh_thanh_toan,
            money(p.so_tien),
            p.trang_thai_doi_soat,
            p.invoice ||
              (edit && p.trang_thai_doi_soat === 'DA_KHOP' && p.reservation === 'DA_THANH_TOAN' && (
                <Do op="issueReceipt" value={p.ma_giao_dich} label="Lập phiếu" />
              )),
            edit &&
              (p.reservation === 'CHO_HOAN' ? (
                <Do
                  op="settleRefund"
                  value={p.ma_giao_dich}
                  label="Hoàn tiền mẫu"
                  confirmText="Ghi nhận hoàn tiền mô phỏng?"
                />
              ) : (
                !['DA_KHOP', 'DA_HOAN'].includes(p.trang_thai_doi_soat) && (
                  <button
                    className="minor"
                    onClick={() => {
                      const amount = prompt('Nhập số tiền trên sao kê mẫu (đồng)');
                      if (amount) void execute('reconcile', [{ id: p.ma_giao_dich, amount }]);
                    }}
                  >
                    Đối soát
                  </button>
                )
              )),
          ])}
        />
      </Panel>
      <Panel title="Chi phí khai thác">
        {edit && (
          <Form op="expense" title="Ghi chi">
            <Pick
              label="Chuyến"
              name="flight"
              options={flightList(flights.filter((f) => f.sanBayDi === currentAirportIata))}
            />
            <Input name="category" label="Khoản chi" />
            <Input name="amount" label="Số tiền (đ)" type="number" min="1" />
          </Form>
        )}
        <div className="mt-5">
          <Rows
            labels={['Ngày', 'Chuyến / Phiếu', 'Khoản chi', 'Số tiền']}
            data={s.costs.map((t) => [
              t.ngay_ghi_nhan,
              t.ma_chuyen_bay || t.ma_phieu_bao_duong,
              t.loai_chi_phi,
              money(t.so_tien),
            ])}
          />
        </div>
      </Panel>
    </div>
  );
}
export function Reports() {
  const { flights, currentAirportIata } = useApp(),
    [from, start] = useState('2026-11-20'),
    [to, end] = useState('2026-11-20');
  const fs = flights.filter((f) => (!from || f.ngayBay >= from) && (!to || f.ngayBay <= to));
  const actual = fs.filter((f) => f.gioCatCanhThucTe),
    ontime = actual.filter(
      (f) =>
        Date.parse(f.gioCatCanhThucTe! + 'Z') - Date.parse((f.stdGoc || f.gioKhoiHanhDuKien) + 'Z') <
        900000,
    );
  const labels = [
    'Số hiệu',
    'Sân bay đi',
    'Cảng đến',
    'Giờ gốc',
    'Giờ dự kiến',
    'Cất cánh',
    'Hạ cánh',
    'Trạng thái',
  ];
  const data = fs.map((f) => [
    f.soHieuChuyenBay,
    f.sanBayDi,
    f.sanBayDen,
    f.stdGoc || '',
    f.gioKhoiHanhDuKien,
    f.gioCatCanhThucTe || '',
    f.gioHaCanhThucTe || '',
    f.trangThai,
  ]);
  return (
    <div className="workspace">
      <Heading code="F19 · F20" title={'Báo cáo khai thác · ' + currentAirportIata}>
        <small>
          Ngày khởi hành theo giờ Việt Nam. OTP mẫu tính trên chuyến có ATOT, trễ dưới 15 phút so với lịch
          gốc.
        </small>
      </Heading>
      <Panel>
        <div className="lineform">
          <Input label="Từ ngày" type="date" value={from} onChange={(e) => start(e.target.value)} />
          <Input type="date" min={from} label="Đến ngày" value={to} onChange={(e) => end(e.target.value)} />
          <button
            className="primary"
            onClick={() => exportCSV('SAMS_' + currentAirportIata + '_' + from, [labels, ...data])}
          >
            Xuất CSV
          </button>
          <button className="minor" onClick={() => window.print()}>
            In / PDF
          </button>
        </div>
      </Panel>
      <Metrics
        items={[
          ['Số chuyến', fs.length],
          ['Đã cất cánh', actual.length],
          [
            'Đúng giờ (OTP)',
            actual.length ? ((100 * ontime.length) / actual.length).toFixed(1) + '%' : '—',
          ],
          ['Đã hủy', fs.filter((f) => f.trangThai === 'DA_HUY').length],
        ]}
      />
      <Panel title="Lượt bay theo chặng">
        {[...new Set(fs.map((t) => t.sanBayDi + ' → ' + t.sanBayDen))].map((route) => {
          const n = fs.filter((t) => t.sanBayDi + ' → ' + t.sanBayDen === route).length;
          return (
            <div className="flex gap-4 items-center my-3" key={route}>
              <span className="w-28">{route}</span>
              <div className="h-2.5 bg-slate-800 flex-1 rounded-lg">
                <div
                  className="h-full bg-sky-400 rounded-lg"
                  style={{ width: (n / fs.length) * 100 + '%' }}
                />
              </div>
              {n}
            </div>
          );
        })}
      </Panel>
      <Panel>
        <Rows labels={labels} data={data.map((r) => r.map((x) => x.replace(/T(?=\d\d:)/, ' ') || '—'))} />
      </Panel>
    </div>
  );
}
export function Account() {
  const { user, extra: s, airports, refresh, execute } = useApp();
  const [secret, set] = useState(''),
    [note, show] = useState(''),
    [reset, resetFor] = useState('');
  const update = async (e: React.FormEvent<HTMLFormElement>, op: string) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const r = await request('/auth/' + op, Object.fromEntries(new FormData(form)));
      if (r.data.secret) {
        set(r.data.secret);
        show('Quét mã bằng Authenticator, sau đó nhập mã 6 số để hoàn tất.');
      } else {
        form.reset();
        set('');
        show('Đã cập nhật.');
        await refresh();
      }
    } catch (e) {
      show((e as Error).message);
    }
  };
  return (
    <div className="workspace">
      <Heading code="F21" title={user.name + ' · ' + names[user.role]} />
      {s.notices.length > 0 && (
        <Panel title="Thông báo cá nhân">
          {s.notices.map((r, i) => (
            <div key={i} className="mb-3">
              <b className={r.da_doc ? 'text-slate-400' : 'text-sky-300'}>{r.tieu_de}</b> ·{' '}
              {dateTime(r.thoi_gian_gui)}
              <p>{r.noi_dung}</p>
            </div>
          ))}
          {s.notices.some((r) => !r.da_doc) && <Do value="all" label="Đánh dấu đã đọc" op="readNotice" />}
        </Panel>
      )}
      <Panel title="Bảo mật cá nhân">
        <form className="lineform" onSubmit={(e) => update(e, 'password')}>
          <Input label="Mật khẩu hiện tại" type="password" name="password" />
          <Input
            label="Mật khẩu mới · tối thiểu 10 ký tự"
            type="password"
            name="newPassword"
            minLength={10}
          />
          <button className="primary">Đổi mật khẩu</button>
        </form>
        <hr className="my-5 border-slate-700" />
        {user.mfa ? (
          'Đã bật xác thực hai bước (TOTP).'
        ) : (
          <form className="lineform" onSubmit={(e) => update(e, secret ? 'verify' : 'enroll')}>
            <Input label="Xác nhận mật khẩu" type="password" name="password" />
            {secret && (
              <>
                <QRCodeSVG
                  size={160}
                  marginSize={4}
                  value={
                    'otpauth://totp/SAMS:' +
                    encodeURIComponent(user.name) +
                    '?secret=' +
                    secret +
                    '&issuer=SAMS'
                  }
                />
                <Input name="code" label="Mã xác thực" maxLength={6} />
              </>
            )}
            <button className="minor">{secret ? 'Xác nhận MFA' : 'Thiết lập MFA'}</button>
          </form>
        )}
        <p className="mt-3 text-sky-300">{note}</p>
      </Panel>
      {user.role === 'QTHT' && (
        <>
          <Panel title="Tạo tài khoản">
            <Form op="addUser" title="Tạo tài khoản">
              <Input name="name" label="Tên đăng nhập" />
              <Input name="fullName" label="Họ tên mẫu" />
              <Input name="password" type="password" label="Mật khẩu" minLength={10} />
              <Pick
                name="role"
                label="Vai trò"
                options={Object.entries(names).sort(
                  ([a], [b]) => Number(a === 'QTHT') - Number(b === 'QTHT'),
                )}
              />
              <Pick name="airport" label="Sân bay" options={options(airports.map((t) => t.maIATA))} />
            </Form>
            <small>
              Quản trị viên có quyền tại mọi sân bay. Các vai trò còn lại chỉ dùng sân bay được chọn.
            </small>
          </Panel>
          <Panel title="Tài khoản và phạm vi">
            {reset && (
              <div className="mb-4">
                <Form
                  op="resetUser"
                  title="Lưu mật khẩu"
                  confirmText="Đặt lại mật khẩu, gỡ MFA và kết thúc các phiên của tài khoản này?"
                  after={() => resetFor('')}
                >
                  <input type="hidden" name="id" value={reset} />
                  <Input
                    type="password"
                    autoComplete="new-password"
                    minLength={10}
                    name="password"
                    label={'Mật khẩu mới cho ' + s.users.find((t) => t.id === reset)?.name}
                  />
                  <button className="minor" type="button" onClick={() => resetFor('')}>
                    Bỏ qua
                  </button>
                </Form>
              </div>
            )}
            <Rows
              labels={['Tên đăng nhập', 'Quyền', 'Sân bay', 'MFA', 'Trạng thái', 'Thao tác']}
              data={s.users.map((t) => [
                t.name,
                names[t.role.slice(3)],
                t.airport,
                t.mfa ? 'Bật' : 'Tắt',
                t.status,
                t.id !== 'ND_ADMIN' && t.id !== user.id && (
                  <div className="flex gap-2">
                    <Do
                      op="toggleUser"
                      value={{ id: t.id }}
                      label={t.status === 'KHOA' ? 'Mở khóa' : 'Khóa'}
                      confirmText={'Thay đổi trạng thái ' + t.name + '?'}
                    />
                    <button className="minor" onClick={() => resetFor(t.id)}>
                      Đặt lại
                    </button>
                  </div>
                ),
              ])}
            />
          </Panel>
        </>
      )}
    </div>
  );
}
