import React, { useState, useEffect } from 'react';
import { 
  User, MapPin, Fingerprint, Calendar, FileText, Activity, AlertCircle, 
  CheckCircle, ArrowLeft, Clock, Search, Trash2, Sliders, Info, ShieldAlert,
  Paperclip, Image, Download, Sparkles, RefreshCw
} from 'lucide-react';
import { Worker, AttendanceRecord, AttendanceStatus } from '../types';
import { DPUPR_OFFICE, PRESET_TEST_LOCATIONS, calculateDistance, formatDateTime } from '../utils';
import { motion, AnimatePresence } from 'motion/react';

interface WorkerDashboardProps {
  worker: Worker;
  onLogout: () => void;
  onFetchLogs: () => Promise<AttendanceRecord[]>;
  onSubmitCheckin: (payload: { nama: string; latitude: number; longitude: number }) => Promise<{ success: boolean; message: string }>;
  onSubmitPermit: (payload: { nama: string; latitude: number; longitude: number; status: 'Ijin' | 'Sakit'; keterangan: string }) => Promise<{ success: boolean; message: string }>;
  onClearLogs: () => Promise<void>;
}

export default function WorkerDashboard({
  worker,
  onLogout,
  onFetchLogs,
  onSubmitCheckin,
  onSubmitPermit,
  onClearLogs
}: WorkerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'hadir' | 'ijin' | 'sakit'>('hadir');
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [msgState, setMsgState] = useState<{ type: 'info' | 'success' | 'error'; text: string }>({
    type: 'info',
    text: 'Sistem siap memindai lokasi presisi GPS...'
  });

  // GPS States
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [latitude, setLatitude] = useState<number>(DPUPR_OFFICE.latitude);
  const [longitude, setLongitude] = useState<number>(DPUPR_OFFICE.longitude);
  const [gpsError, setGpsError] = useState<string>('');
  const [usingMockGps, setUsingMockGps] = useState<boolean>(false);

  // Forms States
  const [permitCategory, setPermitCategory] = useState<string>('Keperluan Keluarga');
  const [permitStartDate, setPermitStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [permitEndDate, setPermitEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [permitReason, setPermitReason] = useState<string>('');

  const [sickCategory, setSickCategory] = useState<string>('Kelelahan / Keletihan');
  const [sickStartDate, setSickStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [sickDays, setSickDays] = useState<number>(2);
  const [sickSymptoms, setSickSymptoms] = useState<string>('');
  const [doctorNoteFile, setDoctorNoteFile] = useState<string>('');
  const [isNoteAttached, setIsNoteAttached] = useState<boolean>(false);

  // Filter lists list state
  const [logFilter, setLogFilter] = useState<'All' | 'Hadir' | 'Ijin' | 'Sakit'>('All');
  const [logSearch, setLogSearch] = useState<string>('');

  // Scanning animation stage
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Load logs on mount
  useEffect(() => {
    loadAttendanceLogs();
    detectLocation();
  }, []);

  const loadAttendanceLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const data = await onFetchLogs();
      // Filter for this selected worker only to show their personal history!
      const workerData = data.filter(record => record.nama === worker.nama);
      setLogs(workerData);
    } catch {
      console.error("Gagal memuat log presensi");
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const detectLocation = () => {
    setGpsLoading(true);
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError("Geolocation tidak diijinkan oleh browser.");
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setUsingMockGps(false);
        setGpsLoading(false);
      },
      (err) => {
        let msg = "Akses GPS ditolak / tidak aktif.";
        if (err.code === 1) msg = "Izin lokasi diblokir. Silakan aktifkan izin lokasi browser.";
        else if (err.code === 2) msg = "Lokasi GPS tidak akurat atau tidak ditemukan.";
        else if (err.code === 3) msg = "Timeout mendeteksi GPS.";
        
        setGpsError(`${msg} Menggunakan simulasi koordinat default Kantor DPUPR.`);
        setLatitude(DPUPR_OFFICE.latitude);
        setLongitude(DPUPR_OFFICE.longitude);
        setUsingMockGps(true);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleApplyPresetLocation = (name: string, lat: number, lon: number) => {
    setLatitude(lat);
    setLongitude(lon);
    setUsingMockGps(true);
    setGpsError('');
    setMsgState({
      type: 'info',
      text: `Lokasi diubah ke: ${name}. Sistem siap mendaftarkan absen.`
    });
  };

  // Distance calculation from DPUPR office
  const distance = calculateDistance(latitude, longitude, DPUPR_OFFICE.latitude, DPUPR_OFFICE.longitude);
  const isInsideZone = distance <= 150; // Safety radius of 150m for DPUPR

  // Submit checkin logic
  const handleCheckin = async () => {
    if (submitting) return;
    setSubmitting(true);
    setIsScanning(true);
    setMsgState({ type: 'info', text: 'MELAKUKAN SCANNING BIOMETRIK...' });

    // Simulate scanning delay for elite tech feel
    setTimeout(async () => {
      try {
        const result = await onSubmitCheckin({
          nama: worker.nama,
          latitude,
          longitude
        });

        if (result.success) {
          setMsgState({
            type: 'success',
            text: `ABSEN BERHASIL! ${result.message}`
          });
          loadAttendanceLogs();
        } else {
          setMsgState({
            type: 'error',
            text: `GAGAL PRESENSI: ${result.message}`
          });
        }
      } catch (e: any) {
        setMsgState({
          type: 'error',
          text: `Error Terhubung ke Server: ${e.message}`
        });
      } finally {
        setSubmitting(false);
        setIsScanning(false);
      }
    }, 2000);
  };

  // Submit Leave / Ijin logic
  const handlePermitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permitReason.trim()) {
      alert("Mohon masukkan keterangan alasan izin.");
      return;
    }
    setSubmitting(true);
    setMsgState({ type: 'info', text: 'Mengirimkan pengajuan ijin...' });

    try {
      const keterangan = `Ijin: ${permitCategory} (Mulai: ${permitStartDate} s/d ${permitEndDate}). Alasan: ${permitReason}`;
      const result = await onSubmitPermit({
        nama: worker.nama,
        latitude,
        longitude,
        status: 'Ijin',
        keterangan
      });

      if (result.success) {
        setMsgState({
          type: 'success',
          text: `IJIN BERHASIL DIAJUKAN! ${result.message}`
        });
        setPermitReason('');
        loadAttendanceLogs();
      } else {
        setMsgState({
          type: 'error',
          text: `Gagal mengajukan ijin: ${result.message}`
        });
      }
    } catch (e: any) {
      setMsgState({
        type: 'error',
        text: `Error: Gagal memproses data ijin. (${e.message})`
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Sick / Sakit logic
  const handleSickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sickSymptoms.trim()) {
      alert("Mohon cantumkan keluhan medis / diagnosa singkat.");
      return;
    }
    setSubmitting(true);
    setMsgState({ type: 'info', text: 'Memverifikasi berkas sakit...' });

    try {
      const docStatus = isNoteAttached ? "Disertai Surat Dokter" : "Tanpa Surat Dokter";
      const keterangan = `Sakit: ${sickCategory} (${sickDays} Hari, sejak ${sickStartDate}). Keluhan: ${sickSymptoms}. Lampiran: ${docStatus}`;
      const result = await onSubmitPermit({
        nama: worker.nama,
        latitude,
        longitude,
        status: 'Sakit',
        keterangan
      });

      if (result.success) {
        setMsgState({
          type: 'success',
          text: `PRESENSI SAKIT BERHASIL DIKIRIM! ${result.message}`
        });
        setSickSymptoms('');
        setIsNoteAttached(false);
        setDoctorNoteFile('');
        loadAttendanceLogs();
      } else {
        setMsgState({
          type: 'error',
          text: `Gagal mengirim data sakit: ${result.message}`
        });
      }
    } catch (e: any) {
      setMsgState({
        type: 'error',
        text: `Gagal: ${e.message}`
      });
    } finally {
      setSubmitting(false);
    }
  };

  const clearAllDataLogs = async () => {
    if (window.confirm("Apakah Anda yakin ingin menghapus semua riwayat presensi lokal Anda?")) {
      await onClearLogs();
      setLogs([]);
      setMsgState({
        type: 'info',
        text: 'Semua log presensi lokal berhasil dibersihkan.'
      });
    }
  };

  // Filtered list
  const filteredLogs = logs.filter(log => {
    const matchesFilter = logFilter === 'All' || log.status === logFilter;
    const matchesSearch = log.keterangan?.toLowerCase().includes(logSearch.toLowerCase()) ||
                          log.status.toLowerCase().includes(logSearch.toLowerCase()) ||
                          log.timestamp.toLowerCase().includes(logSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // SVG Radar Calculation: center isDPUPR. Let's make user blip position relative to center
  // Maximum radius representation = 500 meters
  // Zoom to display beautifully
  const dx = (longitude - DPUPR_OFFICE.longitude) * 20000; // scaling factor
  const dy = (latitude - DPUPR_OFFICE.latitude) * 20000;
  
  // Constrain coordinates on our 160x160 canvas
  const centerX = 80;
  const centerY = 80;
  
  // Calculate relative pixel position
  const rawTargetX = centerX + dx;
  const rawTargetY = centerY - dy; // latitude goes negative in cartesian Y
  
  // Force positioning in radar boundaries so the blip is never invisible
  const hyp = Math.sqrt(Math.pow(rawTargetX - centerX, 2) + Math.pow(rawTargetY - centerY, 2));
  const maxRadarRad = 60;
  let blipX = rawTargetX;
  let blipY = rawTargetY;
  
  if (hyp > maxRadarRad) {
    const angle = Math.atan2(rawTargetY - centerY, rawTargetX - centerX);
    blipX = centerX + Math.cos(angle) * maxRadarRad;
    blipY = centerY + Math.sin(angle) * maxRadarRad;
  }

  // Count metrics
  const countHadir = logs.filter(l => l.status === 'Hadir').length;
  const countIjin = logs.filter(l => l.status === 'Ijin').length;
  const countSakit = logs.filter(l => l.status === 'Sakit').length;

  return (
    <div id="dashboard_page" className="min-h-screen bg-[#050d0a] text-slate-100 flex flex-col font-sans relative pb-12 overflow-x-hidden">
      
      {/* Background aesthetics and Ambient Glows */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(19,236,128,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(19,236,128,0.015)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#13ec80] opacity-[0.04] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-[#0A1A13] opacity-[0.25] rounded-full blur-[150px] pointer-events-none" />
      
      {/* Header Bar - Styled according to Immersive UI spec */}
      <header className="sticky top-0 z-40 bg-[#0A1A13]/75 backdrop-blur-md border-b border-[#13ec80]/20 px-4 sm:px-10 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={onLogout}
            className="p-1.5 hover:bg-[#13ec80]/10 border border-transparent hover:border-[#13ec80]/25 rounded-lg transition active:scale-95 group text-slate-300"
            title="Keluar / Logout"
            id="back_to_login_btn"
          >
            <ArrowLeft className="w-5 h-5 group-hover:text-[#13ec80]" />
          </button>
          <div>
            <h2 className="text-sm font-display font-bold tracking-tight text-white flex items-center gap-1.5 uppercase">
              <Sparkles className="w-4 h-4 text-[#13ec80] animate-pulse" />
              ZONA ABSENSI DPUPR
            </h2>
            <p className="text-[10px] font-mono text-slate-400">NAGEKEO • PORTAL PETUGAS</p>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="text-xs font-mono font-bold bg-[#13ec80]/10 border border-[#13ec80]/30 hover:bg-[#13ec80] hover:text-black hover:border-[#13ec80] text-[#13ec80] px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer uppercase"
        >
          LOGOUT
        </button>
      </header>

      {/* Main Grid Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 space-y-4 md:grid md:grid-cols-12 md:gap-4 md:space-y-0">
               {/* LEFT COMPONENT COLUMN (Identity, GPS, Menu Selection) */}
        <div className="md:col-span-5 space-y-4">
          
          {/* 1. Profile Status Card - Immersive UI Style */}
          <motion.div 
            id="profile_card"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#0A1A13]/90 rounded-2xl border border-[#13ec80]/30 p-5 shadow-xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-950/15 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#13ec80]/10 border border-[#13ec80]/35 flex items-center justify-center text-[#13ec80] shadow-md relative group shrink-0">
                <User className="w-6 h-6 group-hover:scale-105 transition" />
              </div>

              <div className="text-left shrink min-w-0">
                <span className="text-[9px] font-mono bg-[#13ec80]/10 px-2 py-0.5 rounded border border-[#13ec80]/25 text-[#13ec80] uppercase tracking-wider">
                  {worker.sektor}
                </span>
                <h3 className="text-base font-display font-extrabold text-white truncate mt-1">
                  {worker.nama}
                </h3>
                <p className="text-xs text-slate-400 truncate">
                  {worker.jabatan}
                </p>
              </div>
            </div>

            {/* Micro attendance status count summary */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/5 text-center">
              <div className="bg-black/40 rounded-xl p-2 border border-white/5">
                <span className="block text-xs font-mono font-bold text-[#13ec80]">{countHadir}</span>
                <span className="text-[9px] uppercase text-slate-400">Hadir</span>
              </div>
              <div className="bg-black/40 rounded-xl p-2 border border-white/5">
                <span className="block text-xs font-mono font-bold text-sky-400">{countIjin}</span>
                <span className="text-[9px] uppercase text-slate-400">Ijin</span>
              </div>
              <div className="bg-black/40 rounded-xl p-2 border border-white/5">
                <span className="block text-xs font-mono font-bold text-amber-500">{countSakit}</span>
                <span className="text-[9px] uppercase text-slate-400">Sakit</span>
              </div>
            </div>
          </motion.div>

          {/* 2. Geolocation Radar & GPS Accuracy Panel */}
          <div className="bg-[#0A1A13]/90 rounded-2xl border border-[#13ec80]/30 p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#13ec80] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                RADAR KOORDINAT LOKASI METER
              </h4>
              <button 
                onClick={detectLocation} 
                disabled={gpsLoading}
                className="text-[10px] font-mono text-[#13ec80] hover:underline flex items-center gap-1 shrink-0 disabled:opacity-40"
              >
                <RefreshCw className={`w-3 h-3 ${gpsLoading ? 'animate-spin' : ''}`} />
                PULIHKAN GPS
              </button>
            </div>

            {/* Interactive geographic visual layout */}
            <div className="grid grid-cols-12 gap-3 items-center">
              
              {/* Left Side: Radar Plot Screen mockup */}
              <div className="col-span-5 flex justify-center">
                <div className="relative w-28 h-28 bg-[#040e0a] rounded-full border border-emerald-950 overflow-hidden flex items-center justify-center shadow-inner">
                  {/* Radar Circles concentric */}
                  <div className="absolute inset-2 border border-emerald-900/30 rounded-full" />
                  <div className="absolute inset-6 border border-emerald-900/40 rounded-full" />
                  <div className="absolute inset-10 border border-emerald-900/50 rounded-full" />
                  
                  {/* Crosshair lines */}
                  <div className="absolute w-full h-[1px] bg-emerald-900/30" />
                  <div className="absolute h-full w-[1px] bg-emerald-900/30" />

                  {/* Office Radius Ring (Safe zone <= 150m is inner green shadow radius zone) */}
                  <div className={`absolute w-14 h-14 rounded-full border-2 border-dashed ${isInsideZone ? 'border-[#13ec80]/30 bg-[#13ec80]/5' : 'border-emerald-550/30'} animate-pulse`} />

                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 160 160">
                    {/* DPUPR HQ Location Indicator (Fixed Center point) */}
                    <circle cx="80" cy="80" r="5" fill="#13ec80" />
                    <circle cx="80" cy="80" r="12" fill="none" stroke="#13ec80" strokeWidth="1" strokeOpacity="0.4" />

                    {/* Officer Blip locator */}
                    <circle 
                      cx={blipX} 
                      cy={blipY} 
                      r="4.5" 
                      fill={isInsideZone ? "#13ec80" : "#ef4444"} 
                      className="transition-all duration-700" 
                    />
                    
                    {/* Pulsing halo around blip */}
                    <circle 
                      cx={blipX} 
                      cy={blipY} 
                      r="9" 
                      fill="none" 
                      stroke={isInsideZone ? "#13ec80" : "#ef4444"} 
                      strokeWidth="1" 
                      strokeOpacity="0.6" 
                      className="animate-ping" 
                    />
                  </svg>
                  
                  {/* Center marker text overlay */}
                  <span className="absolute bottom-1 right-2 text-[7px] font-mono text-emerald-500 uppercase tracking-widest leading-none bg-black/60 px-1 py-0.5 rounded">HQ DPUPR</span>
                </div>
              </div>

              {/* Right Side: Coordinates & Radius Verdict Info details */}
              <div className="col-span-7 space-y-2 text-left">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-slate-400 block">KOORDINAT SEKARANG</span>
                  <div className="text-[11px] font-mono font-bold text-slate-100 bg-black/35 px-2 py-1 rounded border border-white/5 overflow-x-auto whitespace-nowrap">
                    {latitude.toFixed(6)}, {longitude.toFixed(6)}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-slate-400 block">VERDIK KEHADIRAN</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${isInsideZone ? 'bg-[#13ec80]' : 'bg-red-500'}`} />
                    <span className={`text-xs font-semibold tracking-wide ${isInsideZone ? 'text-[#13ec80]' : 'text-red-400'}`}>
                      {isInsideZone ? 'DI DALAM ZONA AMAN' : 'DI LUAR ZONA KERJA'}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400">
                    Jarak: <span className="font-bold text-slate-200">{distance.toLocaleString()} meter</span> ke Kantor.
                    {isInsideZone ? ' (Radius Aman <150m berkas tervalidasi)' : ' (Presensi tetap dilanjutkan dengan tinjauan lokasi)'}
                  </p>
                </div>
              </div>
            </div>

            {/* GPS Warn states if needed */}
            {gpsError && (
              <div className="p-2 bg-amber-950/20 border border-amber-500/20 rounded text-[10px] font-mono text-amber-300 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>{gpsError}</span>
              </div>
            )}

            {/* Simulated Debug coordinate override selectors to easily test "Inside" vs "Outside" behavior */}
            <div className="pt-2 border-t border-white/5">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                ⚙️ SIMULATOR PRESET GPS DEVELOPER (PENGUJIAN MANDIRI)
              </span>
              <div className="grid grid-cols-2 gap-1">
                {PRESET_TEST_LOCATIONS.map(pres => (
                  <button
                    key={pres.name}
                    type="button"
                    onClick={() => handleApplyPresetLocation(pres.name, pres.latitude, pres.longitude)}
                    className="text-[9px] text-left truncate bg-[#0f2d1e]/40 hover:bg-[#13ec80]/10 hover:text-white border border-white/5 transition px-2 py-1 rounded font-mono"
                  >
                    🎯 {pres.name}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* 3. Sleek Menu selection tabs for Hadir, Ijin, Sakit */}
          <div className="bg-[#0A1A13]/90 rounded-2xl border border-[#13ec80]/30 p-2.5 grid grid-cols-3 gap-1 shadow-lg">
            <button
              onClick={() => setActiveTab('hadir')}
              className={`py-2 px-1 rounded-xl text-xs font-display font-bold uppercase transition flex flex-col items-center gap-1.5 ${
                activeTab === 'hadir' 
                ? 'bg-[#13ec80] text-black font-extrabold shadow-lg shadow-[#13ec80]/20 scale-[1.01]' 
                : 'bg-black/30 text-slate-400 hover:text-white hover:bg-black/50'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              HADIR
            </button>
            <button
              onClick={() => setActiveTab('ijin')}
              className={`py-2 px-1 rounded-xl text-xs font-display font-bold uppercase transition flex flex-col items-center gap-1.5 ${
                activeTab === 'ijin' 
                ? 'bg-sky-500 text-white font-extrabold shadow-lg shadow-sky-550/20 scale-[1.01]' 
                : 'bg-black/30 text-slate-400 hover:text-white hover:bg-black/50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              IJIN
            </button>
            <button
              onClick={() => setActiveTab('sakit')}
              className={`py-2 px-1 rounded-xl text-xs font-display font-bold uppercase transition flex flex-col items-center gap-1.5 ${
                activeTab === 'sakit' 
                ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20 scale-[1.01]' 
                : 'bg-black/30 text-slate-400 hover:text-white hover:bg-black/50'
              }`}
            >
              <FileText className="w-4 h-4" />
              SAKIT
            </button>
          </div>

        </div>

        {/* RIGHT COLUMN (DYNAMIC ACTIONS FORM PANEL + AUDIT LOG HISTORY) */}
        <div className="md:col-span-7 space-y-4">
          
          {/* Main Action Form and Animation Screens */}
          <div className="bg-[#0A1A13]/90 rounded-2xl border border-[#13ec80]/30 p-5 relative overflow-hidden flex flex-col justify-between min-h-[310px] shadow-2xl">
            
            {/* Top Info Alert Box */}
            <div className={`mb-4 p-3 rounded-xl border text-xs text-left ${
              msgState.type === 'success' 
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' 
                : msgState.type === 'error' 
                ? 'bg-red-950/40 border-red-500/30 text-red-300' 
                : 'bg-emerald-995/30 border-white/5 text-[#13ec80]'
            }`}>
              <div className="flex items-center gap-2 font-mono uppercase tracking-wider font-bold">
                <Info className="w-4 h-4" />
                STATUS DOCK PRESENSI SENSOR
              </div>
              <p className="mt-1 opacity-90 leading-relaxed font-sans">
                {msgState.text}
              </p>
            </div>

            {/* DYNAMIC FORM VIEWS */}
            <div className="flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                
                {/* 1. VIEW FOR HADIR (FINGERPRINT SCANNER OVERLAY) */}
                {activeTab === 'hadir' && (
                  <motion.div
                    key="hadir_tab"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex flex-col items-center justify-center py-6 space-y-6 relative"
                  >
                    {/* Tech Circles decorative from Immersive UI specs */}
                    <div className="absolute w-80 h-80 border border-[#13ec80]/5 rounded-full animate-pulse pointer-events-none" />
                    <div className="absolute w-[400px] h-[400px] border border-[#13ec80]/2 rounded-full pointer-events-none" />

                    {/* Gigantic interactive biometric scanner button */}
                    <button
                      type="button"
                      onClick={handleCheckin}
                      disabled={submitting}
                      className="group relative focus:outline-none z-10"
                    >
                      {/* Pulse halo lines */}
                      <span className={`absolute inset-0 rounded-full bg-[#13ec80]/15 ${isScanning ? 'animate-ping duration-1000' : ''}`} />
                      <span className={`absolute -inset-3 rounded-full border border-[#13ec80]/10 ${isScanning ? 'animate-pulse' : 'group-hover:border-[#13ec80]/20'} transition`} />

                      {/* Hard outer scanning plate */}
                      <div className={`w-44 h-44 rounded-full bg-[#0A1A13] border-4 flex items-center justify-center transition-all duration-300 shadow-[0_0_60px_rgba(19,236,128,0.15)] hover:shadow-[0_0_80px_rgba(19,236,128,0.35)] relative ${
                        isScanning 
                        ? 'border-[#13ec80] scale-95 neon-glow-emerald-lg' 
                        : isInsideZone 
                        ? 'border-[#13ec80] hover:border-[#13ec80]/80 hover:text-white neon-glow-emerald cursor-pointer active:scale-95 text-[#13ec80]' 
                        : 'border-amber-500 hover:border-[#13ec80]/70 cursor-pointer text-amber-400 hover:text-white hover:border-[#13ec80]'
                      }`}>
                        
                        {/* Interactive sweeping scan line overlay */}
                        {isScanning && (
                          <div className="absolute top-0 bottom-0 left-0 right-0 rounded-full overflow-hidden">
                            <div className="w-full h-1 bg-[#13ec80] absolute top-1/2 left-0 shadow-lg shadow-[#13ec80]/70" style={{ animation: 'sweeperGrid 2s ease-in-out infinite' }} />
                          </div>
                        )}

                        <Fingerprint className={`w-20 h-20 ${isScanning ? 'animate-pulse' : 'group-hover:scale-105 transition-transform'}`} />
                      </div>
                    </button>

                    <div className="text-center space-y-1.5 z-10">
                      <p className="text-sm font-display font-semibold text-slate-100">
                        {isScanning ? 'PEMINDAIAN SIDIK JARI BERJALAN...' : 'TEKAN SENSOR UNTUK ABSEN'}
                      </p>
                      <p className="text-xs font-mono text-slate-400">
                        Keamanan Biometrik & Validasi Geofencing Presisi
                      </p>

                      <div className="pt-2 flex items-center justify-center gap-1.5">
                        <span className={`text-[10px] font-mono tracking-wider bg-black/60 px-2.5 py-1 rounded inline-block border ${
                          isInsideZone 
                          ? 'border-[#13ec80]/20 text-[#13ec80]' 
                          : 'border-amber-500/20 text-amber-400'
                        }`}>
                          Radius Absen: {isInsideZone ? 'OK (<150m)' : 'LUAR ZONA (TINJAUAN)'}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. VIEW FOR IJIN FORM */}
                {activeTab === 'ijin' && (
                  <motion.div
                    key="ijin_tab"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-4"
                  >
                    <div className="text-left border-b border-white/5 pb-2">
                      <h4 className="text-sm font-display font-bold text-white uppercase tracking-wide">
                        Form Pengajuan Ijin Dinas / Cuti
                      </h4>
                      <p className="text-xs text-slate-400">
                        Gunakan kolom ini untuk mendaatkan status Absen Izin
                      </p>
                    </div>

                    <form onSubmit={handlePermitSubmit} className="space-y-3 test-left text-left">
                      
                      <div className="grid grid-cols-2 gap-3.5 text-left">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                            Kategori Permohonan Ijin
                          </label>
                          <select
                            value={permitCategory}
                            onChange={(e) => setPermitCategory(e.target.value)}
                            className="w-full text-xs font-mono bg-black/60 border border-white/10 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-400 appearance-none cursor-pointer"
                          >
                            <option value="Keperluan Keluarga">Keperluan Keluarga</option>
                            <option value="Dinas Luar Kota">Dinas Luar Kota</option>
                            <option value="Cuti Tahunan">Cuti Tahunan</option>
                            <option value="Keperluan Sakral / Kedukaan">Duka Cita / Sakral</option>
                            <option value="Urusan Administratif Negara">Urusan Negara</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                            Durasi Hari Izin
                          </label>
                          <div className="grid grid-cols-2 gap-1 font-mono text-xs text-slate-300">
                            <input
                              type="date"
                              value={permitStartDate}
                              onChange={(e) => setPermitStartDate(e.target.value)}
                              className="bg-black/60 border border-white/10 rounded-lg p-2 text-center"
                            />
                            <input
                              type="date"
                              value={permitEndDate}
                              onChange={(e) => setPermitEndDate(e.target.value)}
                              className="bg-black/60 border border-white/10 rounded-lg p-2 text-center"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="text-left">
                        <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                          Penjelasan Detail & Rencana Pelaporan Kepada Atasan
                        </label>
                        <textarea
                          rows={2.5}
                          required
                          value={permitReason}
                          onChange={(e) => setPermitReason(e.target.value)}
                          placeholder="Contoh: Mengikuti acara dinas luar pendampingan teknis tata air di Kecamatan Aesesa..."
                          className="w-full text-xs font-sans bg-black/60 border border-white/10 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-400 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-xs uppercase rounded-lg tracking-wider transition active:scale-[0.99] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {submitting ? 'Memproses berkas...' : 'KIRIM PERSETUJUAN IJIN'}
                      </button>

                    </form>
                  </motion.div>
                )}

                {/* 3. VIEW FOR SAKIT FORM */}
                {activeTab === 'sakit' && (
                  <motion.div
                    key="sakit_tab"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-4"
                  >
                    <div className="text-left border-b border-white/5 pb-2">
                      <h4 className="text-sm font-display font-bold text-white uppercase tracking-wide">
                        Form Pengajuan Surat Keterangan Sakit
                      </h4>
                      <p className="text-xs text-slate-400">
                        Harap lengkapi diagnosa medis singkat untuk pimpinan
                      </p>
                    </div>

                    <form onSubmit={handleSickSubmit} className="space-y-3 text-left">
                      
                      <div className="grid grid-cols-3 gap-3.5 text-left">
                        <div className="col-span-2">
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                            Gejala / Klasifikasi Sakit
                          </label>
                          <select
                            value={sickCategory}
                            onChange={(e) => setSickCategory(e.target.value)}
                            className="w-full text-xs font-mono bg-black/60 border border-[#13ec80]/10 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-amber-500 appearance-none cursor-pointer"
                          >
                            <option value="Demam Tinggi / Flu Berat">Demam Tinggi / Flu Berat</option>
                            <option value="Migrain / Sakit Kepala Kronis">Migrain / Sakit Kepala Kronis</option>
                            <option value="Kelelahan / Keletihan Fisik">Kelelahan Fisik (Kelelahan)</option>
                            <option value="Keracunan Makanan / Pencernaan">Masalah Pencernaan / Maag</option>
                            <option value="Cedera Fisik / Rawat Jalan">Cedera Fisik / Kecelakaan Kerja</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                            Lama Istirahat
                          </label>
                          <select
                            value={sickDays}
                            onChange={(e) => setSickDays(parseInt(e.target.value) || 1)}
                            className="w-full text-xs font-mono bg-black/60 border border-[#13ec80]/10 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-amber-500 appearance-none cursor-pointer"
                          >
                            <option value={1}>1 Hari</option>
                            <option value={2}>2 Hari</option>
                            <option value={3}>3 Hari</option>
                            <option value={5}>5 Hari</option>
                            <option value={7}>1 Minggu (7 Hari)</option>
                          </select>
                        </div>
                      </div>

                      {/* File attachment simulation for doctor's prescription note */}
                      <div className="grid grid-cols-2 gap-3.5 text-left">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                            Tanggal Sakit Dimulai
                          </label>
                          <input
                            type="date"
                            value={sickStartDate}
                            onChange={(e) => setSickStartDate(e.target.value)}
                            className="w-full text-xs font-mono bg-black/60 border border-white/10 rounded-lg p-2 text-center text-slate-100"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                            Lampiran Surat Kedokteran (.jpg, .pdf)
                          </label>
                          
                          {isNoteAttached ? (
                            <div className="flex items-center justify-between text-[11px] bg-emerald-950/45 border border-emerald-500/30 text-emerald-300 rounded-lg px-2.5 py-2">
                              <span className="truncate max-w-[130px] font-mono">
                                📄 {doctorNoteFile || 'Sertifikat_Dokter.jpg'}
                              </span>
                              <button 
                                type="button" 
                                onClick={() => { setIsNoteAttached(false); setDoctorNoteFile('') }}
                                className="text-red-400 font-bold hover:underline"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setIsNoteAttached(true);
                                setDoctorNoteFile(`Surat_Dokter_${worker.nama.replace(/\s+/g, '_')}_Apotek.jpg`);
                              }}
                              className="w-full text-xs bg-black/40 hover:bg-[#13ec80]/10 border border-dashed border-white/25 rounded-lg py-2 flex items-center justify-center gap-1.5 font-mono text-slate-350 active:scale-98 transition cursor-pointer"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              Pilihkkan Simulasi Surat
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="text-left">
                        <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                          Deskripsi Keluhan Kesehatan
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={sickSymptoms}
                          onChange={(e) => setSickSymptoms(e.target.value)}
                          placeholder="Cantumkan gejala dirasakan agar administrasi diproses oleh kepegawaian..."
                          className="w-full text-xs font-sans bg-black/60 border border-white/10 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-amber-500 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-black font-display font-extrabold text-xs uppercase rounded-lg tracking-wider transition active:scale-[0.99] flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {submitting ? 'Memproses berkas...' : 'KIRIM SURAT KETERANGAN SAKIT'}
                      </button>

                    </form>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </div>

          {/* RIWAYAT LOGS PANEL (SEARCH & AUDIT HISTORIES WITH DETAILED GRAPHICS) */}
          <div className="bg-[#0A1A13]/90 rounded-2xl border border-[#13ec80]/30 p-5 space-y-4 shadow-xl">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
              <div className="text-left">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">AUDIT REGISTER</span>
                <h4 className="text-sm font-display font-bold text-white flex items-center gap-1.5 uppercase">
                  <Activity className="w-4 h-4 text-[#13ec80] shrink-0" />
                  LOG PRESENSI PERSONAL ANDA
                </h4>
              </div>

              {/* Functional Log tools */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <span className="absolute inset-y-0 left-2 flex items-center text-slate-450">
                    <Search className="w-3 h-3 text-slate-400" />
                  </span>
                  <input
                    type="text"
                    placeholder="Saring keterangan..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    className="pl-7 pr-2.5 py-1 text-[10px] bg-black/40 border border-white/10 rounded text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#13ec80]/30 font-sans"
                  />
                </div>

                <button
                  onClick={clearAllDataLogs}
                  disabled={logs.length === 0}
                  className="p-1 px-2 hover:bg-red-500/20 rounded border border-transparent hover:border-red-500/30 text-rose-400 transition active:scale-95 disabled:opacity-40 disabled:hover:bg-transparent"
                  title="Bersihkan Semua Data Riwayat Lokal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Sorter Buttons filters tabs */}
            <div className="flex items-center gap-1.5 pb-1 overflow-x-auto">
              <span className="text-[9px] font-mono text-slate-450 uppercase tracking-wider mr-1.5 block shrink-0">Filter:</span>
              {(['All', 'Hadir', 'Ijin', 'Sakit'] as const).map(tabf => (
                <button
                  key={tabf}
                  type="button"
                  onClick={() => setLogFilter(tabf)}
                  className={`text-[9px] px-2.5 py-1 font-mono rounded-full uppercase transition ${
                    logFilter === tabf 
                    ? 'bg-[#13ec80] text-black font-semibold' 
                    : 'bg-black/30 text-slate-400 border border-white/5 hover:text-white'
                  }`}
                >
                  {tabf === 'All' ? 'Semua' : tabf}
                </button>
              ))}
            </div>

            {/* Render items block */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {isLoadingLogs ? (
                <div className="py-6 text-center text-xs font-mono text-slate-400 flex items-center justify-center">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#13ec80] mr-2" />
                  MENGHUBUNGKAN ABSEN REGISTER LOGS...
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-slate-500 border border-dashed border-white/5 bg-black/10 rounded-lg">
                  Belum ada catatan kehadiran yang terdaftar.
                </div>
              ) : (
                filteredLogs.map(log => {
                  
                  // Setup custom decorations depending on status
                  let badgeColor = "bg-emerald-950/80 text-[#13ec80] border-emerald-500/20";
                  let statText = "Hadir";
                  if (log.status === "Ijin") {
                    badgeColor = "bg-sky-950/80 text-sky-400 border-sky-500/20";
                    statText = "Ijin Dinas";
                  } else if (log.status === "Sakit") {
                    badgeColor = "bg-amber-950/80 text-amber-500 border-amber-500/20";
                    statText = "Sakit";
                  }

                  return (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-black/45 border border-white/5 rounded-lg flex items-start gap-3 text-left transition hover:border-[#13ec80]/15 relative group"
                    >
                      {/* Left icon blip */}
                      <div className="mt-0.5">
                        <span className="flex h-2.5 w-2.5 relative">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                            log.status === 'Hadir' ? 'bg-[#13ec80]' : log.status === 'Ijin' ? 'bg-sky-400' : 'bg-amber-400'
                          }`}></span>
                          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                            log.status === 'Hadir' ? 'bg-[#13ec80]' : log.status === 'Ijin' ? 'bg-sky-400' : 'bg-amber-400'
                          }`}></span>
                        </span>
                      </div>

                      {/* Info details */}
                      <div className="flex-1 shrink min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${badgeColor} font-bold tracking-wider`}>
                            {statText}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1 shrink-0">
                            <Clock className="w-3 h-3 text-emerald-600" />
                            {formatDateTime(log.timestamp)}
                          </span>
                        </div>

                        <p className="text-xs text-slate-200 font-sans mt-2 font-medium leading-relaxed">
                          {log.keterangan || "Hadir kerja presisi sesuai GPS."}
                        </p>

                        {/* GPS metrics details if Present */}
                        {log.latitude !== 0 && (
                          <div className="mt-1 pb-1 flex items-center gap-1.5 flex-wrap text-[9px] font-mono text-slate-400">
                            <span className="bg-emerald-995/50 px-1 py-0.5 rounded text-[8px] text-zinc-400 border border-white/5">
                              📍 Coords: {log.latitude.toFixed(5)}, {log.longitude.toFixed(5)}
                            </span>
                            
                            {/* Compute absolute distance to the marker office */}
                            <span className="bg-emerald-995/50 px-1 py-0.5 rounded text-[8px] text-zinc-400 border border-white/5">
                              📏 Jarak: {calculateDistance(log.latitude, log.longitude, DPUPR_OFFICE.latitude, DPUPR_OFFICE.longitude)}m dari Kantor
                            </span>
                          </div>
                        )}

                        {/* Database Sync Feedback status */}
                        {log.statusResponse && (
                          <div className="mt-1.5 text-[8.5px] font-mono text-emerald-400/80 bg-emerald-950/15 py-0.5 px-1.5 rounded inline-block truncate border border-[#13ec80]/5 max-w-full">
                            📡 Spreadsheeet Res: &apos;{log.statusResponse}&apos;
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}
