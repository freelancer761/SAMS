/*
 * SAMS · Nhóm 8 · Điều hướng các phân hệ và bảng FIDS
 * Lập trình frontend F03 — Nguyễn Duy Hoàng
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/AppContext';
import { Tickets, Reader } from './components/Tickets';
import { Facilities, Issues, Maintenance, Staff, Finance, Reports, Account } from './components/Modules';
import { Navbar, tabs } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AirportManager } from './components/AirportManager';
import { FleetManager } from './components/FleetManager';
import { FlightOperations } from './components/FlightOperations';
import { FidsBoard, PublicBoard } from './components/FidsBoard';
import { TurnaroundBaggage } from './components/TurnaroundBaggage';
import { IoTAIHub } from './components/IoTAIHub';
import { AuditLogs } from './components/AuditLogs';

export const MainContent: React.FC = () => {
  const { user, currentAirportIata } = useApp();
  const available = tabs(user.role);
  const [activeTab, select] = useState(() => {
    const tab = new URLSearchParams(location.search).get('tab');
    return tab && available.some(([id]) => id === tab)
      ? tab
      : user.role === 'KH'
        ? 'tickets'
        : user.role === 'NVTB'
          ? 'staff'
          : user.role === 'NVKTTC'
            ? 'finance'
            : available[0][0];
  });
  const setActiveTab = (id: string) => {
    if (available.some(([t]) => t === id)) {
      select(id);
      window.scrollTo(0, 0);
      history.replaceState(null, '', '?tab=' + id);
    }
  };
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main key={currentAirportIata} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && <Dashboard onNavigate={setActiveTab} />}
        {activeTab === 'airports' && (
          <>
            <Facilities />
            <AirportManager />
          </>
        )}
        {activeTab === 'fleet' && (
          <>
            <Facilities fleet />
            <FleetManager />
          </>
        )}
        {activeTab === 'flights' && <FlightOperations />}
        {activeTab === 'fids' && <FidsBoard />}
        {activeTab === 'turnaround' && (
          <>
            <Reader />
            <TurnaroundBaggage />
          </>
        )}
        {activeTab === 'iot-ai' && <IoTAIHub />}
        {activeTab === 'audit' && <AuditLogs />}
        {activeTab === 'tickets' && <Tickets />}
        {activeTab === 'mro' && <Maintenance />}
        {activeTab === 'issues' && <Issues />}
        {activeTab === 'staff' && <Staff />}
        {activeTab === 'finance' && <Finance />}
        {activeTab === 'reports' && <Reports />}
        {activeTab === 'account' && <Account />}
      </main>

      <footer className="bg-slate-900/90 border-t border-slate-800 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SAMS • Nhóm 8 • PTIT</span>
          <span className="text-[11px] text-slate-400">
            Giờ Việt Nam (UTC+7)
          </span>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  const kiosk = new URLSearchParams(location.search).get('fids')?.toUpperCase();
  if (kiosk && /^[A-Z]{3}$/.test(kiosk)) return <PublicBoard airport={kiosk} />;
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
};

export default App;
