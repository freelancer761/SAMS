/*
 * SAMS · Nhóm 8 · Hiển thị số đo và dự báo mẫu
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import { Form, Input } from './Tools';
import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Cpu,
  Radio,
  Wind,
  Gauge,
  Thermometer,
  Zap,
  TrendingUp,
  BrainCircuit,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

export const IoTAIHub: React.FC = () => {
  const { user, currentAirportIata, weather, engineTelemetry, aiPredictions } = useApp();

  const currentWeather = weather[currentAirportIata];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Cpu className="w-6 h-6 text-sky-400" />
            <span>Trung tâm Dữ liệu IoT & Dự báo Thông minh bằng AI</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Dữ liệu IoT và dự báo AI minh họa • Chưa kết nối cảm biến hoặc mô hình thật
          </p>
        </div>
      </div>

      {currentWeather && ['QTHT', 'NVKT'].includes(user.role) && (
        <div className="workspace panel">
          <Form op="sampleWeather" title="Gửi số đo mẫu">
            <Input label="Nhiệt độ (°C)" name="temp" type="number" step="0.1" />
            <Input label="Gió (kt)" name="wind" type="number" min={0} step="0.1" />
            <Input label="Tầm nhìn (m)" name="rvr" type="number" min={0} />
          </Form>
        </div>
      )}
      {!currentWeather && <p>Chưa cấu hình trạm mẫu cho sân bay này.</p>}
      {/* Top Grid: IoT Runway Weather & Aircraft Engine Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel 1: Runway Weather Telemetry */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
              <span>Trạm Khí tượng Cảm biến Đường băng ({currentAirportIata})</span>
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
              Dữ liệu mẫu
            </span>
          </div>

          {currentWeather && (
            <div className="space-y-3">
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700/80 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 flex items-center space-x-1.5">
                    <Wind className="w-4 h-4 text-sky-400" />
                    <span>Tốc độ & Hướng gió tức thời</span>
                  </span>
                  <p className="text-2xl font-bold font-mono text-white mt-1">
                    {currentWeather.tocDoGioKt} kt{' '}
                    <span className="text-sm text-sky-400 font-normal">({currentWeather.huongGio})</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Nhiệt độ mặt đường</span>
                  <p className="text-2xl font-bold font-mono text-white mt-1">
                    {currentWeather.nhietDoC}°C
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700/80">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>Tầm nhìn đường băng RVR (Runway Visual Range):</span>
                  <span className="text-emerald-400 font-bold font-mono">
                    {currentWeather.tamNhinRvrM} m
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2.5 rounded-full"
                    style={{ width: `${Math.min(100, (currentWeather.tamNhinRvrM / 2000) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">
                  Bản ghi minh họa · {currentWeather.capNhatLuc} · {currentWeather.mucCanhBao}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Panel 2: In-Flight / Apron Engine Telemetry */}
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Gauge className="w-5 h-5 text-amber-400" />
              <span>Cảm biến Telemetry Động cơ Tàu bay</span>
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-800">
              MQTT mô phỏng
            </span>
          </div>

          <div className="space-y-3">
            {Object.entries(engineTelemetry).map(([tailNo, data]) => (
              <div key={tailNo} className="bg-slate-900/90 p-4 rounded-xl border border-slate-700/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-sm text-sky-400">{tailNo}</span>
                  <span className="text-xs text-slate-400 font-mono">{data.capNhatLuc}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-mono">
                  <div className="bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Nhiệt độ EGT</span>
                    <strong className="text-sm text-amber-400">{data.egtNhietDoKhiXa}°C</strong>
                  </div>
                  <div className="bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Tốc độ N1</span>
                    <strong className="text-sm text-sky-400">{data.tocDoQuayN1}%</strong>
                  </div>
                  <div className="bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Áp suất dầu</span>
                    <strong className="text-sm text-emerald-400">{data.apSuatDauPsi} psi</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Delay Predictions Panel (F18) */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
              <span>Dự báo Trễ chuyến & Gợi ý Điều phối bằng Học máy AI</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Phân tích đa biến: Thời tiết sân bay đi/đến, lịch sử xoay vòng máy bay, trễ dây chuyền từ
              chặng trước (XGBoost Classifier & Regressor)
            </p>
          </div>
          <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-400 border border-indigo-800 text-xs font-mono font-bold">
            Accuracy: 88.4%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(aiPredictions).map(([flightCode, pred]) => (
            <div key={flightCode} className="bg-slate-900 border border-slate-700/80 rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-base font-extrabold text-sky-400">
                    {flightCode.replace('CB_', '')}
                  </span>
                  <span className="ml-2 text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    Mốc dự báo: {pred.mocDuBao}
                  </span>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-400">Xác suất trễ:</div>
                  <span
                    className={`font-mono text-lg font-bold ${
                      pred.xacSuatTre > 50 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {pred.xacSuatTre}%
                  </span>
                </div>
              </div>

              {pred.soPhutTreDuKien > 0 && (
                <div className="mt-2 text-xs font-mono text-amber-300">
                  Dự kiến trễ: <strong>+{pred.soPhutTreDuKien} phút</strong>
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-300 flex items-center space-x-1.5 mb-2">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gợi ý Điều phối Tối ưu (AI Prescriptive Actions):</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-400">
                  {pred.goiYDieuPhoi.map((rec, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-sky-400 font-bold">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
