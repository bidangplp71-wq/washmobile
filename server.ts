import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Main Google Apps Script Deployment URL
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyLUISnxPq-WgXxMaxJGdrs7M0C8YitKMFBySVDgxyZM25k9u35Lyf-gDyKR4IoycM/exec";

// Local file DB path
const DATA_DIR = path.join(process.cwd(), "data");
const ATTENDANCE_FILE = path.join(DATA_DIR, "attendance.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure attendance file exists
if (!fs.existsSync(ATTENDANCE_FILE)) {
  fs.writeFileSync(ATTENDANCE_FILE, JSON.stringify([], null, 2), "utf8");
}

// Fallback worker list in case Apps Script is down / ratelimited
const FALLBACK_WORKERS = [
  { nama: "Marselinus Sumba, S.T.", jabatan: "Kepala Dinas DPUPR Nagekeo", sektor: "Pimpinan / Sekretariat" },
  { nama: "Yulius Mosa, S.T.", jabatan: "Kepala Bidang Bina Marga", sektor: "Bina Marga" },
  { nama: "Kornelis Keli, S.Pd.", jabatan: "Kepala Bidang Cipta Karya", sektor: "Cipta Karya" },
  { nama: "Maria Imakulata Tea", jabatan: "Kepala Bidang SDA (Sumber Daya Air)", sektor: "Sumber Daya Air" },
  { nama: "Albertus Rago", jabatan: "Pengawas Lapangan Pengairan", sektor: "Sumber Daya Air" },
  { nama: "Yohanes Dhawe, S.T.", jabatan: "Staf Teknis Bidang Tata Ruang", sektor: "Tata Ruang" },
  { nama: "Fransiska Dhone", jabatan: "Administrasi Perencanaan Kebijakan", sektor: "Sekretariat" },
  { nama: "Ignasius Jogo, A.Md.", jabatan: "Koordinator Lapangan Penyehatan Lingkungan", sektor: "Cipta Karya" },
  { nama: "Bernadeta Tea", jabatan: "Pranata Komputer & Layanan Absensi", sektor: "Sekretariat" }
];

// Read local attendance
function readLocalAttendance() {
  try {
    const data = fs.readFileSync(ATTENDANCE_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Write local attendance
function writeLocalAttendance(records: any[]) {
  try {
    fs.writeFileSync(ATTENDANCE_FILE, JSON.stringify(records, null, 2), "utf8");
  } catch (err) {
    console.error("Gagal menulis log kehadiran", err);
  }
}

// --- API ENDPOINTS ---

// Fetch worker list from Apps Script or fallback
app.get("/api/workers", async (req, res) => {
  try {
    console.log("Mengambil data petugas dari Apps Script...");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    const url = `${APPS_SCRIPT_URL}?action=getAllWorkers`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data: any = await response.json();
      if (data && data.data && Array.isArray(data.data)) {
        console.log(`Berhasil mengambil ${data.data.length} petugas dari Google Apps Script.`);
        return res.json({ success: true, data: data.data, source: "live" });
      }
    }
    throw new Error("Format respons tidak valid atau respons tidak ok");
  } catch (err: any) {
    console.warn("Gagal terhubung ke Apps Script, menggunakan data fallback lokal:", err.message);
    return res.json({
      success: true,
      data: FALLBACK_WORKERS,
      source: "fallback",
      message: "Menggunakan database cadangan karena sistem utama sedang sibuk."
    });
  }
});

// Fetch all local records
app.get("/api/attendance", (req, res) => {
  const records = readLocalAttendance();
  res.json({ success: true, data: records });
});

// Submit Attendance Checkin (Hadir)
app.post("/api/checkin", async (req, res) => {
  const { nama, latitude, longitude } = req.body;

  if (!nama || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ success: false, message: "Parameter tidak lengkap." });
  }

  let appsScriptMessage = "";
  try {
    const url = `${APPS_SCRIPT_URL}?action=checkIn&nama=${encodeURIComponent(nama)}&lat=${latitude}&long=${longitude}`;
    console.log(`Mengirimkan absen ke Google Apps Script: ${url}`);
    
    const response = await fetch(url);
    if (response.ok) {
      const resData: any = await response.json();
      appsScriptMessage = resData.message || "Presensi online berhasil direkam!";
    } else {
      appsScriptMessage = "Terhubung ke Google Spreadsheet tapi respons server errored.";
    }
  } catch (err: any) {
    console.error("Gagal mengirim presensi ke Google Apps Script:", err.message);
    appsScriptMessage = "Tersimpan secara lokal (Google Spreadsheet offline atau terputus)";
  }

  // Create attendance log record
  const record = {
    id: "abs-" + Date.now() + Math.random().toString(36).substr(2, 5),
    nama,
    status: "Hadir",
    timestamp: new Date().toISOString(),
    latitude,
    longitude,
    keterangan: "Hadir di koordinat presisi",
    statusResponse: appsScriptMessage
  };

  const records = readLocalAttendance();
  records.unshift(record);
  writeLocalAttendance(records);

  return res.json({
    success: true,
    data: record,
    message: appsScriptMessage || "Kehadiran Anda berhasil tercatat!"
  });
});

// Submit Permit (Ijin atau Sakit)
app.post("/api/permit", async (req, res) => {
  const { nama, latitude, longitude, status, keterangan } = req.body;

  if (!nama || !status || !keterangan) {
    return res.status(400).json({ success: false, message: "Mohon isi semua data izin." });
  }

  let appsScriptMessage = "";
  try {
    // We send permissions to the Google Spreadsheet using checkIn action by appending (Ijin) or (Sakit) to the name,
    // which guarantees it registers on the linked spreadsheet!
    const formattedName = `${nama} (${status})`;
    const latVal = latitude !== undefined ? latitude : 0;
    const longVal = longitude !== undefined ? longitude : 0;
    
    const url = `${APPS_SCRIPT_URL}?action=checkIn&nama=${encodeURIComponent(formattedName)}&lat=${latVal}&long=${longVal}`;
    console.log(`Mengirimkan ijin/sakit ke Google Apps Script: ${url}`);
    
    const response = await fetch(url);
    if (response.ok) {
      const resData: any = await response.json();
      appsScriptMessage = resData.message || `Surat Keterangan ${status} berhasil diverifikasi!`;
    } else {
      appsScriptMessage = `Ijin berhasil didaftarkan namun server database utama error.`;
    }
  } catch (err: any) {
    console.error("Gagal mengirim data ijin/sakit ke Google Apps Script:", err.message);
    appsScriptMessage = "Izin tersimpan lokal (Google Spreadsheet offline)";
  }

  // Create attendance log record
  const record = {
    id: "perm-" + Date.now() + Math.random().toString(36).substr(2, 5),
    nama,
    status, // "Ijin" or "Sakit"
    timestamp: new Date().toISOString(),
    latitude: latitude || 0,
    longitude: longitude || 0,
    keterangan: keterangan,
    statusResponse: appsScriptMessage
  };

  const records = readLocalAttendance();
  records.unshift(record);
  writeLocalAttendance(records);

  return res.json({
    success: true,
    data: record,
    message: `Permohonan status ${status} berhasil diajukan dan diproses.`
  });
});


// Reset / Clear local records route (optional for cleanliness/admin reset)
app.post("/api/reset", (req, res) => {
  writeLocalAttendance([]);
  res.json({ success: true, message: "Semua log presensi lokal berhasil dibersihkan." });
});


// Boot Vite dev server middleware in dev mode
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server Zona Kerja running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
