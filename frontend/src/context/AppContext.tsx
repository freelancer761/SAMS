/*
 * SAMS · Nhóm 8 · Gửi thao tác điều hành và nhận cập nhật từ máy chủ
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Lập trình backend F03 — Hoàng Phúc Vũ Trụ
 * Thiết kế API F03 — Nguyễn Anh Trường
 */
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Airport,
  Terminal,
  Runway,
  Gate,
  Stand,
  Route,
  Aircraft,
  Seat,
  Flight,
  BoardingPass,
  Baggage,
  TurnaroundTask,
  IoTWeather,
  EngineTelemetry,
  AIPrediction,
  AuditLog,
  UserRole,
  RunwayStatus,
  AircraftTechStatus,
  BaggageStatus,
} from '../types';

type ActionResult = { success: boolean; message: string };
interface Snapshot {
  airports: Airport[];
  terminals: Terminal[];
  runways: Runway[];
  gates: Gate[];
  stands: Stand[];
  routes: Route[];
  aircraft: Aircraft[];
  seats: Record<string, Seat[]>;
  flights: Flight[];
  boardingPasses: BoardingPass[];
  baggages: Baggage[];
  turnaroundTasks: TurnaroundTask[];
  weather: Record<string, IoTWeather>;
  engineTelemetry: Record<string, EngineTelemetry>;
  aiPredictions: Record<string, AIPrediction>;
  auditLogs: AuditLog[];
}
type User = { id: string; name: string; role: string; airport: string; mfa: boolean };
type Row = Record<string, any>;
interface Extra {
  notices: Row[];
  booked: Row[];
  tickets: Row[];
  orders: Row[];
  parts: Row[];
  staff: Row[];
  certificates: Row[];
  shifts: Row[];
  crew: Row[];
  incidents: Row[];
  payments: Row[];
  costs: Row[];
  users: Row[];
}
interface Store {
  revision: number;
  state: Snapshot & Extra;
  user: User;
  storage: string;
  airport: string;
}
interface AppContextType {
  currentAirportIata: string;
  setCurrentAirportIata: (iata: string) => void;
  currentRole: UserRole;
  execute: (action: string, args: unknown[]) => Promise<ActionResult>;
  user: User;
  storage: string;
  revision: number;
  logout: () => void;
  refresh: () => Promise<void>;
  extra: Extra;

  airports: Airport[];
  terminals: Terminal[];
  runways: Runway[];
  gates: Gate[];
  stands: Stand[];
  routes: Route[];
  aircraft: Aircraft[];
  seats: Record<string, Seat[]>;
  flights: Flight[];
  boardingPasses: BoardingPass[];
  baggages: Baggage[];
  turnaroundTasks: TurnaroundTask[];
  weather: Record<string, IoTWeather>;
  engineTelemetry: Record<string, EngineTelemetry>;
  aiPredictions: Record<string, AIPrediction>;
  auditLogs: AuditLog[];
  notification: string | null;
  connected: boolean;
  busy: boolean;
  clearNotification: () => void;

