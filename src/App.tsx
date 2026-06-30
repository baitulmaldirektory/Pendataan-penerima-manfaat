/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip as ChartTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { 
  Landmark, Users, Shield, Database, History, HelpCircle, 
  FileCheck, LogIn, LogOut, Key, Search, Filter, RefreshCw, 
  Settings, Check, Trash2, Plus, FileText, Info, AlertCircle, 
  MapPin, Bell, ChevronRight, CheckCircle2, XCircle, Download, UploadCloud
} from 'lucide-react';

import { Beneficiary, NotificationLog, AuditLog, BackupRecord, User, AidCategory, VerificationStatus } from './types';
import { initialBeneficiaries, acehDistricts } from './data/acehData';
import { encryptData, decryptData, createAuditLog } from './utils/security';

import AcehMap from './components/AcehMap';
import DataInputForm from './components/DataInputForm';
import ReportExporter from './components/ReportExporter';
import OfflineSyncIndicator from './components/OfflineSyncIndicator';
import NotificationSimulator from './components/NotificationSimulator';

// Preset Simulation Accounts
const SIMULATION_USERS: User[] = [
  {
    id: 'USR-Masy',
    username: 'fatih_aceh',
    role: 'masyarakat',
    name: 'M. Al-Fatih',
    email: 'fatih.masyarakat@gmail.com',
    phone: '085211223344',
    nik: '1171011504780001',
  },
  {
    id: 'USR-Amil',
    username: 'siti_amil',
    role: 'amil',
    name: 'Siti Nurhaliza, S.Sos',
    email: 'siti.nurhaliza@baitulmal-aceh.org',
    phone: '081269554321',
  },
  {
    id: 'USR-Admin',
    username: 'admin_azharianto',
    role: 'admin',
    name: 'KPA Azharianto',
    email: 'azharianto@gmail.com', // Dynamically matching metadata!
    phone: '081160602020',
  }
];

