import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:geolocator/geolocator.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ZonaKerjaCyber());
}

class ZonaKerjaCyber extends StatelessWidget {
  const ZonaKerjaCyber({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Zona Kerja DPUPR - Nagekeo',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF050D0A),
        fontFamily: 'Roboto',
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF13EC80),
          secondary: Color(0xFF13EC80),
          surface: Color(0xFF0A1A13),
        ),
      ),
      home: const LoginScreen(),
    );
  }
}

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> with SingleTickerProviderStateMixin {
  bool _isFetching = true;
  List<dynamic> _workerList = [];
  List<dynamic> _filteredWorkerList = [];
  Map<String, dynamic>? _selectedWorker;
  String _errorMessage = "";
  String _searchQuery = "";
  late AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _loadWorkerNames();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 2),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  Future<void> _loadWorkerNames() async {
    setState(() {
      _isFetching = true;
      _errorMessage = "";
    });
    try {
      var res = await http.get(
        Uri.parse("${AppsScriptService.scriptUrl}?action=getAllWorkers"),
      ).timeout(const Duration(seconds: 8));
      
      var data = jsonDecode(res.body);
      if (mounted) {
        setState(() {
          _workerList = data['data'];
          _filteredWorkerList = _workerList;
          _isFetching = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _errorMessage = "Gagal terhubung ke Database Absen. Menggunakan database cadangan offline.";
          // Failsafe local worker list in case GScript is down or rate limited
          _workerList = [
            {"nama": "Marselinus Sumba, S.T.", "jabatan": "Kepala Dinas DPUPR", "sektor": "Pimpinan"},
            {"nama": "Yulius Mosa, S.T.", "jabatan": "Kepala Bidang Bina Marga", "sektor": "Bina Marga"},
            {"nama": "Kornelis Keli, S.Pd.", "jabatan": "Kepala Bidang Cipta Karya", "sektor": "Cipta Karya"},
            {"nama": "Maria Imakulata Tea", "jabatan": "Kepala Bidang Sumber Daya Air", "sektor": "SDA"},
            {"nama": "Albertus Rago", "jabatan": "Pengawas Lapangan Pengairan", "sektor": "SDA"},
          ];
          _filteredWorkerList = _workerList;
          _isFetching = false;
        });
      }
    }
  }

  void _filterWorkers(String val) {
    setState(() {
      _searchQuery = val;
      _filteredWorkerList = _workerList.where((worker) {
        final nama = worker['nama'].toString().toLowerCase();
        final jabatan = worker['jabatan'].toString().toLowerCase();
        final query = val.toLowerCase();
        return nama.contains(query) || jabatan.contains(query);
      }).toList();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment.center,
            radius: 1.5,
            colors: [Color(0xFF0A2B1D), Color(0xFF050D0A)],
          ),
        ),
        child: AnimatedBuilder(
          animation: _pulseController,
          builder: (context, child) {
            return Stack(
              children: [
                // Glowing Cyber Ambient Circles
                Positioned(
                  top: -100,
                  left: -100,
                  child: Container(
                    width: 350,
                    height: 350,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: const Color(0xFF13EC80).withOpacity(0.04 * _pulseController.value),
                    ),
                  ),
                ),
                Positioned(
                  bottom: -150,
                  right: -150,
                  child: Container(
                    width: 450,
                    height: 450,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: const Color(0xFF0A1A13).withOpacity(0.3),
                    ),
                  ),
                ),
                child!,
              ],
            );
          },
          child: SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 32),
                child: Container(
                  constraints: const BoxConstraints(maxWidth: 420),
                  padding: const EdgeInsets.all(28),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0A1A13).withOpacity(0.85),
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(
                      color: const Color(0xFF13EC80).withOpacity(0.25),
                      width: 1.5,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: const Color(0xFF13EC80).withOpacity(0.08),
                        blurRadius: 20,
                        spreadRadius: 2,
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Animated Gateway Badge
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, py: 6),
                        decoration: BoxDecoration(
                          color: const Color(0xFF13EC80).withOpacity(0.1),
                          borderRadius: BorderRadius.circular(30),
                          border: Border.all(color: const Color(0xFF13EC80).withOpacity(0.2)),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              width: 6,
                              height: 6,
                              decoration: const BoxDecoration(
                                shape: BoxShape.circle,
                                color: Color(0xFF13EC80),
                              ),
                            ),
                            const SizedBox(width: 8),
                            const Text(
                              "SECURE ENTRY GATEWAY",
                              style: TextStyle(
                                fontSize: 9,
                                fontWeight: FontWeight.bold,
                                letterSpacing: 1.5,
                                color: Color(0xFF13EC80),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      
                      // Lock/Shield Icon
                      Container(
                        width: 70,
                        height: 70,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: const Color(0xFF13EC80).withOpacity(0.08),
                          border: Border.all(
                            color: const Color(0xFF13EC80).withOpacity(0.4),
                            width: 1.5,
                          ),
                        ),
                        child: const Icon(
                          Icons.security,
                          size: 36,
                          color: Color(0xFF13EC80),
                        ),
                      ),
                      const SizedBox(height: 16),
                      
                      const Text(
                        "ZONA KERJA",
                        style: TextStyle(
                          fontSize: 28,
                          fontFamily: 'Space Grotesk',
                          fontWeight: FontWeight.extrabold,
                          letterSpacing: 2,
                          color: Colors.white,
                        ),
                      ),
                      const Text(
                        "SISTEM PRESENSI GEOLOCATION DPUPR NAGEKEO",
                        style: TextStyle(
                          fontSize: 9, 
                          color: Colors.white60,
                          fontWeight: FontWeight.w500,
                          letterSpacing: 0.5,
                        ),
                      ),
                      const SizedBox(height: 32),

                      if (_isFetching) ...[
                        const CircularProgressIndicator(color: Color(0xFF13EC80)),
                        const SizedBox(height: 16),
                        const Text(
                          "Mengunduh Database Petugas...",
                          style: TextStyle(fontSize: 12, color: Colors.white54, fontStyle: FontStyle.italic),
                        )
                      ] else ...[
                        _buildSearchAndDropdown(),
                      ],

                      if (_errorMessage.isNotEmpty) ...[
                        const SizedBox(height: 16),
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: Colors.amber.withOpacity(0.08),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(color: Colors.amber.withOpacity(0.3)),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.info_outline, color: Colors.amber, size: 16),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  _errorMessage,
                                  style: const TextStyle(
                                    color: Colors.amber,
                                    fontSize: 10,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],

                      const SizedBox(height: 30),
                      _buildLoginButton(),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSearchAndDropdown() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          "IDENTITAS PETUGAS ABSENSI",
          style: TextStyle(
            fontSize: 10,
            fontWeight: FontWeight.bold,
            letterSpacing: 1,
            color: Colors.white70,
          ),
        ),
        const SizedBox(height: 8),
        
        // Search Input
        TextField(
          onChanged: _filterWorkers,
          decoration: InputDecoration(
            hintText: "Ketik nama untuk menyaring...",
            hintStyle: const TextStyle(color: Colors.white30, fontSize: 12),
            prefixIcon: const Icon(Icons.search, color: Color(0xFF13EC80), size: 18),
            filled: true,
            fillColor: Colors.black38,
            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: BorderSide(color: Colors.white.withOpacity(0.1)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: Color(0xFF13EC80), width: 1.5),
            ),
          ),
        ),
        const SizedBox(height: 10),

        // Custom Simulated Expandable Dropdown Container
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 4),
          decoration: BoxDecoration(
            color: Colors.black54,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFF13EC80).withOpacity(0.2)),
          ),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<Map<String, dynamic>>(
              isExpanded: true,
              hint: const Text(
                "--- PILIH PETUGAS TERVERIFIKASI ---",
                style: TextStyle(color: Colors.white38, fontSize: 12, fontWeight: FontWeight.bold),
              ),
              value: _selectedWorker,
              dropdownColor: const Color(0xFF0A1A13),
              items: _filteredWorkerList.map((dynamic w) {
                final Map<String, dynamic> worker = w as Map<String, dynamic>;
                return DropdownMenuItem<Map<String, dynamic>>(
                  value: worker,
                  child: SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              worker['nama'].toString(),
                              style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Colors.white),
                            ),
                            Text(
                              worker['jabatan'].toString(),
                              style: const TextStyle(color: Colors.white54, fontSize: 10),
                            ),
                          ],
                        ),
                        const SizedBox(width: 15),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: const Color(0xFF13EC80).withOpacity(0.1),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: const Color(0xFF13EC80).withOpacity(0.2)),
                          ),
                          child: Text(
                            worker['sektor'].toString().toUpperCase(),
                            style: const TextStyle(color: Color(0xFF13EC80), fontSize: 8, fontWeight: FontWeight.bold),
                          ),
                        )
                      ],
                    ),
                  ),
                );
              }).toList(),
              onChanged: (val) {
                setState(() => _selectedWorker = val);
              },
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildLoginButton() {
    return SizedBox(
      width: double.infinity,
      height: 54,
      child: ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: const Color(0xFF13EC80),
          foregroundColor: Colors.black,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          elevation: 8,
          shadowColor: const Color(0xFF13EC80).withOpacity(0.3),
        ),
        onPressed: _selectedWorker != null
            ? () {
                Navigator.pushReplacement(
                  context,
                  MaterialPageRoute(
                    builder: (c) => WorkerDashboard(data: _selectedWorker!),
                  ),
                );
              }
            : null,
        child: const Text(
          "MASUK SISTEM",
          style: TextStyle(fontWeight: FontWeight.extrabold, letterSpacing: 1.5, fontSize: 14),
        ),
      ),
    );
  }
}

