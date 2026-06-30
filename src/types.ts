/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'amil' | 'masyarakat';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  nik?: string;
}

export type AidCategory = 'Fakir' | 'Miskin' | 'Anak Yatim' | 'Gharim' | 'Muallaf' | 'Ibnu Sabil';

export type AidType = 
  | 'Zakat Produktif Usaha' 
  | 'Beasiswa Tahfidz & Prestasi' 
  | 'Santunan Lansia & Difabel' 
  | 'Bantuan Rumah Sehat Sederhana' 
  | 'Modal Usaha Mikro' 
  | 'Bantuan Tanggap Darurat Bencana';

export type VerificationStatus = 'Pending' | 'Terverifikasi' | 'Disalurkan' | 'Ditolak';

export interface Beneficiary {
  id: string;
  name: string;
  nik: string;
  noKK: string;
  kabupaten: string;
  kecamatan: string;
  desa: string;
  category: AidCategory;
  aidType: AidType;
  amount: number;
  status: VerificationStatus;
  registeredAt: string;
  verifiedAt?: string;
  disbursedAt?: string;
  verifiedBy?: string;
  phone: string;
  email: string;
  notes?: string;
  documentsUploaded: {
    ktp: boolean;
    kk: boolean;
    suratMiskin: boolean;
  };
  isOfflineCreated?: boolean;
  isSynced?: boolean;
}

export interface NotificationLog {
  id: string;
  beneficiaryId: string;
  beneficiaryName: string;
  type: 'sms' | 'whatsapp' | 'email';
  recipient: string;
  message: string;
  sentAt: string;
  status: 'sent' | 'pending' | 'failed';
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface BackupRecord {
  id: string;
  filename: string;
  createdAt: string;
  size: string;
  type: 'Otomatis' | 'Manual';
  beneficiaryCount: number;
}

export interface AcehVillage {
  name: string;
}

export interface AcehKecamatan {
  name: string;
  villages: string[];
}

export interface AcehDistrict {
  id: string;
  name: string;
  type: 'Kabupaten' | 'Kota';
  // Standard geographical coordinates
  lat: number;
  lng: number;
  // SVG coordinates for customized mapping (values mapped for visual perfection)
  svgX: number;
  svgY: number;
  kecamatan: AcehKecamatan[];
}