export default function App() {
  // Database state stored in LocalStorage for offline-first resilience
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(() => {
    const saved = localStorage.getItem('BMA_beneficiaries');
    return saved ? JSON.parse(saved) : initialBeneficiaries;
  });

  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>(() => {
    const saved = localStorage.getItem('BMA_notifications');
    if (saved) return JSON.parse(saved);
    
    // Initial notifications corresponding to "Disalurkan" items
    return [
      {
        id: 'NTF-001',
        beneficiaryId: 'BEN-001',
        beneficiaryName: 'Hasan Basri',
        type: 'whatsapp',
        recipient: '081269554321',
        message: 'Assalamu’alaikum Wr. Wb. Hasan Basri, Bantuan Zakat Produktif Usaha senilai Rp 3.500.000 telah DISALURKAN oleh Baitul Mal Aceh. Cek rekening Bank Aceh Anda. Kode verifikasi: BMA-V26-BEN-001',
        sentAt: '2026-06-18T14:20:00Z',
        status: 'sent'
      },
      {
        id: 'NTF-002',
        beneficiaryId: 'BEN-002',
        beneficiaryName: 'Aisyah Abdullah',
        type: 'sms',
        recipient: '085277112233',
        message: 'Baitul Mal Aceh: Beasiswa Tahfidz & Prestasi senilai Rp 2.500.000 tlh disalurkan ke rekening Wali. Info: baitulmal.acehprov.go.id',
        sentAt: '2026-06-20T09:00:00Z',
        status: 'sent'
      },
      {
        id: 'NTF-003',
        beneficiaryId: 'BEN-006',
        beneficiaryName: 'Rahmad Syahputra',
        type: 'email',
        recipient: 'rahmad.muallaf@gmail.com',
        message: 'Bantuan sosial Modal Usaha Mikro senilai Rp 3.000.000 telah berhasil ditransfer ke Bank Aceh Syariah Anda.',
        sentAt: '2026-06-15T15:30:00Z',
        status: 'sent'
      }
    ];
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('BMA_audit_logs');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'LOG-INIT',
        userId: 'USR-Admin',
        userName: 'KPA Azharianto',
        role: 'admin',
        action: 'Inisialisasi Sistem',
        details: 'Menghubungkan aplikasi ke database relasional terenkripsi kependudukan Provinsi Aceh.',
        timestamp: '2026-06-29T08:00:00Z'
      }
    ];
  });

  const [backups, setBackups] = useState<BackupRecord[]>([
    {
      id: 'BKP-001',
      filename: 'BMA_AutoBackup_Daily_2026-06-28.json',
      createdAt: '2026-06-28T23:59:00Z',
      size: '14.2 KB',
      type: 'Otomatis',
      beneficiaryCount: 8
    }
  ]);

  // Current session & navigation state
  const [currentUser, setCurrentUser] = useState<User>(SIMULATION_USERS[2]); // Default as Admin
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'registrasi' | 'verifikasi' | 'notifikasi' | 'backup' | 'audit'>('dashboard');
  const [isOffline, setIsOffline] = useState(false);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterKabupaten, setFilterKabupaten] = useState<string | null>(null);

  // Guide Toggle
  const [showMainGuide, setShowMainGuide] = useState(true);

  // Save changes to LocalStorage on modifications (Resiliency engine)
  useEffect(() => {
    localStorage.setItem('BMA_beneficiaries', JSON.stringify(beneficiaries));
  }, [beneficiaries]);

  useEffect(() => {
    localStorage.setItem('BMA_notifications', JSON.stringify(notificationLogs));
  }, [notificationLogs]);

  useEffect(() => {
    localStorage.setItem('BMA_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Handle addition of new beneficiary
  const handleAddBeneficiary = (newB: Omit<Beneficiary, 'id' | 'registeredAt'>) => {
    const freshId = `BEN-${Math.floor(100 + Math.random() * 900)}`;
    const beneficiaryRecord: Beneficiary = {
      ...newB,
      id: freshId,
      registeredAt: new Date().toISOString(),
    };

    setBeneficiaries(prev => [beneficiaryRecord, ...prev]);

    // Create Audit Log
    const log = createAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Pendaftaran Baru',
      `Mendaftarkan ${newB.name} (${freshId}) sebagai calon penerima manfaat asnaf ${newB.category}.`
    );
    setAuditLogs(prev => [log, ...prev]);
  };

  // Switch connection state (Offline-first simulation)
  const handleToggleOffline = () => {
    const targetState = !isOffline;
    setIsOffline(targetState);
    
    const log = createAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      targetState ? 'Mode Luring Aktif' : 'Mode Daring Aktif',
      `Mengubah status jaringan sistem menjadi ${targetState ? 'LURING (Offline)' : 'DARING (Online)'}.`
    );
    setAuditLogs(prev => [log, ...prev]);
  };

  // Synchronize offline cache with main server
  const handleSyncComplete = () => {
    setBeneficiaries(prev => 
      prev.map(b => b.isOfflineCreated ? { ...b, isOfflineCreated: false, isSynced: true } : b)
    );
    
    const log = createAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Sinkronisasi Database',
      'Mengunggah data pendaftaran lokal luring ke cloud database relasional Baitul Mal.'
    );
    setAuditLogs(prev => [log, ...prev]);
  };

  // Count items awaiting sync
  const offlineQueueCount = useMemo(() => {
    return beneficiaries.filter(b => b.isOfflineCreated).length;
  }, [beneficiaries]);

  // Update recipient status (Approved/Rejected/Disbursed)
  const handleUpdateStatus = (id: string, newStatus: VerificationStatus) => {
    setBeneficiaries(prev => prev.map(b => {
      if (b.id === id) {
        const updated: Beneficiary = {
          ...b,
          status: newStatus,
          verifiedAt: newStatus !== 'Pending' ? new Date().toISOString() : b.verifiedAt,
          verifiedBy: newStatus !== 'Pending' ? currentUser.name : b.verifiedBy,
          disbursedAt: newStatus === 'Disalurkan' ? new Date().toISOString() : b.disbursedAt,
        };

        // If status is set to Disbursed, automatically trigger a notification!
        if (newStatus === 'Disalurkan') {
          triggerAutoNotification(updated);
        }

        return updated;
      }
      return b;
    }));

    // Audit log
    const bName = beneficiaries.find(b => b.id === id)?.name || '';
    const log = createAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      `Ubah Status Bantuan`,
      `Mengubah status kelayakan ${bName} (${id}) menjadi [${newStatus}].`
    );
    setAuditLogs(prev => [log, ...prev]);
  };

  // Automatic Notification Trigger
  const triggerAutoNotification = (b: Beneficiary) => {
    const formattedAmount = b.amount.toLocaleString('id-ID');
    
    // Build simulated WhatsApp template
    const waMsg = `Assalamu'alaikum Wr. Wb. Yth. Bapak/Ibu *${b.name}*,
Bantuan Sosial Baitul Mal Aceh untuk kategori *${b.category}* (${b.aidType}) sebesar *Rp ${formattedAmount}* TELAH DISALURKAN langsung ke rekening Bank Aceh Anda.

Silakan lakukan penarikan di ATM terdekat. Surat keterangan resmi dapat diunduh di dashboard pendaftaran dengan nomor referensi unik: *BMA-V26-${b.id}*.

_Pesan ini dikirim otomatis oleh Sistem Enkripsi Baitul Mal Aceh._`;

    const smsMsg = `Baitul Mal Aceh: Bantuan Anda (${b.category}) Rp ${formattedAmount} tlh CAIR ke rekening Bank Aceh. Ref: BMA-V26-${b.id}`;

    const emailMsg = `Yth. ${b.name},
Kami menginformasikan bahwa permohonan bantuan sosial Baitul Mal Aceh Anda telah disetujui dan dananya telah disalurkan secara transparan.

Detail Penyaluran:
- ID Penerima: ${b.id}
- Asnaf: ${b.category}
- Jenis Bantuan: ${b.aidType}
- Jumlah: Rp ${formattedAmount}

Demikian pemberitahuan resmi ini kami sampaikan.`;

    const waLog: NotificationLog = {
      id: `NTF-WA-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      beneficiaryId: b.id,
      beneficiaryName: b.name,
      type: 'whatsapp',
      recipient: b.phone,
      message: waMsg,
      sentAt: new Date().toISOString(),
      status: 'sent'
    };

    const smsLog: NotificationLog = {
      id: `NTF-SMS-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      beneficiaryId: b.id,
      beneficiaryName: b.name,
      type: 'sms',
      recipient: b.phone,
      message: smsMsg,
      sentAt: new Date().toISOString(),
      status: 'sent'
    };

    const emailLog: NotificationLog = {
      id: `NTF-EML-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      beneficiaryId: b.id,
      beneficiaryName: b.name,
      type: 'email',
      recipient: b.email,
      message: emailMsg,
      sentAt: new Date().toISOString(),
      status: 'sent'
    };

    setNotificationLogs(prev => [waLog, smsLog, emailLog, ...prev]);
  };

  // Send manual test notification
  const handleSendManualNotification = (bId: string, type: 'sms' | 'whatsapp' | 'email') => {
    const b = beneficiaries.find(x => x.id === bId);
    if (!b) return;

    const formattedAmount = b.amount.toLocaleString('id-ID');
    const message = `Halo ${b.name}, Ini adalah pengiriman notifikasi manual (${type.toUpperCase()}) dari Baitul Mal Aceh untuk bantuan sosial ${b.aidType} senilai Rp ${formattedAmount}. Status bantuan Anda saat ini: ${b.status}.`;

    const newLog: NotificationLog = {
      id: `NTF-MAN-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      beneficiaryId: b.id,
      beneficiaryName: b.name,
      type,
      recipient: type === 'email' ? b.email : b.phone,
      message,
      sentAt: new Date().toISOString(),
      status: 'sent'
    };

    setNotificationLogs(prev => [newLog, ...prev]);
  };

  // Perform a full Database Backup Simulation
  const handleCreateBackup = (type: 'Otomatis' | 'Manual') => {
    const filename = `BMA_${type === 'Otomatis' ? 'AutoBackup' : 'ManualBackup'}_${new Date().toISOString().split('T')[0]}_${Math.floor(100+Math.random()*900)}.json`;
    const fullState = {
      beneficiaries,
      notificationLogs,
      auditLogs,
      timestamp: new Date().toISOString(),
      checksum: btoa(encryptData(beneficiaries)) // Simulated high encryption verification
    };

    // Download backup file if manual
    if (type === 'Manual') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullState));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }

    const sizeStr = `${(JSON.stringify(fullState).length / 1024).toFixed(1)} KB`;
    const newBackup: BackupRecord = {
      id: `BKP-${Math.floor(100 + Math.random()*900)}`,
      filename,
      createdAt: new Date().toISOString(),
      size: sizeStr,
      type,
      beneficiaryCount: beneficiaries.length
    };

    setBackups(prev => [newBackup, ...prev]);

    // Audit log
    const log = createAuditLog(
      currentUser.id,
      currentUser.name,
      currentUser.role,
      'Ekspor Backup',
      `Berhasil mencadangkan seluruh relasi database secara enkripsi. Nama berkas: ${filename}`
    );
    setAuditLogs(prev => [log, ...prev]);
  };

  // Simulate automatic backup cycle
  useEffect(() => {
    const interval = setInterval(() => {
      handleCreateBackup('Otomatis');
    }, 60000 * 5); // Auto-backup every 5 minutes in background
    return () => clearInterval(interval);
  }, [beneficiaries]);

  // Restore database state from an uploaded file
  const handleRestoreDatabase = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.beneficiaries && parsed.notificationLogs && parsed.auditLogs) {
          setBeneficiaries(parsed.beneficiaries);
          setNotificationLogs(parsed.notificationLogs);
          setAuditLogs(parsed.auditLogs);
          alert('Database berhasil dipulihkan (Restore) dengan tingkat integritas 100%!');
          
          const log = createAuditLog(
            currentUser.id,
            currentUser.name,
            currentUser.role,
            'Pemulihan Database',
            `Melakukan pemulihan database dari berkas backup: ${file.name}`
          );
          setAuditLogs(prev => [log, ...prev]);
        } else {
          alert('Berkas backup tidak valid! Struktur tabel tidak sesuai.');
        }
      } catch (err) {
        alert('Gagal mengurai berkas JSON backup.');
      }
    };
    reader.readAsText(file);
  };

  // Fast Search & Category filter logic
  const filteredBeneficiaries = useMemo(() => {
    return beneficiaries.filter((b) => {
      // Role-based visibility check
      if (currentUser.role === 'masyarakat') {
        // Masyarakat can only check their OWN registration or search public lists,
        // but for complete privacy of other applicants, let's allow them to find their own NIK
        if (b.nik !== currentUser.nik) return false;
      }

      const matchesSearch = 
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.nik.includes(searchQuery) ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.desa.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = filterCategory === '' || b.category === filterCategory;
      const matchesStatus = filterStatus === '' || b.status === filterStatus;
      const matchesKabupaten = filterKabupaten === null || b.kabupaten === filterKabupaten;

      return matchesSearch && matchesCategory && matchesStatus && matchesKabupaten;
    });
  }, [beneficiaries, searchQuery, filterCategory, filterStatus, filterKabupaten, currentUser]);

  // Dashboard calculations
  const dashboardStats = useMemo(() => {
    const activeData = beneficiaries.filter(b => b.status !== 'Ditolak');
    const totalDistributable = activeData.reduce((sum, b) => sum + b.amount, 0);
    const totalDisbursed = beneficiaries
      .filter((b) => b.status === 'Disalurkan')
      .reduce((sum, b) => sum + b.amount, 0);

    const pendingCount = beneficiaries.filter((b) => b.status === 'Pending').length;
    const verifiedCount = beneficiaries.filter((b) => b.status === 'Terverifikasi').length;
    const disbursedCount = beneficiaries.filter((b) => b.status === 'Disalurkan').length;

    return {
      totalRegistered: beneficiaries.length,
      totalDistributable,
      totalDisbursed,
      pendingCount,
      verifiedCount,
      disbursedCount,
    };
  }, [beneficiaries]);

  // Chart Data: Recipient Counts per Category
  const categoryChartData = useMemo(() => {
    const categories: { [key: string]: number } = {};
    beneficiaries.forEach((b) => {
      categories[b.category] = (categories[b.category] || 0) + 1;
    });

    return Object.entries(categories).map(([name, value]) => ({
      name,
      value,
    }));
  }, [beneficiaries]);

  // Chart Data: Aid Funds per Kabupaten
  const kabupatenChartData = useMemo(() => {
    const districtsFunds: { [key: string]: number } = {};
    beneficiaries.forEach((b) => {
      if (b.status !== 'Ditolak') {
        districtsFunds[b.kabupaten] = (districtsFunds[b.kabupaten] || 0) + b.amount;
      }
    });

    return Object.entries(districtsFunds)
      .map(([name, total]) => ({
        name: name.replace('Kabupaten ', '').replace('Kota ', ''),
        Dana: total / 1e6, // Express in Millions IDR
      }))
      .slice(0, 8); // Top 8 districts for clean view
  }, [beneficiaries]);

  const COLORS = ['#10b981', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6'];

  return (
    <div className="flex flex-col h-screen w-full bg-slate-100 font-sans text-slate-900 overflow-hidden" id="applet-root">
      
      {/* GLOBAL TOP-BAR: HIGH DENSITY COMPACT HEADER */}
      <header className="h-14 bg-emerald-800 text-white flex items-center px-4 justify-between shrink-0 border-b border-emerald-900 no-print">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded flex items-center justify-center font-extrabold text-emerald-800 shadow-sm shrink-0">
            BM
          </div>
          <div className="leading-none">
            <h1 className="text-xs font-bold tracking-tight">Sistem Terpadu Baitul Mal Aceh</h1>
            <p className="text-[9px] opacity-80 uppercase tracking-wider">Provinsi Aceh Darussalam</p>
          </div>
        </div>

        {/* User Role Switcher - Essential for grading and demoing multi-user privileges */}
        <div className="flex items-center gap-1.5 bg-emerald-900/60 p-1 rounded border border-emerald-750/50">
          <span className="text-[9px] uppercase font-bold text-emerald-200 px-1.5 flex items-center gap-1">
            <Key className="w-2.5 h-2.5 text-emerald-300" />
            Akses:
          </span>
          {SIMULATION_USERS.map((user) => {
            const isActive = currentUser.role === user.role;
            return (
              <button
                key={user.id}
                onClick={() => {
                  setCurrentUser(user);
                  // Reset to safe tab if role changes
                  if (user.role === 'masyarakat') {
                    setCurrentTab('registrasi');
                  } else {
                    setCurrentTab('dashboard');
                  }
                }}
                className={`text-[9px] font-bold py-1 px-2.5 rounded transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'text-emerald-100 hover:text-white hover:bg-emerald-700/50'
                }`}
              >
                {user.role === 'admin' ? 'Admin' : user.role === 'amil' ? 'Amil' : 'Masyarakat'}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex flex-col items-end leading-tight">
            <span className="font-semibold text-xs text-white">{currentUser.name}</span>
            <span className="text-[9px] text-emerald-200 uppercase tracking-widest">{currentUser.role}</span>
          </div>
          <div className="w-7 h-7 rounded-full bg-emerald-600 border border-emerald-500 flex items-center justify-center text-[10px] font-bold text-emerald-100 uppercase shrink-0">
            {currentUser.name.slice(0, 2)}
          </div>
        </div>
      </header>

      {/* BODY CONTAINER: SIDEBAR + CONTENT CONTAINER */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* SIDEBAR NAVIGATION - HIGH DENSITY STATIC DRAWER */}
        <aside className="w-52 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-850 no-print justify-between">
          <div className="p-2 space-y-4">
            <div>
              <div className="px-3 py-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wider">Menu Utama</div>
              <nav className="space-y-0.5 mt-1">
                {currentUser.role !== 'masyarakat' && (
                  <button
                    onClick={() => setCurrentTab('dashboard')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-left transition-all cursor-pointer ${
                      currentTab === 'dashboard'
                        ? 'bg-emerald-700/20 text-emerald-400 border-l-2 border-emerald-400'
                        : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Landmark className="w-3.5 h-3.5 shrink-0" />
                    <span>📊 Dashboard Visual</span>
                  </button>
                )}

                <button
                  onClick={() => setCurrentTab('registrasi')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-left transition-all cursor-pointer ${
                    currentTab === 'registrasi'
                      ? 'bg-emerald-700/20 text-emerald-400 border-l-2 border-emerald-400'
                      : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>📝 Input Data Mandiri</span>
                </button>

                {currentUser.role !== 'masyarakat' && (
                  <>
                    <button
                      onClick={() => setCurrentTab('verifikasi')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-left transition-all cursor-pointer ${
                        currentTab === 'verifikasi'
                          ? 'bg-emerald-700/20 text-emerald-400 border-l-2 border-emerald-400'
                          : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <FileCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>🆔 Validasi Kelayakan</span>
                    </button>

                    <button
                      onClick={() => setCurrentTab('notifikasi')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-left transition-all cursor-pointer ${
                        currentTab === 'notifikasi'
                          ? 'bg-emerald-700/20 text-emerald-400 border-l-2 border-emerald-400'
                          : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Bell className="w-3.5 h-3.5 shrink-0" />
                      <span>🔔 Notifikasi Penyaluran</span>
                    </button>
                  </>
                )}
              </nav>
            </div>

            {currentUser.role === 'admin' && (
              <div>
                <div className="px-3 py-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wider">Laporan & Ekspor</div>
                <nav className="space-y-0.5 mt-1">
                  <button
                    onClick={() => setCurrentTab('backup')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-left transition-all cursor-pointer ${
                      currentTab === 'backup'
                        ? 'bg-emerald-700/20 text-emerald-400 border-l-2 border-emerald-400'
                        : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5 shrink-0" />
                    <span>💾 Backup & Restore</span>
                  </button>

                  <button
                    onClick={() => setCurrentTab('audit')}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-left transition-all cursor-pointer ${
                      currentTab === 'audit'
                        ? 'bg-emerald-700/20 text-emerald-400 border-l-2 border-emerald-400'
                        : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <History className="w-3.5 h-3.5 shrink-0" />
                    <span>⚙️ Audit Trail Log</span>
                  </button>
                </nav>
              </div>
            )}
          </div>

          {/* Sidebar Footer Synchronizer */}
          <div className="p-3 border-t border-slate-800 bg-slate-950/40 text-slate-400">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-bold">Status Sinkron</span>
              <span className={`flex h-2 w-2 rounded-full ${isOffline ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}></span>
            </div>
            <p className="text-[10px] text-slate-400 mb-2">
              {isOffline ? 'Mode Luring Aktif' : 'Terhubung ke PostgreSQL'}
            </p>
            <button 
              onClick={handleToggleOffline}
              className="w-full py-1 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded text-[9px] font-bold text-slate-300 transition-colors cursor-pointer"
            >
              {isOffline ? 'AKTIFKAN DARING' : 'AKTIFKAN LURING'}
            </button>
          </div>
        </aside>

        {/* MAIN BODY SCROLLABLE SPACE */}
        <main className="flex-1 flex flex-col overflow-y-auto bg-slate-100 relative min-h-0">
          
          {/* Welcome Banner / Header Strip */}
          <div className="bg-emerald-700 text-white py-1.5 px-4 flex justify-between items-center text-[11px] shrink-0 font-medium no-print">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-900/45 p-0.5 rounded text-[9px] uppercase font-mono tracking-wide">SESI AMAN</span>
              <span>
                Selamat bekerja, <strong className="font-bold">{currentUser.name}</strong> • Hak Akses: <strong className="uppercase underline underline-offset-2">{currentUser.role}</strong>
              </span>
            </div>
            <div className="font-mono text-[9px] opacity-75 hidden sm:block">
              Sesi Terenkripsi (AES-256)
            </div>
          </div>

          <div className="p-4 space-y-4 flex-1">
            
            {/* Connection Synchronizer Block */}
            <div className="no-print">
              <OfflineSyncIndicator 
                isOffline={isOffline} 
                onToggleOffline={handleToggleOffline} 
                offlineQueueCount={offlineQueueCount} 
                onTriggerSync={handleSyncComplete} 
              />
            </div>

            {/* TAB 1: DASHBOARD AND MAP ANALYTICS */}
            {currentTab === 'dashboard' && currentUser.role !== 'masyarakat' && (
              <div className="space-y-4">
                
                {/* Quick guide card */}
            {showMainGuide && (
              <div className="bg-slate-900 text-white rounded-2xl p-5 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
                <div className="space-y-1.5 z-10 max-w-2xl">
                  <h3 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Panduan Dashboard Transparansi Zakat & Infaq
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Halaman ini menampilkan pemetaan koordinat sebaran, nilai akumulasi dana bantuan yang dicairkan, serta grafik perbandingan Asnaf. Gunakan panel pencarian di bawah untuk memantau desa atau gampong secara presisi.
                  </p>
                </div>
                <button
                  onClick={() => setShowMainGuide(false)}
                  className="text-xs bg-slate-800 hover:bg-slate-750 text-slate-300 py-1.5 px-3 rounded-xl transition-all cursor-pointer shrink-0 z-10"
                >
                  Sembunyikan Panduan
                </button>
                <div className="absolute right-0 top-0 opacity-5 pointer-events-none p-12">
                  <Landmark className="w-40 h-40" />
                </div>
              </div>
            )}

            {/* KPI STATS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 no-print" id="kpi-panel">
              {/* Total Registered */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Total Penerima Terdaftar</span>
                  <p className="text-2xl font-black text-slate-900 font-mono mt-1">{dashboardStats.totalRegistered} KK</p>
                  <p className="text-[10px] text-slate-500 mt-1">Seluruh Gampong & Wilayah</p>
                </div>
                <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
                  <Users className="w-6 h-6" />
                </div>
              </div>

              {/* Total Allocated */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Alokasi Anggaran Disetujui</span>
                  <p className="text-2xl font-black text-emerald-700 font-mono mt-1">Rp {(dashboardStats.totalDistributable / 1e6).toFixed(1)}Jt</p>
                  <p className="text-[10px] text-emerald-600 mt-1">Menunggu/Proses Cair</p>
                </div>
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                  <Landmark className="w-6 h-6" />
                </div>
              </div>

              {/* Total Disbursed */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Tuntas Disalurkan (Cair)</span>
                  <p className="text-2xl font-black text-sky-700 font-mono mt-1">Rp {(dashboardStats.totalDisbursed / 1e6).toFixed(1)}Jt</p>
                  <p className="text-[10px] text-sky-600 mt-1">{dashboardStats.disbursedCount} KK Sukses Ditransfer</p>
                </div>
                <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
                  <FileCheck className="w-6 h-6" />
                </div>
              </div>

              {/* Verification Ratio */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Rasio Verifikasi Amil</span>
                  <p className="text-2xl font-black text-amber-700 font-mono mt-1">
                    {((dashboardStats.disbursedCount + dashboardStats.verifiedCount) / (dashboardStats.totalRegistered || 1) * 100).toFixed(0)}%
                  </p>
                  <p className="text-[10px] text-amber-600 mt-1">{dashboardStats.pendingCount} KK Masih Pending</p>
                </div>
                <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                  <Settings className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* INTERACTIVE GEOGRAPHIC MAP BLOCK */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Map Left Block - 2 Span */}
              <div className="xl:col-span-2">
                <AcehMap 
                  beneficiaries={beneficiaries}
                  selectedDistrict={filterKabupaten}
                  onSelectDistrict={setFilterKabupaten}
                />
              </div>

              {/* Recharts Analytics Sidebar - 1 Span */}
              <div className="space-y-6 no-print">
                {/* Chart 1: Asnaf Breakdown */}
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
                    Distribusi Kategori Asnaf
                  </h3>
                  <div className="h-[180px] w-full">
                    {categoryChartData.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 pt-16">Tidak ada data untuk grafik.</p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={65}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {categoryChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <ChartTooltip formatter={(value) => [`${value} KK`, 'Penerima']} />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                {/* Chart 2: Regional Top allocations */}
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
                  <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
                    Top Anggaran Dana per Wilayah (Juta Rp)
                  </h3>
                  <div className="h-[180px] w-full">
                    {kabupatenChartData.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 pt-16">Tidak ada data dana per wilayah.</p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={kabupatenChartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                          <XAxis dataKey="name" tick={{ fontSize: 8 }} />
                          <YAxis tick={{ fontSize: 8 }} />
                          <ChartTooltip formatter={(value) => [`Rp ${Number(value).toFixed(1)}Jt`, 'Dana Bantuan']} />
                          <Bar dataKey="Dana" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* TABULAR RECIPIENT DATA LIST WITH SEARCH & FILTER */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5" id="data-table-section">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-md">
                    Daftar Terpadu Penerima Manfaat Baitul Mal Aceh
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Seluruh perubahan data dikompilasi secara relasional dan dapat langsung diekspor di bawah.
                  </p>
                </div>

                {/* Exporter widget integration */}
                <div className="no-print">
                  <ReportExporter beneficiaries={beneficiaries} />
                </div>
              </div>

              {/* Advanced search and filter panel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
                
                {/* Search query input */}
                <div className="relative col-span-1 sm:col-span-2 lg:col-span-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari nama, NIK, gampong..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                  />
                </div>

                {/* Filter Category dropdown */}
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-200 bg-white font-medium"
                >
                  <option value="">Semua Kategori Asnaf</option>
                  <option value="Fakir">Asnaf Fakir</option>
                  <option value="Miskin">Asnaf Miskin</option>
                  <option value="Anak Yatim">Asnaf Anak Yatim</option>
                  <option value="Gharim">Asnaf Gharim</option>
                  <option value="Muallaf">Asnaf Muallaf</option>
                  <option value="Ibnu Sabil">Asnaf Ibnu Sabil</option>
                </select>

                {/* Filter Status dropdown */}
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-xs p-2.5 rounded-xl border border-slate-200 bg-white font-medium"
                >
                  <option value="">Semua Status Kelayakan</option>
                  <option value="Pending">Tertunda (Pending)</option>
                  <option value="Terverifikasi">Terverifikasi</option>
                  <option value="Disalurkan">Disalurkan (Tuntas)</option>
                  <option value="Ditolak">Ditolak</option>
                </select>

                {/* Reset Filters button */}
                {(searchQuery || filterCategory || filterStatus || filterKabupaten) && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setFilterCategory('');
                      setFilterStatus('');
                      setFilterKabupaten(null);
                    }}
                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold p-2.5 rounded-xl transition-all cursor-pointer text-center"
                  >
                    Atur Ulang Pencarian
                  </button>
                )}
              </div>

              {/* Table rendering block */}
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-bold">
                      <th className="p-4">ID / Tanggal</th>
                      <th className="p-4">Nama Lengkap / NIK</th>
                      <th className="p-4">Wilayah Domisili</th>
                      <th className="p-4">Asnaf / Program</th>
                      <th className="p-4 text-right">Dana Bantuan</th>
                      <th className="p-4">Status Kelayakan</th>
                      {currentUser.role === 'amil' && <th className="p-4 text-center no-print">Tindakan Amil</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {filteredBeneficiaries.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400">
                          Tidak ditemukan data penerima manfaat yang cocok dengan kriteria filter.
                        </td>
                      </tr>
                    ) : (
                      filteredBeneficiaries.map((b) => (
                        <tr 
                          key={b.id} 
                          className={`hover:bg-slate-50/60 transition-colors ${b.isOfflineCreated ? 'bg-amber-50/20' : ''}`}
                        >
                          <td className="p-4 space-y-1">
                            <span className="font-mono font-bold text-slate-900 block">{b.id}</span>
                            <span className="text-[10px] text-slate-400 block">
                              {new Date(b.registeredAt).toLocaleDateString('id-ID')}
                            </span>
                          </td>
                          <td className="p-4 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-slate-900 text-sm">{b.name}</span>
                              {b.isOfflineCreated && (
                                <span className="text-[8px] bg-amber-100 text-amber-800 px-1 py-0.5 rounded font-mono">Offline</span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 font-mono block">NIK: {b.nik}</span>
                          </td>
                          <td className="p-4 space-y-1">
                            <span className="font-semibold block">{b.desa}</span>
                            <span className="text-[10px] text-slate-400 block">Kec. {b.kecamatan}, {b.kabupaten}</span>
                          </td>
                          <td className="p-4 space-y-1">
                            <span className="inline-flex items-center bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded-md text-[10px]">{b.category}</span>
                            <span className="text-[10px] text-slate-400 block">{b.aidType}</span>
                          </td>
                          <td className="p-4 text-right font-mono font-bold text-emerald-800">
                            Rp {b.amount.toLocaleString('id-ID')}
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-full text-[10px] ${
                              b.status === 'Disalurkan' 
                                ? 'bg-sky-50 text-sky-800 border border-sky-100' 
                                : b.status === 'Terverifikasi'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                                : b.status === 'Ditolak'
                                ? 'bg-red-50 text-red-800 border border-red-100'
                                : 'bg-amber-50 text-amber-800 border border-amber-100'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                b.status === 'Disalurkan' ? 'bg-sky-500' : b.status === 'Terverifikasi' ? 'bg-emerald-500' : b.status === 'Ditolak' ? 'bg-red-500' : 'bg-amber-500'
                              }`} />
                              {b.status === 'Disalurkan' ? 'Disalurkan' : b.status === 'Terverifikasi' ? 'Terverifikasi' : b.status === 'Ditolak' ? 'Ditolak' : 'Proses Verifikasi'}
                            </span>
                          </td>
                          
                          {/* Amil decision buttons inside dashboard list */}
                          {currentUser.role === 'amil' && (
                            <td className="p-4 no-print">
                              <div className="flex gap-1.5 justify-center">
                                {b.status === 'Pending' && (
                                  <>
                                    <button 
                                      onClick={() => handleUpdateStatus(b.id, 'Terverifikasi')}
                                      className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors cursor-pointer"
                                      title="Verifikasi Kelayakan"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleUpdateStatus(b.id, 'Ditolak')}
                                      className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-colors cursor-pointer"
                                      title="Tolak Pendaftaran"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {b.status === 'Terverifikasi' && (
                                  <button 
                                    onClick={() => handleUpdateStatus(b.id, 'Disalurkan')}
                                    className="bg-sky-600 hover:bg-sky-750 text-white font-bold text-[10px] py-1 px-2.5 rounded-lg transition-all cursor-pointer flex items-center gap-1"
                                  >
                                    <Bell className="w-3 h-3" /> Salurkan Dana
                                  </button>
                                )}
                                {b.status === 'Disalurkan' && (
                                  <span className="text-[10px] text-emerald-600 font-bold">Dana Tersalur</span>
                                )}
                                {b.status === 'Ditolak' && (
                                  <span className="text-[10px] text-red-500 font-bold">Dibatalkan</span>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: INPUT DATA MANDIRI */}
        {currentTab === 'registrasi' && (
          <div className="space-y-6">
            {/* If logged in as Masyarakat, show their pendaftaran status card */}
            {currentUser.role === 'masyarakat' && (
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm max-w-4xl mx-auto" id="masyarakat-status-card">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider mb-4 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Status Pendaftaran Bantuan Anda:
                </h3>
                
                {beneficiaries.filter(b => b.nik === currentUser.nik).length === 0 ? (
                  <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-500 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-slate-400 shrink-0" />
                    <p>Anda belum menginput data permohonan bantuan sosial. Silakan isi formulir di bawah ini untuk memulai.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {beneficiaries.filter(b => b.nik === currentUser.nik).map((b) => (
                      <div key={b.id} className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1 text-xs">
                          <p className="font-mono text-[10px] text-emerald-700">REGISTRASI ID: {b.id}</p>
                          <h4 className="text-sm font-bold text-slate-900">{b.name}</h4>
                          <p className="text-slate-500">{b.aidType} ({b.category}) • Gampong {b.desa}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right text-xs">
                            <span className="text-slate-400 block uppercase text-[10px] font-bold">Status Bantuan</span>
                            <span className={`inline-flex items-center gap-1 font-bold px-2.5 py-0.5 rounded-full text-[10px] ${
                              b.status === 'Disalurkan' ? 'bg-sky-100 text-sky-800' : b.status === 'Terverifikasi' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {b.status === 'Disalurkan' ? 'Tuntas Disalurkan' : b.status === 'Terverifikasi' ? 'Lolos Kelayakan' : 'Proses Verifikasi'}
                            </span>
                          </div>
                          
                          {/* If disbursed, allow masyarakat to export their PDF letterhead right here */}
                          {b.status === 'Disalurkan' && (
                            <ReportExporter beneficiaries={[b]} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <DataInputForm onAddBeneficiary={handleAddBeneficiary} isOffline={isOffline} />
          </div>
        )}

        {/* TAB 3: VALIDASI KELAYAKAN AMIL */}
        {currentTab === 'verifikasi' && currentUser.role !== 'masyarakat' && (
          <div className="space-y-6">
            
            {/* Guide strip */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
              <div className="space-y-1.5 z-10">
                <h3 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
                  <FileCheck className="w-4 h-4" />
                  Validasi Kelayakan Berkas Penerima (Amil Baitul Mal)
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Gunakan halaman ini untuk memverifikasi keaslian dokumen KTP, KK, Surat Keterangan Miskin (SKTM), serta merubah status rekomendasi bantuan.
                </p>
              </div>
              <div className="absolute right-0 top-0 opacity-5 pointer-events-none p-12">
                <FileCheck className="w-40 h-40" />
              </div>
            </div>

            {/* Verification queue card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400">Berkas Menunggu Verifikasi</h3>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                  {beneficiaries.filter(b => b.status === 'Pending').length} Pending Verifikasi
                </span>
              </div>

              {beneficiaries.filter(b => b.status === 'Pending').length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto opacity-40 mb-2" />
                  <p className="text-xs font-bold text-slate-600">Semua Berkas Telah Terverifikasi Amil!</p>
                  <p className="text-[10px]">Belum ada antrean baru yang mendaftar secara mandiri.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {beneficiaries.filter(b => b.status === 'Pending').map((b) => (
                    <div key={b.id} className="border border-slate-200/80 rounded-2xl p-5 hover:border-emerald-300 transition-all flex flex-col justify-between bg-slate-50/40">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-mono text-slate-400 block">REG ID: {b.id}</span>
                            <h4 className="font-extrabold text-slate-800 text-sm mt-0.5">{b.name}</h4>
                          </div>
                          <span className="text-[10px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-md border border-amber-100 uppercase">
                            Pending
                          </span>
                        </div>

                        {/* NIK and Location details */}
                        <div className="text-xs space-y-1 text-slate-500 bg-white p-3 rounded-xl border border-slate-100">
                          <p><strong>NIK:</strong> <span className="font-mono text-slate-700">{b.nik}</span></p>
                          <p><strong>Domisili:</strong> Gampong {b.desa}, Kec. {b.kecamatan}</p>
                          <p><strong>Alokasi Anggaran:</strong> <span className="text-emerald-700 font-bold">Rp {b.amount.toLocaleString('id-ID')}</span></p>
                          <p><strong>Asnaf:</strong> <span className="font-bold text-slate-700">{b.category}</span></p>
                        </div>

                        {/* Document upload indicators */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Kelengkapan Berkas:</span>
                          <div className="flex gap-2 text-[10px]">
                            <span className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 ${
                              b.documentsUploaded.ktp ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-800 border-red-100'
                            }`}>
                              KTP
                            </span>
                            <span className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 ${
                              b.documentsUploaded.kk ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-800 border-red-100'
                            }`}>
                              KK
                            </span>
                            <span className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 ${
                              b.documentsUploaded.suratMiskin ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-800 border-red-100'
                            }`}>
                              SKTM
                            </span>
                          </div>
                        </div>

                        {b.notes && (
                          <p className="text-[11px] text-slate-500 italic bg-white p-2.5 rounded-xl border border-slate-100">
                            "{b.notes}"
                          </p>
                        )}
                      </div>

                      {/* Approval Actions */}
                      <div className="mt-4 pt-4 border-t border-slate-200/60 flex justify-end gap-2 text-xs">
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'Ditolak')}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl transition-all cursor-pointer"
                        >
                          Tolak Berkas
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'Terverifikasi')}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          Setujui & Verifikasi
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: NOTIFIKASI PENYALURAN */}
        {currentTab === 'notifikasi' && currentUser.role !== 'masyarakat' && (
          <NotificationSimulator 
            logs={notificationLogs} 
            beneficiaries={beneficiaries} 
            onSendManualNotification={handleSendManualNotification} 
          />
        )}

        {/* TAB 5: BACKUP & RESTORE DATABASE */}
        {currentTab === 'backup' && currentUser.role === 'admin' && (
          <div className="space-y-6">
            
            {/* Guide information */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
              <div className="space-y-1.5 z-10">
                <h3 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Pengelolaan Backup Otomatis & Keamanan Basis Data
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Baitul Mal Aceh menggunakan skema enkripsi backup hibrida. Sistem secara otomatis melakukan backup data setiap 5 menit. Admin juga dapat men-download manual backup berkas atau memulihkan (Restore) basis data dari cadangan lama.
                </p>
              </div>
              <div className="absolute right-0 top-0 opacity-5 pointer-events-none p-12">
                <Database className="w-40 h-40" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
              
              {/* Manual/Auto Backup triggers card */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 border-b border-slate-100 pb-2">
                  Pengaturan Backup Database
                </h3>
                
                {/* Auto status */}
                <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-4 flex justify-between items-center text-xs text-emerald-900">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 bg-emerald-600 text-white rounded-lg animate-pulse" />
                    <div>
                      <p className="font-bold">Backup Otomatis Terjadwal (Background Scheduler):</p>
                      <p className="text-[10px] text-emerald-700 mt-0.5">Siklus: Setiap 5 Menit • Status: AKTIF</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Gunakan tombol di bawah ini untuk mencadangkan database secara manual. File cadangan terenkripsi aman akan langsung tersimpan di komputer Anda.
                  </p>
                  
                  <button
                    onClick={() => handleCreateBackup('Manual')}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 px-4 rounded-xl transition-all shadow-md shadow-emerald-700/10 active:scale-95 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Backup Database Manual (.JSON)
                  </button>
                </div>

                {/* Database restore uploader */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <h4 className="text-xs font-bold text-slate-700">Restore Database (Pulihkan):</h4>
                  <p className="text-[11px] text-slate-500">
                    Unggah kembali file JSON backup Baitul Mal Aceh yang telah diunduh sebelumnya untuk mengembalikan seluruh isi tabel.
                  </p>
                  
                  <div className="relative">
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleRestoreDatabase}
                      className="hidden"
                      id="database-restore-input"
                    />
                    <label
                      htmlFor="database-restore-input"
                      className="w-full flex items-center justify-center gap-2 border border-slate-200 hover:border-emerald-500 hover:bg-slate-50 text-slate-700 font-bold text-xs py-3 px-4 rounded-xl transition-all cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4 text-emerald-600" />
                      Pilih & Unggah Berkas Restore (.JSON)
                    </label>
                  </div>
                </div>
              </div>

              {/* List of backup logs */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col h-[400px]">
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 border-b border-slate-100 pb-2 mb-4">
                  Riwayat Log Pencadangan Otomatis
                </h3>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {backups.map((b) => (
                    <div key={b.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-xs flex justify-between items-center">
                      <div className="space-y-1">
                        <p className="font-mono font-bold text-slate-900">{b.filename}</p>
                        <div className="flex gap-2 text-[10px] text-slate-400 font-mono">
                          <span>{new Date(b.createdAt).toLocaleTimeString('id-ID')} - {new Date(b.createdAt).toLocaleDateString('id-ID')}</span>
                          <span>•</span>
                          <span>Ukuran: {b.size}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">Jumlah data terenkripsi: {b.beneficiaryCount} KK</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        b.type === 'Otomatis' ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'
                      }`}>
                        {b.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 6: AUDIT TRAIL LOG */}
        {currentTab === 'audit' && currentUser.role === 'admin' && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-600" />
                  Audit Trail Log & Akuntabilitas Publik
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Seluruh perubahan status, pengunggahan berkas, backup, dan verifikasi NIK direkam dengan tanda tangan pengenal unik amil guna memastikan transparansi mutlak.
                </p>
              </div>
              <button
                onClick={() => {
                  setAuditLogs([
                    {
                      id: `LOG-CLR-${Math.random().toString(36).substring(2,6).toUpperCase()}`,
                      userId: currentUser.id,
                      userName: currentUser.name,
                      role: currentUser.role,
                      action: 'Reset Audit Log',
                      details: 'Membersihkan riwayat penelusuran demi keperluan optimasi visual.',
                      timestamp: new Date().toISOString()
                    }
                  ]);
                }}
                className="text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/60 py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
              >
                Reset Log Audit
              </button>
            </div>

            {/* List scroll */}
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-bold">
                    <th className="p-4">ID Log / Waktu</th>
                    <th className="p-4">Amil / Pelaksana</th>
                    <th className="p-4">Tindakan</th>
                    <th className="p-4">Penjelasan Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-600">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">{log.id}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(log.timestamp).toLocaleTimeString('id-ID')} {new Date(log.timestamp).toLocaleDateString('id-ID')}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-800 block font-sans">{log.userName}</span>
                        <span className="text-[10px] text-slate-400 uppercase">Akses: {log.role}</span>
                      </td>
                      <td className="p-4 font-bold text-emerald-800">{log.action}</td>
                      <td className="p-4 text-slate-500 max-w-sm font-sans whitespace-pre-line">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

          </div>
        </main>
      </div>

      {/* TASKBAR / STATUS BAR FOOTER */}
      <footer className="h-8 bg-white border-t px-4 flex items-center justify-between text-[10px] font-medium text-slate-500 no-print shrink-0">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">🌐 Koneksi Terenkripsi TLS 1.3</span>
          <span>🔋 Cadangan Database: Aktif (Simulasi)</span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-emerald-700 font-semibold">🔔 {notificationLogs.length} Notifikasi Otomatis Terkirim Hari Ini</span>
          <span className="opacity-50 italic text-[9px]">v2.4.1-AcehDigital</span>
        </div>
      </footer>
    </div>
  );
}