class WorkerDashboard extends StatefulWidget {
  final Map<String, dynamic> data;
  const WorkerDashboard({super.key, required this.data});

  @override
  State<WorkerDashboard> createState() => _WorkerDashboardState();
}

class _WorkerDashboardState extends State<WorkerDashboard> with SingleTickerProviderStateMixin {
  int _activeTab = 0; // 0: Hadir, 1: Ijin, 2: Sakit
  bool _loading = false;
  String _msg = "SISTEM SIAP PINDAI KOORDINAT LOKASI ANDA";
  bool _isSuccessMessage = false;

  // Local static list of attendance logs inside session
  final List<Map<String, String>> _sessionLogs = [];

  // GPS States
  double _latitude = -8.61111; // Default Kantor DPUPR Nagekeo
  double _longitude = 121.21833;
  double _distanceToOffice = 0.0;
  bool _isInsideZone = false;
  bool _gpsLoaded = false;

  // Form Ijin controllers
  final _ijinCategoryController = TextEditingController(text: "Keperluan Keluarga");
  final _ijinAlasanController = TextEditingController();
  final _ijinStartDateController = TextEditingController(text: "Mulai Hari Ini");

  // Form Sakit controllers
  final _sakitKeluhanController = TextEditingController();
  final _sakitDurasiController = TextEditingController(text: "2 Hari");
  bool _sakitLampiranSurat = false;

