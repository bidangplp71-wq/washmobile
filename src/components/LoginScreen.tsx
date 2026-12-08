import React, { useState, useEffect } from 'react';
import { Shield, RefreshCw, AlertTriangle, CheckCircle2, ChevronDown, User, Server } from 'lucide-react';
import { Worker } from '../types';
import { motion } from 'motion/react';

interface LoginScreenProps {
  onLogin: (worker: Worker) => void;
  workers: Worker[];
  isLoadingWorkers: boolean;
  onRefreshWorkers: () => void;
  workersSource: 'live' | 'fallback' | null;
  workersMessage?: string;
}

export default function LoginScreen({
  onLogin,
  workers,
  isLoadingWorkers,
  onRefreshWorkers,
  workersSource,
  workersMessage
}: LoginScreenProps) {
  const [selectedWorkerName, setSelectedWorkerName] = useState<string>('');
  const [sectorFilter, setSectorFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  // Get list of unique sectors
  const sectors = ['All', ...Array.from(new Set(workers.map(w => w.sektor)))];

  // Filter workers based on sector and search term
  const filteredWorkers = workers.filter(w => {
    const matchesSector = sectorFilter === 'All' || w.sektor === sectorFilter;
    const matchesSearch = w.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          w.jabatan.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSector && matchesSearch;
  });

  const handleSelectWorker = (worker: Worker) => {
    setSelectedWorkerName(worker.nama);
    setShowDropdown(false);
  };

  const getSelectedWorkerObj = () => {
    return workers.find(w => w.nama === selectedWorkerName);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selected = getSelectedWorkerObj();
    if (selected) {
      onLogin(selected);
    }
  };

  return (
    <div id="login_container" className="min-h-screen flex items-center justify-center p-4 bg-[#050d0a] text-slate-100 antialiased overflow-hidden relative">
      
      {/* Visual cyber background lines and grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(19,236,128,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(19,236,128,0.03)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      
      {/* Background Ambient Glows from Immersive UI design */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#13ec80] opacity-[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-[#0A1A13] opacity-30 rounded-full blur-[150px] pointer-events-none" />

      {/* Main card */}
      <motion.div 
        id="login_card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-lg bg-[#0A1A13]/90 border border-[#13ec80]/30 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-emerald-950/50 neon-glow-emerald"
      >
        
        {/* Futuristic glowing corner accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#13ec80] rounded-tl" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#13ec80] rounded-tr" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#13ec80] rounded-bl" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#13ec80] rounded-br" />

        <div className="flex flex-col items-center text-center">
          
          {/* Animated pulsing security badge */}
          <div className="relative mb-4">
            <div className="w-16 h-16 rounded-full bg-[#13ec80]/10 flex items-center justify-center border border-[#13ec80]/40">
              <Shield className="w-8 h-8 text-[#13ec80]" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#13ec80]/40 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#13ec80]"></span>
            </span>
          </div>

          <span className="text-xs font-mono tracking-widest text-[#13ec80] bg-[#13ec80]/10 px-3 py-1 rounded-full border border-[#13ec80]/20 mb-2">
            ZONA KERJA SECURE GATEWAY
          </span>
          
          <h1 className="text-3xl font-display font-extrabold tracking-tight text-white mb-1">
            ZONA <span className="text-[#13ec80]">KERJA</span> DPUPR
          </h1>
          <p className="text-xs font-mono text-emerald-400/80 uppercase tracking-wider mb-6">
            Kabupaten Nagekeo • Sistem Absensi Presisi
          </p>
        </div>

        {/* Database Status Alert */}
        {workersSource && (
          <div className={`mb-6 p-3 rounded-lg border flex items-center gap-3 text-xs ${
            workersSource === 'live' 
            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300' 
            : 'bg-amber-950/30 border-amber-500/25 text-amber-300'
          }`}>
            <Server className={`w-4 h-4 shrink-0 ${workersSource === 'live' ? 'text-[#13ec80]' : 'text-amber-400'}`} />
            <div className="flex-1 text-left">
              <span className="font-bold uppercase tracking-wider">
                {workersSource === 'live' ? 'Koneksi Utama Terhubung' : 'Koneksi Cadangan Aktif'}
              </span>
              <p className="opacity-90 leading-tight mt-0.5">
                {workersMessage || (workersSource === 'live' 
                  ? 'Sinkronisasi Google Spreadsheet Real-Time berjalan lancar.' 
                  : 'Sistem menggunakan database lokal karena koneksi server utama sibuk.')}
              </p>
            </div>
            <button 
              type="button" 
              onClick={onRefreshWorkers}
              disabled={isLoadingWorkers}
              className="p-1.5 hover:bg-white/10 rounded border border-white/5 transition active:scale-95 text-slate-100 disabled:opacity-50"
              title="Refresh Koneksi Database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingWorkers ? 'animate-spin' : ''}`} />
            </button>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-5">
          
          {/* Identity Selection Field */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-widest text-slate-400 mb-2">
              PILIH IDENTITAS DIKREKTORAT
            </label>
            
            {isLoadingWorkers ? (
              <div className="h-12 w-full flex items-center justify-center bg-black/40 rounded-xl border border-white/10 text-xs font-mono text-slate-400">
                <RefreshCw className="w-4 h-4 animate-spin text-[#13ec80] mr-2" />
                MENGAMBIL IDENTITAS DARI DATABASE...
              </div>
            ) : (
              <div className="relative">
                {/* Simulated custom select trigger */}
                <button
                  type="button"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-black/60 rounded-xl border border-[#13ec80]/20 hover:border-[#13ec80]/50 transition text-left focus:outline-none focus:ring-1 focus:ring-[#13ec80]/40"
                >
                  <div className="flex items-center gap-3 truncate">
                    <User className="w-4 h-4 text-[#13ec80]" />
                    <span className="text-sm font-medium text-slate-200 truncate">
                      {selectedWorkerName || "--- PILIH NAMA PETUGAS ABSENSI ---"}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                {/* Dropdown panel */}
                {showDropdown && (
                  <div className="absolute z-55 left-0 right-0 mt-2 bg-[#091b12] border border-[#13ec80]/30 rounded-xl shadow-2xl p-3 max-h-72 overflow-y-auto backdrop-blur-xl">
                    
                    {/* Inner filter controls */}
                    <div className="mb-2.5 flex flex-wrap gap-1 border-b border-white/5 pb-2">
                      {sectors.map(sec => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setSectorFilter(sec)}
                          className={`text-[10px] px-2 py-1 rounded font-mono uppercase transition ${
                            sectorFilter === sec 
                            ? 'bg-[#13ec80] text-black font-semibold' 
                            : 'bg-black/40 hover:bg-black text-slate-400'
                          }`}
                        >
                          {sec}
                        </button>
                      ))}
                    </div>

                    {/* Filter text input */}
                    <input
                      type="text"
                      placeholder="Cari nama petugas..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full text-xs bg-black/40 border border-white/10 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-[#13ec80]/40 mb-2 font-sans"
                    />

                    {/* Options list */}
                    <div className="space-y-0.5 max-h-44 overflow-y-auto">
                      {filteredWorkers.length === 0 ? (
                        <div className="p-3 text-center text-xs font-mono text-slate-500">
                          Nama tidak ditemukan
                        </div>
                      ) : (
                        filteredWorkers.map(w => (
                          <button
                            key={w.nama}
                            type="button"
                            onClick={() => handleSelectWorker(w)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${
                              selectedWorkerName === w.nama 
                              ? 'bg-[#13ec80]/15 border border-[#13ec80]/40 text-white' 
                              : 'hover:bg-[#13ec80]/5 text-slate-300 border border-transparent'
                            }`}
                          >
                            <div>
                              <p className="font-semibold">{w.nama}</p>
                              <p className="text-[10px] text-slate-400">{w.jabatan}</p>
                            </div>
                            <span className="text-[9px] font-mono tracking-wider bg-black/50 text-[#13ec80] px-1.5 py-0.5 rounded uppercase border border-[#13ec80]/10 shrink-0 font-medium">
                              {w.sektor}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selected Worker Info Preview Panel if any */}
          {getSelectedWorkerObj() && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-4 bg-[#13ec80]/5 rounded-xl border border-[#13ec80]/20 flex items-center gap-3.5"
            >
              <div className="w-10 h-10 rounded-full bg-[#13ec80]/10 flex items-center justify-center text-[#13ec80] border border-[#13ec80]/20 shrink-0">
                <span className="font-display font-semibold text-sm">
                  {getSelectedWorkerObj()?.nama.charAt(0)}
                </span>
              </div>
              <div className="text-left shrink min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {getSelectedWorkerObj()?.nama}
                </h4>
                <p className="text-[11px] text-slate-350 truncate">
                  {getSelectedWorkerObj()?.jabatan}
                </p>
                <div className="inline-block px-1.5 py-0.5 bg-black/65 text-[10px] font-mono text-[#13ec80] rounded border border-emerald-900 mt-1 uppercase">
                  Divisi: {getSelectedWorkerObj()?.sektor}
                </div>
              </div>
            </motion.div>
          )}

          {/* Form Action Submit Button */}
          <button
            type="submit"
            disabled={!selectedWorkerName || isLoadingWorkers}
            className={`w-full py-3.5 px-4 rounded-xl font-display font-bold text-sm tracking-wider uppercase transition flex items-center justify-center gap-2 ${
              selectedWorkerName && !isLoadingWorkers
              ? 'bg-[#13ec80] text-black shadow-lg shadow-[#13ec80]/20 hover:scale-[1.01] active:scale-[0.99] cursor-pointer'
              : 'bg-slate-800 text-slate-400 cursor-not-allowed opacity-60'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            MASUK SISTEM ABSENSI
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-[10px] font-mono text-slate-500 leading-tight">
            Pemerintah Kabupaten Nagekeo<br />
            Dinas Pekerjaan Umum dan Penataan Ruang (DPUPR)
          </p>
        </div>

      </motion.div>
    </div>
  );
}