  // Business Action Methods
  updateRunwayStatus: (runwayId: string, status: RunwayStatus, reason: string) => Promise<ActionResult>;
  updateAircraftStatus: (
    aircraftId: string,
    status: AircraftTechStatus,
    reason?: string,
  ) => Promise<ActionResult>;
  toggleSeatLock: (aircraftId: string, seatId: string) => Promise<ActionResult>;
  createFlight: (flight: Omit<Flight, 'maChuyenBay' | 'version'>) => Promise<ActionResult>;
  assignFlightResources: (flightId: string, aircraftId: string, gateId: string) => Promise<ActionResult>;
  updateActualTimes: (flightId: string, atot?: string, aldt?: string) => Promise<ActionResult>;
  adjustFlight: (
    flightId: string,
    options: { newTime?: string; newGate?: string; isCancel?: boolean; reason: string },
  ) => Promise<ActionResult>;
  scanBoardingPass: (passId: string) => Promise<ActionResult>;
  advanceBaggageStage: (baggageId: string) => Promise<ActionResult>;
  toggleTurnaroundTask: (taskId: string) => Promise<ActionResult>;
  toggleIoTFallback: (airportId: string) => Promise<ActionResult>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
import { Login } from '../components/Login';
export class HttpError extends Error {
  constructor(
    public status: number,
    msg: string,
  ) {
    super(msg);
  }
}
export async function request(path: string, body?: unknown) {
  const res = await fetch('/api/v1' + path, {
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
    ...(body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {}),
  });
  const result = await res.json();
  if (!res.ok) throw new HttpError(res.status, result.message || 'Lỗi API');
  return result;
}
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, render] = useState<Store | null>(null),
    [busy, setBusy] = useState(false),
    [connected, online] = useState(false);
  const [notification, notify] = useState<string | null>(null),
    [setup, init] = useState<boolean | null>(null),
    [error, alert] = useState('');
  const current = useRef<Store | null>(null),
    locked = useRef(false),
    generation = useRef(0);
  const accept = (s: Store) => {
    if (!current.current || s.revision >= current.current.revision) {
      current.current = s;
      render(s);
      online(true);
      alert('');
      init(null);
    }
  };
  const clear = () => {
    generation.current++;
    current.current = null;
    render(null);
    init(false);
    notify(null);
  };
  const refresh = async (airport?: string) => {
    const g = ++generation.current;
    try {
      if (!current.current) {
        const session = await request('/session');
        if (g !== generation.current) return;
        if (!session.data.loggedIn) {
          init(session.data.setup);
          return;
        }
      }
      const r = await request('/state' + (airport ? '?airport=' + encodeURIComponent(airport) : ''));
      if (g === generation.current) accept(r.data);
    } catch (e) {
      if (g !== generation.current) return;
      if (e instanceof HttpError && e.status === 401) {
        clear();
        const h = await fetch('/health')
          .then((r) => r.json())
          .catch(() => null);
        if (h && !current.current) init(h.data.setup);
      } else {
        online(false);
        alert('Không kết nối được SAMS. Hãy kiểm tra máy chủ.');
      }
    }
  };
  useEffect(() => {
    void refresh();
  }, []);
  useEffect(() => {
    if (!store) return;
    const stream = new EventSource('/api/v1/events');
    const sync = () => {
      if (!locked.current && current.current) void refresh(current.current.airport);
    };
    stream.onmessage = sync;
    stream.onopen = sync;
    stream.onerror = () => online(false);
    stream.addEventListener('expired', clear);
    const timer = setInterval(() => {
      if (stream.readyState !== EventSource.OPEN) sync();
    }, 5000);
    return () => {
      stream.close();
      clearInterval(timer);
    };
  }, [store?.user.id]);
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => notify(null), 6500);
      return () => clearTimeout(t);
    }
  }, [notification]);
  const execute = async (action: string, args: unknown[]): Promise<ActionResult> => {
    if (locked.current || !store) return { success: false, message: 'Đang lưu dữ liệu' };
    locked.current = true;
    generation.current++;
    setBusy(true);
    try {
      const r = await request('/actions', {
        action,
        args,
        airport: store.airport,
        revision: store.revision,
      });
      if (current.current) {
        accept(r.data);
        notify(r.message);
      }
      return { success: true, message: r.message };
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Lỗi kết nối';
      notify(message);
      await refresh(store.airport);
      return { success: false, message };
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  if (!store)
    return setup === null ? (
      <div className="p-16 text-center">
        {error || 'Đang tải SAMS…'} {error && <button onClick={() => void refresh()}>Thử lại</button>}
      </div>
    ) : (
      <Login setup={setup} ready={() => refresh()} />
    );
  return (
    <AppContext.Provider
      value={{
        ...store.state,
        currentAirportIata: store.airport,
        setCurrentAirportIata: (a) => {
          if (!locked.current) void refresh(a);
        },
        currentRole: ('ROLE_' + store.user.role) as UserRole,
        user: store.user,
        storage: store.storage,
        revision: store.revision,
        execute,
        refresh: () => refresh(store.airport),
        extra: store.state,
        logout: async () => {
          try {
            await request('/auth/logout', {});
            clear();
          } catch {
            notify('Không đăng xuất được. Kiểm tra kết nối.');
          }
        },
        connected,
        busy,
        notification,
        clearNotification: () => notify(null),
        updateRunwayStatus: (...args) => execute('updateRunwayStatus', args),
        updateAircraftStatus: (...args) => execute('updateAircraftStatus', args),
        toggleSeatLock: (...args) => execute('toggleSeatLock', args),
        createFlight: (...args) => execute('createFlight', args),
        assignFlightResources: (...args) => execute('assignFlightResources', args),
        updateActualTimes: (...args) => execute('updateActualTimes', args),
        adjustFlight: (...args) => execute('adjustFlight', args),
        scanBoardingPass: (...args) => execute('scanBoardingPass', args),
        advanceBaggageStage: (...args) => execute('advanceBaggageStage', args),
        toggleTurnaroundTask: (...args) => execute('toggleTurnaroundTask', args),
        toggleIoTFallback: (...args) => execute('toggleIoTFallback', args),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
export const useApp = () => {
  const c = useContext(AppContext);
  if (!c) throw new Error('Thiếu AppProvider');
  return c;
};