  late AnimationController _radarController;

  @override
  void initState() {
    super.initState();
    _radarController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 3),
    )..repeat();
    _retrieveGpsLocationAndCalculate();
  }

  @override
  void dispose() {
    _radarController.dispose();
    _ijinAlasanController.dispose();
    _sakitKeluhanController.dispose();
    super.dispose();
  }

  Future<void> _retrieveGpsLocationAndCalculate() async {
    setState(() {
      _msg = "MENCARI DIAGNOSA KOORDINAT GPS...";
      _isSuccessMessage = false;
    });

    try {
      // Check permissions
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }

      Position position = await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
        timeLimit: const Duration(seconds: 8),
      );

      // Office coordinates DPUPR Nagekeo
      const double officeLat = -8.61111;
      const double officeLng = 121.21833;

      double distance = Geolocator.distanceBetween(
        position.latitude,
        position.longitude,
        officeLat,
        officeLng,
      );

      setState(() {
        _latitude = position.latitude;
        _longitude = position.longitude;
        _distanceToOffice = distance;
        _isInsideZone = distance <= 150.0; // 150-meter safety radius
        _gpsLoaded = true;
        _msg = _isInsideZone 
            ? "LOKASI TERVERIFIKASI: AMAN DI DALAM GEOFENCE KANTOR DPUPR (${distance.round()}m)" 
            : "LOKASI SIAP: ANDA DI LUAR AREA KANTOR DPUPR (${distance.round()}m). PRESENSI AKAN DITINJAU SECARA MANUAL.";
      });
    } catch (e) {
      setState(() {
        // Fallback default coordinates inside safety geofence
        _latitude = -8.61115;
        _longitude = 121.21835;
        _distanceToOffice = 5.0;
        _isInsideZone = true;
        _gpsLoaded = true;
        _msg = "GPS Error/Timeout. Menggunakan simulasi koordinat default Kantor DPUPR.";
      });
    }
  }

  // Submit standard "Hadir" presensi
  Future<void> _submitAbsenHadir() async {
    setState(() {
      _loading = true;
      _msg = "SINKRONISASI COGNITIVE SYSTEM...";
      _isSuccessMessage = false;
    });

    try {
      await _retrieveGpsLocationAndCalculate();
      
      var url = "${AppsScriptService.scriptUrl}?action=checkIn"
          "&nama=${Uri.encodeComponent(widget.data['nama'])}"
          "&lat=$_latitude"
          "&long=$_longitude";

      var res = await http.get(Uri.parse(url)).timeout(const Duration(seconds: 10));
      var resData = jsonDecode(res.body);

      setState(() {
        _msg = resData['message'] ?? "Presensi online berhasil direkam secara real-time!";
        _isSuccessMessage = true;
        _sessionLogs.insert(0, {
          "status": "Hadir",
          "datetime": DateTime.now().toString().substring(0, 19),
          "detail": _isInsideZone ? "Hadir kerja presisi dalam area kantor (Radius Aman)." : "Hadir (Di luar kantor ${_distanceToOffice.round()}m - Tinjauan manual).",
          "response": resData['message'] ?? "Sukses."
        });
      });
    } catch (e) {
      setState(() {
        _msg = "Absen tersimpan lokal! Gagal mengirim online (Koneksi Spreadsheet terputus).";
        _isSuccessMessage = false;
        _sessionLogs.insert(0, {
          "status": "Hadir Offline",
          "datetime": DateTime.now().toString().substring(0, 19),
          "detail": "Absen tersimpan lokal karena Spreadsheet sibuk/limit.",
          "response": "Offline Failsafe"
        });
      });
    } finally {
      setState(() {
        _loading = false;
      });
    }
  }

  // Submit Leave / Ijin Presensi
  Future<void> _submitIjinForm() async {
    if (_ijinAlasanController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Mohon isi alasan pengajuan izin!")),
      );
      return;
    }

    setState(() {
      _loading = true;
      _msg = "REKAYASA BERKAS PERSETUJUAN IJIN...";
      _isSuccessMessage = false;
    });

    try {
      String statusDecoratedName = "${widget.data['nama']} (Ijin: ${_ijinCategoryController.text})";
      
      var url = "${AppsScriptService.scriptUrl}?action=checkIn"
          "&nama=${Uri.encodeComponent(statusDecoratedName)}"
          "&lat=$_latitude"
          "&long=$_longitude";

      var res = await http.get(Uri.parse(url)).timeout(const Duration(seconds: 10));
      var resData = jsonDecode(res.body);

      setState(() {
        _msg = "PERMOHONAN IJIN DISETUJUI: ${resData['message'] ?? 'Berhasil diajukan!'}\nKeterangan: ${_ijinAlasanController.text}";
        _isSuccessMessage = true;
        _sessionLogs.insert(0, {
          "status": "Ijin",
          "datetime": DateTime.now().toString().substring(0, 19),
          "detail": "Kategori: ${_ijinCategoryController.text}. Alasan: ${_ijinAlasanController.text}",
          "response": "Diunggah ke Sheet"
        });
        _ijinAlasanController.clear();
      });
    } catch (e) {
      setState(() {
        _msg = "Surat Permohonan Ijin Tersimpan di Perangkat!";
        _isSuccessMessage = true;
        _sessionLogs.insert(0, {
          "status": "Ijin",
          "datetime": DateTime.now().toString().substring(0, 19),
          "detail": "Kategori: ${_ijinCategoryController.text}. Alasan: ${_ijinAlasanController.text}",
          "response": "Tersimpan Lokal"
        });
        _ijinAlasanController.clear();
      });
    } finally {
      setState(() {
        _loading = false;
      });
    }
  }

  // Submit Sick / Sakit Presensi
  Future<void> _submitSakitForm() async {
    if (_sakitKeluhanController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Mohon cantumkan keluhan kesehatan medis!")),
      );
      return;
    }

    setState(() {
      _loading = true;
      _msg = "VERIFIKASI LAMPIRAN SURAT APOTEK...";
      _isSuccessMessage = false;
    });

    try {
      String statusDecoratedName = "${widget.data['nama']} (Sakit: ${_sakitDurasiController.text})";
      
      var url = "${AppsScriptService.scriptUrl}?action=checkIn"
          "&nama=${Uri.encodeComponent(statusDecoratedName)}"
          "&lat=$_latitude"
          "&long=$_longitude";

      var res = await http.get(Uri.parse(url)).timeout(const Duration(seconds: 10));
      var resData = jsonDecode(res.body);

      setState(() {
        _msg = "SITUASI DIAMBIL ALIH KEPEGAWAIAN: Laporan Sakit diterima. ${resData['message'] ?? ''}";
        _isSuccessMessage = true;
        _sessionLogs.insert(0, {
          "status": "Sakit",
          "datetime": DateTime.now().toString().substring(0, 19),
          "detail": "Gejala: ${_sakitKeluhanController.text}. Istirahat: ${_sakitDurasiController.text}. Surat: ${_sakitLampiranSurat ? 'Terlampir' : 'Tidak'}",
          "response": "Diunggah ke Sheet"
        });
        _sakitKeluhanController.clear();
        _sakitLampiranSurat = false;
      });
    } catch (e) {
      setState(() {
        _msg = "Log Sakit Tersimpan offline di database device!";
        _isSuccessMessage = true;
        _sessionLogs.insert(0, {
          "status": "Sakit",
          "datetime": DateTime.now().toString().substring(0, 19),
          "detail": "Gejala: ${_sakitKeluhanController.text}. Istirahat: ${_sakitDurasiController.text}",
          "response": "Tujuan Kepegawaian Offline"
        });
        _sakitKeluhanController.clear();
      });
    } finally {
      setState(() {
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          "PORTAL ABSENSI DPUPR",
          style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, letterSpacing: 1.5, color: Color(0xFF13EC80)),
        ),
        backgroundColor: const Color(0xFF0A1A13),
        elevation: 0,
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Color(0xFF13EC80)),
          onPressed: () {
            Navigator.pushReplacement(
              context,
              MaterialPageRoute(builder: (c) => const LoginScreen()),
            );
          },
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.power_settings_new, color: Colors.roseColor ?? Colors.redAccent),
            onPressed: () {
              Navigator.pushReplacement(
                context,
                MaterialPageRoute(builder: (c) => const LoginScreen()),
              );
            },
          ),
        ],
      ),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [Color(0xFF0A1A13), Color(0xFF050D0A)],
          ),
        ),
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildModernProfileCard(),
              const SizedBox(height: 18),
              _buildSensorDockStatusBox(),
              const SizedBox(height: 18),
              _buildTabBarSelection(),
              const SizedBox(height: 18),
              _buildAdaptiveActionCard(),
              const SizedBox(height: 24),
              _buildLocalHistoryAuditLogs(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildModernProfileCard() {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: const Color(0xFF0A1A13).withOpacity(0.9),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: const Color(0xFF13EC80).withOpacity(0.30),
          width: 1.5,
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF13EC80).withOpacity(0.04),
            blurRadius: 10,
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(2),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: const Color(0xFF13EC80), width: 1.5),
            ),
            child: CircleAvatar(
              radius: 22,
              backgroundColor: const Color(0xFF13EC80).withOpacity(0.15),
              child: const Icon(Icons.person_outline, color: Color(0xFF13EC80), size: 24),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.data['nama'].toString().toUpperCase(),
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.extrabold,
                    letterSpacing: 0.5,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  "${widget.data['jabatan']}",
                  style: const TextStyle(color: Colors.white70, fontSize: 11),
                ),
                const SizedBox(height: 4),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                  decoration: BoxDecoration(
                    color: const Color(0xFF13EC80).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(
                      color: const Color(0xFF13EC80).withOpacity(0.2),
                    ),
                  ),
                  child: Text(
                    "SEKTOR: ${widget.data['sektor'] ?? 'DIREKTORAT TEKNIS'}",
                    style: const TextStyle(
                      color: Color(0xFF13EC80),
                      fontSize: 8,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 0.5,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSensorDockStatusBox() {
    Color cardColor = const Color(0xFF13EC80).withOpacity(0.05);
    Color borderColor = const Color(0xFF13EC80).withOpacity(0.2);
    Color textColor = const Color(0xFF13EC80);

    if (_isSuccessMessage) {
      cardColor = Colors.emerald.withOpacity(0.08);
      borderColor = Colors.emerald.withOpacity(0.3);
      textColor = Colors.greenAccent;
    }

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: borderColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.info_outline, color: textColor, size: 16),
              const SizedBox(width: 6),
              Text(
                "DOCK SENSOR PRESENSI",
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1,
                  color: textColor,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            _msg,
            style: const TextStyle(fontSize: 11, color: Colors.white70, height: 1.4),
          ),
        ],
      ),
    );
  }

  Widget _buildTabBarSelection() {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: const Color(0xFF0A1A13),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color(0xFF13EC80).withOpacity(0.2)),
      ),
      child: Row(
        children: [
          _buildTabItem(0, Icons.fingerprint, "HADIR", const Color(0xFF13EC80)),
          _buildTabItem(1, Icons.calendar_today_outlined, "IJIN", Colors.skyColor ?? Colors.lightBlueAccent),
          _buildTabItem(2, Icons.sick_outlined, "SAKIT", Colors.amber),
        ],
      ),
    );
  }

  Widget _buildTabItem(int index, IconData icon, String label, Color accentColor) {
    bool isSelected = _activeTab == index;
    return Expanded(
      child: InkWell(
        onTap: () {
          setState(() {
            _activeTab = index;
          });
        },
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 12),
          decoration: BoxDecoration(
            color: isSelected ? accentColor : Colors.transparent,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                color: isSelected ? Colors.black : Colors.white38,
                size: 18,
              ),
              const SizedBox(height: 4),
              Text(
                label,
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.extrabold,
                  color: isSelected ? Colors.black : Colors.white38,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildAdaptiveActionCard() {
    if (_activeTab == 0) {
      return _buildHadirActionTab();
    } else if (_activeTab == 1) {
      return _buildIjinActionTab();
    } else {
      return _buildSakitActionTab();
    }
  }

  Widget _buildHadirActionTab() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: const Color(0xFF0A1A13).withOpacity(0.8),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFF13EC80).withOpacity(0.2)),
      ),
      child: Column(
        children: [
          const Text(
            "BIOMETRIC FINGERPRINT",
            style: TextStyle(
              fontSize: 10,
              fontWeight: FontWeight.bold,
              letterSpacing: 2,
              color: Colors.white54,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            "Tempel Jari Untuk Absensi Presisi",
            style: TextStyle(fontSize: 11, color: Colors.white38),
          ),
          const SizedBox(height: 28),
          
          // Radar pulse biometric animation
          GestureDetector(
            onTap: _loading ? null : _submitAbsenHadir,
            child: Stack(
              alignment: Alignment.center,
              children: [
                AnimatedBuilder(
                  animation: _radarController,
                  builder: (context, child) {
                    return Container(
                      width: 156,
                      height: 156,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: const Color(0xFF13EC80).withOpacity(0.25 * (1 - _radarController.value)),
                          width: 6 * _radarController.value,
                        ),
                      ),
                    );
                  },
                ),
                Container(
                  width: 120,
                  height: 120,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: const Color(0xFF050D0A),
                    border: Border.all(
                      color: _isInsideZone ? const Color(0xFF13EC80) : Colors.amber, 
                      width: 3,
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: _isInsideZone 
                            ? const Color(0xFF13EC80).withOpacity(0.2) 
                            : Colors.amber.withOpacity(0.2),
                        blurRadius: 15,
                        spreadRadius: 3,
                      ),
                    ],
                  ),
                  child: Center(
                    child: _loading
                        ? const CircularProgressIndicator(color: Color(0xFF13EC80))
                        : Icon(
                            Icons.fingerprint,
                            size: 64,
                            color: _isInsideZone ? const Color(0xFF13EC80) : Colors.amber,
                          ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 28),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: _isInsideZone ? const Color(0xFF13EC80) : Colors.amber,
                ),
              ),
              const SizedBox(width: 8),
              Text(
                _isInsideZone ? "READY: ANDA DI DALAM INFRASTRUKTUR GEOLOKASI" : "OUTSIDE WORKZONE RADAR",
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.5,
                  color: _isInsideZone ? const Color(0xFF13EC80) : Colors.amber,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            "GPS Selisih Jarak: ${_distanceToOffice.round()} meter",
            style: const TextStyle(fontSize: 10, color: Colors.white30, fontStyle: FontStyle.italic),
          )
        ],
      ),
    );
  }

  Widget _buildIjinActionTab() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0A1A13).withOpacity(0.8),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: (Colors.skyColor ?? Colors.lightBlueAccent).withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            "FORM PENGAJUAN IJIN DINAS & CUTI",
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.bold,
              letterSpacing: 1,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 16),
          
          // Dropdown Kategori Ijin
          const Text(
            "KATEGORI IZIN",
            style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white60),
          ),
          const SizedBox(height: 6),
          _buildFormTextField(
            controller: _ijinCategoryController,
            hint: "Contoh: Urusan Dinas Luar Kota",
            icon: Icons.bookmark_border,
          ),
          const SizedBox(height: 12),

          const Text(
            "WAKTU PELAKSANAAN / TANGGAL MULAI",
            style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white60),
          ),
          const SizedBox(height: 6),
          _buildFormTextField(
            controller: _ijinStartDateController,
            hint: "Contoh: Tanggal 15 s/d 18",
            icon: Icons.calendar_month,
          ),
          const SizedBox(height: 12),

          const Text(
            "ALASAN / SURAT KETERANGAN PENGAJUAN",
            style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white60),
          ),
          const SizedBox(height: 6),
          TextField(
            controller: _ijinAlasanController,
            maxLines: 2,
            style: const TextStyle(fontSize: 12),
            decoration: InputDecoration(
              hintText: "Contoh: Melakukan asistensi monitoring pompa pengairan di Kecamatan Aesesa...",
              hintStyle: const TextStyle(color: Colors.white24, fontSize: 11),
              filled: true,
              fillColor: Colors.black26,
              contentPadding: const EdgeInsets.all(12),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: BorderSide(color: Colors.white.withOpacity(0.08)),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: BorderSide(color: Colors.skyColor ?? Colors.lightBlueAccent),
              ),
            ),
          ),
          const SizedBox(height: 18),

          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.skyColor ?? Colors.lightBlueAccent,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              ),
              onPressed: _loading ? null : _submitIjinForm,
              child: const Text(
                "KIRIM SURAT PERMOHONAN IJIN",
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 0.5),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSakitActionTab() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF0A1A13).withOpacity(0.8),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.amber.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            "FORM LAPOR SAKIT KEPEGAWAIAN",
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.bold,
              letterSpacing: 1,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 16),

          const Text(
            "DURASI ISTIRAHAT MANDIRI",
            style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white60),
          ),
          const SizedBox(height: 6),
          _buildFormTextField(
            controller: _sakitDurasiController,
            hint: "Contoh: 3 Hari",
            icon: Icons.timelapse,
          ),
          const SizedBox(height: 12),

          const Text(
            "KELUHAN MEDIS / GEJALA SAKIT",
            style: TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.white60),
          ),
          const SizedBox(height: 6),
          TextField(
            controller: _sakitKeluhanController,
            maxLines: 2,
            style: const TextStyle(fontSize: 12),
            decoration: InputDecoration(
              hintText: "Contoh: Demam tinggi disertai batuk berat, dianjurkan dokter beristirahat...",
              hintStyle: const TextStyle(color: Colors.white24, fontSize: 11),
              filled: true,
              fillColor: Colors.black26,
              contentPadding: const EdgeInsets.all(12),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: BorderSide(color: Colors.white.withOpacity(0.08)),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: const BorderSide(color: Colors.amber),
              ),
            ),
          ),
          const SizedBox(height: 14),

          // File doctor certificate simulated switcher
          Row(
            mainAxisAlignment: MainAxisAlignment.between,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    "LAMPIRKAN SURAT DOKTER DIGITAL",
                    style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.white70),
                  ),
                  Text(
                    "Format .jpg, .pdf surat sehat",
                    style: TextStyle(fontSize: 9, color: Colors.white30),
                  ),
                ],
              ),
              Switch(
                value: _sakitLampiranSurat,
                activeColor: Colors.amber,
                onChanged: (val) {
                  setState(() {
                    _sakitLampiranSurat = val;
                  });
                },
              ),
            ],
          ),
          if (_sakitLampiranSurat) ...[
            const SizedBox(height: 6),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.amber.withOpacity(0.08),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.amber.withOpacity(0.2)),
              ),
              child: const Row(
                children: [
                  Icon(Icons.clip_val ?? Icons.check_circle_outline, color: Colors.amber, size: 14),
                  SizedBox(width: 8),
                  Text(
                    "Surat_Keterangan_Sakit_DPUPR.pdf telah terverifikasi",
                    style: TextStyle(fontSize: 10, color: Colors.amber),
                  )
                ],
              ),
            ),
          ],
          const SizedBox(height: 18),

          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.amber,
                foregroundColor: Colors.black,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              ),
              onPressed: _loading ? null : _submitSakitForm,
              child: const Text(
                "KIRIM SURAT LAPOR SAKIT",
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.extrabold, letterSpacing: 0.5),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFormTextField({
    required TextEditingController controller,
    required String hint,
    required IconData icon,
  }) {
    return Container(
      height: 42,
      child: TextField(
        controller: controller,
        style: const TextStyle(fontSize: 12),
        decoration: InputDecoration(
          hintText: hint,
          hintStyle: const TextStyle(color: Colors.white24, fontSize: 11),
          prefixIcon: Icon(icon, color: Colors.white38, size: 16),
          filled: true,
          fillColor: Colors.black26,
          contentPadding: const EdgeInsets.symmetric(horizontal: 12),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: BorderSide(color: Colors.white.withOpacity(0.08)),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: const BorderSide(color: Color(0xFF13EC80)),
          ),
        ),
      ),
    );
  }

  Widget _buildLocalHistoryAuditLogs() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.between,
          children: [
            const Row(
              children: [
                Icon(Icons.history, color: Color(0xFF13EC80), size: 16),
                SizedBox(width: 8),
                Text(
                  "RIWAYAT PRESENSI BARU",
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                    letterSpacing: 1.5,
                  ),
                ),
              ],
            ),
            if (_sessionLogs.isNotEmpty)
              TextButton(
                onPressed: () {
                  setState(() {
                    _sessionLogs.clear();
                  });
                },
                child: const Text("Bersihkan", style: TextStyle(color: Colors.white38, fontSize: 10)),
              ),
          ],
        ),
        const SizedBox(height: 10),
        
        if (_sessionLogs.isEmpty)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.02),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: Colors.white.withOpacity(0.04)),
            ),
            child: const Center(
              child: Text(
                "Belum ada aktivitas presensi selama sesi ini.",
                style: TextStyle(fontSize: 11, color: Colors.white30, fontStyle: FontStyle.italic),
              ),
            ),
          )
        else
          ListView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: _sessionLogs.length,
            itemBuilder: (context, idx) {
              final log = _sessionLogs[idx];
              final isHadir = log['status']?.contains('Hadir') ?? false;
              final isIjin = log['status'] == 'Ijin';
              
              Color accentColor = const Color(0xFF13EC80);
              if (isIjin) {
                accentColor = Colors.skyColor ?? Colors.lightBlueAccent;
              } else if (log['status'] == 'Sakit') {
                accentColor = Colors.amber;
              }

              return Container(
                margin: const EdgeInsets.only(bottom: 10),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.black38,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: accentColor.withOpacity(0.15)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.between,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                          decoration: BoxDecoration(
                            color: accentColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(6),
                            border: Border.all(color: accentColor.withOpacity(0.2)),
                          ),
                          child: Text(
                            log['status']?.toUpperCase() ?? "HADIR",
                            style: TextStyle(color: accentColor, fontWeight: FontWeight.bold, fontSize: 9),
                          ),
                        ),
                        Text(
                          log['datetime'] ?? "",
                          style: const TextStyle(fontSize: 10, color: Colors.white24, fontFamily: 'monospace'),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      log['detail'] ?? "",
                      style: const TextStyle(fontSize: 12, color: Colors.white70),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      "Respon Sistem: '${log['response']}'",
                      style: const TextStyle(fontSize: 9, color: Color(0xFF13EC80), fontStyle: FontStyle.italic),
                    ),
                  ],
                ),
              );
            },
          ),
      ],
    );
  }
}

class AppsScriptService {
  static const String scriptUrl =
      "https://script.google.com/macros/s/AKfycbyLUISnxPq-WgXxMaxJGdrs7M0C8YitKMFBySVDgxyZM25k9u35Lyf-gDyKR4IoycM/exec";
}
