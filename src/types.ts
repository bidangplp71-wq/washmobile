export interface Worker {
  nama: string;
  jabatan: string;
  sektor: string;
}

export type AttendanceStatus = 'Hadir' | 'Ijin' | 'Sakit';

export interface AttendanceRecord {
  id: string;
  nama: string;
  status: AttendanceStatus;
  timestamp: string;
  latitude: number;
  longitude: number;
  keterangan?: string;
  statusResponse?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}
