import React, { useState, useEffect } from 'react';
import { Worker, AttendanceRecord } from './types';
import LoginScreen from './components/LoginScreen';
import WorkerDashboard from './components/WorkerDashboard';

export default function App() {
  const [currentUser, setCurrentUser] = useState<Worker | null>(null);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoadingWorkers, setIsLoadingWorkers] = useState<boolean>(true);
  const [workersSource, setWorkersSource] = useState<'live' | 'fallback' | null>(null);
  const [workersMessage, setWorkersMessage] = useState<string>('');

  // Auto-load current user session on mount from localStorage if available
  useEffect(() => {
    fetchWorkerList();
    const storedUser = localStorage.getItem('dpupr_current_worker');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('dpupr_current_worker');
      }
    }
  }, []);

  // Fetch workers list from backend
  const fetchWorkerList = async () => {
    setIsLoadingWorkers(true);
    try {
      const response = await fetch('/api/workers');
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          setWorkers(result.data);
          setWorkersSource(result.source || 'live');
          setWorkersMessage(result.message || '');
          setIsLoadingWorkers(false);
          return;
        }
      }
      throw new Error("Gagal parsing data");
    } catch (err: any) {
      console.error("Gagal mengambil data petugas dari backend API. Menggunakan cadangan lokal.", err);
      // Hardcoded failsafe worker list for client safety in rare container build cases
      const clientFallbackList: Worker[] = [
        { nama: "Marselinus Sumba, S.T.", jabatan: "Kepala Dinas DPUPR Nagekeo", sektor: "Pimpinan / Sekretariat" },
        { nama: "Yulius Mosa, S.T.", jabatan: "Kepala Bidang Bina Marga", sektor: "Bina Marga" },
        { nama: "Kornelis Keli, S.Pd.", jabatan: "Kepala Bidang Cipta Karya", sektor: "Cipta Karya" },
        { nama: "Maria Imakulata Tea", jabatan: "Kepala Bidang SDA (Sumber Daya Air)", sektor: "Sumber Daya Air" },
        { nama: "Albertus Rago", jabatan: "Pengawas Lapangan Pengairan", sektor: "Sumber Daya Air" }
      ];
      setWorkers(clientFallbackList);
      setWorkersSource('fallback');
      setWorkersMessage('Koneksi backend gagal. Menggunakan daftar internal darurat.');
    } finally {
      setIsLoadingWorkers(false);
    }
  };

  const handleLogin = (worker: Worker) => {
    setCurrentUser(worker);
    localStorage.setItem('dpupr_current_worker', JSON.stringify(worker));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('dpupr_current_worker');
  };

  // FETCH ALL ATTENDANCE LOGS
  const handleFetchLogs = async (): Promise<AttendanceRecord[]> => {
    try {
      const res = await fetch('/api/attendance');
      if (res.ok) {
        const body = await res.json();
        if (body.success && body.data) {
          return body.data;
        }
      }
    } catch (e) {
      console.error("Gagal memuat log presensi dari backend api", e);
    }
    return [];
  };

  // SUBMIT STANDARD ABSEN CHECKIN (HADIR)
  const handleSubmitCheckin = async (payload: { nama: string; latitude: number; longitude: number }) => {
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const body = await res.json();
        return { success: body.success, message: body.message || "Tercatat." };
      }
    } catch (e: any) {
      console.error("Koneksi gagal saat absen", e);
    }
    return { success: false, message: "Koneksi terputus. Pastikan server aktif." };
  };

  // SUBMIT CUSTOM PERMIT (IJIN ATAU SAKIT)
  const handleSubmitPermit = async (payload: { nama: string; latitude: number; longitude: number; status: 'Ijin' | 'Sakit'; keterangan: string }) => {
    try {
      const res = await fetch('/api/permit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const body = await res.json();
        return { success: body.success, message: body.message || "Permohonan terkirim." };
      }
    } catch (e: any) {
      console.error("Gagal mengirim persetujuan", e);
    }
    return { success: false, message: "Koneksi internet tidak stabil." };
  };

  // CLEAR ALL ABSEN LOGS
  const handleClearLogs = async () => {
    try {
      await fetch('/api/reset', { method: 'POST' });
    } catch (e) {
      console.error("Gagal membersihkan database lokal", e);
    }
  };

  // ROUTE DIRECTORS VIEWS
  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        workers={workers}
        isLoadingWorkers={isLoadingWorkers}
        onRefreshWorkers={fetchWorkerList}
        workersSource={workersSource}
        workersMessage={workersMessage}
      />
    );
  }

  return (
    <WorkerDashboard
      worker={currentUser}
      onLogout={handleLogout}
      onFetchLogs={handleFetchLogs}
      onSubmitCheckin={handleSubmitCheckin}
      onSubmitPermit={handleSubmitPermit}
      onClearLogs={handleClearLogs}
    />
  );
}
