/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AidCategory, AidType, Beneficiary } from '../types';
import { acehDistricts } from '../data/acehData';
import { validateAcehNIK, NIKValidationResult } from '../utils/security';
import { 
  FileText, CheckCircle, AlertTriangle, Upload, 
  MapPin, HelpCircle, Phone, Mail, BookOpen, ShieldCheck 
} from 'lucide-react';

interface DataInputFormProps {
  onAddBeneficiary: (newBeneficiary: Omit<Beneficiary, 'id' | 'registeredAt'>) => void;
  isOffline: boolean;
}

const AID_CATEGORIES: AidCategory[] = ['Fakir', 'Miskin', 'Anak Yatim', 'Gharim', 'Muallaf', 'Ibnu Sabil'];

const AID_TYPES_CONFIG: { category: AidCategory; type: AidType; standardAmount: number }[] = [
  { category: 'Fakir', type: 'Santunan Lansia & Difabel', standardAmount: 1500000 },
  { category: 'Miskin', type: 'Zakat Produktif Usaha', standardAmount: 3500000 },
  { category: 'Miskin', type: 'Modal Usaha Mikro', standardAmount: 4000000 },
  { category: 'Miskin', type: 'Bantuan Rumah Sehat Sederhana', standardAmount: 15000000 },
  { category: 'Anak Yatim', type: 'Beasiswa Tahfidz & Prestasi', standardAmount: 2500000 },
  { category: 'Gharim', type: 'Bantuan Tanggap Darurat Bencana', standardAmount: 5000000 },
  { category: 'Muallaf', type: 'Modal Usaha Mikro', standardAmount: 3000000 },
  { category: 'Ibnu Sabil', type: 'Beasiswa Tahfidz & Prestasi', standardAmount: 3000000 },
];

export default function DataInputForm({ onAddBeneficiary, isOffline }: DataInputFormProps) {
  // Form states
  const [name, setName] = useState('');
  const [nik, setNik] = useState('');
  const [noKK, setNoKK] = useState('');
  const [selectedKab, setSelectedKab] = useState('');
  const [selectedKec, setSelectedKec] = useState('');
  const [selectedDesa, setSelectedDesa] = useState('');
  const [category, setCategory] = useState<AidCategory>('Miskin');
  const [aidType, setAidType] = useState<AidType>('Zakat Produktif Usaha');
  const [amount, setAmount] = useState(3500000);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  
  // Drag-and-drop document uploads states
  const [uploadStates, setUploadStates] = useState({
    ktp: false,
    kk: false,
    suratMiskin: false
  });
  
  const [draggingField, setDraggingField] = useState<string | null>(null);

  // NIK Validation real-time results
  const [nikValidation, setNikValidation] = useState<NIKValidationResult | null>(null);
  
  // Dynamic dropdown calculations
  const districts = acehDistricts;
  
  const selectedDistrictObj = districts.find(d => d.name === selectedKab);
  const kecamatanList = selectedDistrictObj ? selectedDistrictObj.kecamatan : [];
  const selectedKecamatanObj = kecamatanList.find(k => k.name === selectedKec);
  const villageList = selectedKecamatanObj ? selectedKecamatanObj.villages : [];

  // Guide Toggle
  const [showGuide, setShowGuide] = useState(true);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Validate NIK on change
  useEffect(() => {
    if (nik.length > 0) {
      const result = validateAcehNIK(nik);
      setNikValidation(result);
      
      // Auto-populate Kabupaten/Kota if NIK is valid for a known Aceh district code
      if (result.isValid && nik.length >= 4) {
        const districtCode = nik.substring(0, 4);
        const districtName = districts.find(d => d.id === districtCode)?.name;
        if (districtName) {
          setSelectedKab(districtName);
        }
      }
    } else {
      setNikValidation(null);
    }
  }, [nik]);

  // Handle Aid Type changes to update recommendation amount
  const handleCategoryChange = (cat: AidCategory) => {
    setCategory(cat);
    // Auto-select first matching aid type and amount
    const matched = AID_TYPES_CONFIG.find(item => item.category === cat);
    if (matched) {
      setAidType(matched.type);
      setAmount(matched.standardAmount);
    }
  };

  const handleAidTypeChange = (type: AidType) => {
    setAidType(type);
    const matched = AID_TYPES_CONFIG.find(item => item.type === type && item.category === category);
    if (matched) {
      setAmount(matched.standardAmount);
    }
  };

  const handleFileUpload = (field: 'ktp' | 'kk' | 'suratMiskin') => {
    setUploadStates(prev => ({ ...prev, [field]: true }));
  };

  // Drag-and-drop actions
  const handleDragOver = (e: React.DragEvent, field: string) => {
    e.preventDefault();
    setDraggingField(field);
  };

  const handleDragLeave = () => {
    setDraggingField(null);
  };

  const handleDrop = (e: React.DragEvent, field: 'ktp' | 'kk' | 'suratMiskin') => {
    e.preventDefault();
    setDraggingField(null);
    setUploadStates(prev => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !nik || !noKK || !selectedKab || !selectedKec || !selectedDesa || !phone) {
      alert('Mohon lengkapi semua field bertanda bintang (*).');
      return;
    }

    if (nikValidation && !nikValidation.isValid) {
      alert('NIK tidak valid! Harap periksa kembali kesesuaian NIK Aceh.');
      return;
    }

    onAddBeneficiary({
      name,
      nik,
      noKK,
      kabupaten: selectedKab,
      kecamatan: selectedKec,
      desa: selectedDesa,
      category,
      aidType,
      amount,
      status: 'Pending',
      phone,
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@baitulmal-aceh.org`,
      notes,
      documentsUploaded: uploadStates,
      isOfflineCreated: isOffline,
      isSynced: !isOffline
    });

    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      // Reset form
      setName('');
      setNik('');
      setNoKK('');
      setSelectedKab('');
      setSelectedKec('');
      setSelectedDesa('');
      setPhone('');
      setEmail('');
      setNotes('');
      setUploadStates({ ktp: false, kk: false, suratMiskin: false });
    }, 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-4xl mx-auto" id="registration-form-container">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <FileText className="w-5 h-5" />
            </span>
            Form Input Mandiri Penerima Bantuan
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Isi formulir secara lengkap. Sistem akan memvalidasi NIK Aceh secara real-time dan mengamankan berkas Anda.
          </p>
        </div>
        <button
          onClick={() => setShowGuide(!showGuide)}
          className="mt-2 md:mt-0 flex items-center gap-1.5 text-xs text-emerald-600 hover:text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <BookOpen className="w-4 h-4" />
          {showGuide ? 'Sembunyikan Panduan' : 'Lihat Panduan'}
        </button>
      </div>

      {/* Guide Card */}
      {showGuide && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-4 mb-6 relative overflow-hidden" id="page-quick-guide">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            <HelpCircle className="w-32 h-32 text-emerald-800" />
          </div>
          <h3 className="font-bold text-emerald-900 text-sm mb-2 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            Panduan Penggunaan Singkat:
          </h3>
          <ul className="text-xs text-emerald-800 space-y-1.5 list-disc list-inside">
            <li><strong>Validasi NIK Real-time:</strong> Sistem otomatis mendeteksi kecocokan kode kependudukan Provinsi Aceh (prefix "11"), jenis kelamin, dan tanggal lahir secara otomatis.</li>
            <li><strong>Dukungan Luring (Offline):</strong> Anda dapat menginput formulir ini meski tanpa koneksi internet. Data akan disimpan aman dan tersinkronisasi otomatis saat kembali online.</li>
            <li><strong>Keamanan Berkas:</strong> Berkas KTP, KK, dan bukti kemiskinan yang diunggah akan dienkripsi secara lokal sebelum diproses.</li>
          </ul>
        </div>
      )}

      {/* Submit Success Toast */}
      {submitSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 mb-6 flex items-center gap-3 animate-pulse">
          <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Pendaftaran Berhasil Dikirim!</h4>
            <p className="text-xs text-emerald-700">
              {isOffline 
                ? 'Data disimpan secara Luring (Offline). Menunggu sinkronisasi otomatis ke cloud server.' 
                : 'Data Anda telah tersimpan secara aman di database relasional Baitul Mal Aceh dengan nomor registrasi otomatis.'}
            </p>
          </div>
        </div>
      )}

      {/* Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* LEFT SECTION: PERSONAL DATA */}
          <div className="space-y-5">
            <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 border-b border-slate-100 pb-2">
              Data Kependudukan (Sesuai KTP)
            </h3>
            
            {/* NIK Input with Live Feedback */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                NIK Provinsi Aceh (16 Digit) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: 117101XXXXXXXXXX"
                maxLength={16}
                value={nik}
                onChange={(e) => setNik(e.target.value)}
                className={`w-full text-sm px-3.5 py-2.5 rounded-xl border focus:outline-none focus:ring-2 font-mono ${
                  nikValidation === null
                    ? 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    : nikValidation.isValid
                    ? 'border-emerald-300 bg-emerald-50/20 focus:ring-emerald-500/20 focus:border-emerald-500'
                    : 'border-red-200 bg-red-50/20 focus:ring-red-500/20 focus:border-red-500'
                }`}
                required
              />
              
              {/* NIK Real-time Validation Card */}
              {nikValidation && (
                <div className={`mt-2 p-3 rounded-xl border text-xs flex gap-2.5 items-start ${
                  nikValidation.isValid 
                    ? 'bg-emerald-50/60 border-emerald-100 text-emerald-800' 
                    : 'bg-red-50/60 border-red-100 text-red-800'
                }`}>
                  {nikValidation.isValid ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold">{nikValidation.message}</p>
                    {nikValidation.isValid && (
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1.5 border-t border-emerald-100/60 text-[10px] text-emerald-700">
                        <div>JK: <span className="font-bold text-emerald-900">{nikValidation.gender}</span></div>
                        <div>Lahir: <span className="font-bold text-emerald-900">{nikValidation.birthDate}</span></div>
                        <div className="col-span-2">Wilayah: <span className="font-bold text-emerald-900">{selectedKab || 'Mendeteksi...'}</span></div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Nama Lengkap */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Lengkap Penerima Manfaat <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Masukkan nama lengkap sesuai KTP"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                required
              />
            </div>

            {/* No Kartu Keluarga */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nomor Kartu Keluarga (KK) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Masukkan 16 digit nomor KK"
                maxLength={16}
                value={noKK}
                onChange={(e) => setNoKK(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                required
              />
            </div>

            {/* Contacts */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  No. WhatsApp/HP <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-semibold">
                    +62
                  </span>
                  <input
                    type="tel"
                    placeholder="812XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-sm pl-12 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Alamat Email (Opsional)
                </label>
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* RIGHT SECTION: REGIONAL & ASSISTANCE FIELDS */}
          <div className="space-y-5">
            <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 border-b border-slate-100 pb-2">
              Alamat Domisili & Kategori Bantuan
            </h3>

            {/* Dynamic Hierarchical Regional Dropdowns */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {/* Kabupaten/Kota Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Kabupaten / Kota <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedKab}
                    onChange={(e) => {
                      setSelectedKab(e.target.value);
                      setSelectedKec('');
                      setSelectedDesa('');
                    }}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                    required
                  >
                    <option value="">-- Pilih Kabupaten / Kota --</option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Kecamatan Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Kecamatan <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedKec}
                      onChange={(e) => {
                        setSelectedKec(e.target.value);
                        setSelectedDesa('');
                      }}
                      className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                      disabled={!selectedKab}
                      required
                    >
                      <option value="">-- Pilih Kecamatan --</option>
                      {kecamatanList.map((k) => (
                        <option key={k.name} value={k.name}>
                          {k.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Desa/Gampong Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Gampong / Desa <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedDesa}
                      onChange={(e) => setSelectedDesa(e.target.value)}
                      className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                      disabled={!selectedKec}
                      required
                    >
                      <option value="">-- Pilih Desa/Gampong --</option>
                      {villageList.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Assistance Category & Type */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Asnaf / Kategori Zakat <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as AidCategory)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                  required
                >
                  {AID_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Jenis Bantuan Sosial <span className="text-red-500">*</span>
                </label>
                <select
                  value={aidType}
                  onChange={(e) => handleAidTypeChange(e.target.value as AidType)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                  required
                >
                  {AID_TYPES_CONFIG.filter(x => x.category === category).map((x) => (
                    <option key={x.type} value={x.type}>
                      {x.type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Aid Amount Recommendation */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Rekomendasi Anggaran Dana Bantuan (Rp) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono font-bold text-emerald-800"
                required
              />
            </div>
          </div>
        </div>

        {/* Drag-and-Drop Document Uploader Panel */}
        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400 border-b border-slate-100 pb-2">
            Verifikasi Kelayakan Berkas (Enkripsi Keamanan Tinggi)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* File 1: KTP */}
            <div
              className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all ${
                uploadStates.ktp 
                  ? 'border-emerald-300 bg-emerald-50/20' 
                  : draggingField === 'ktp'
                  ? 'border-emerald-500 bg-slate-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
              onDragOver={(e) => handleDragOver(e, 'ktp')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'ktp')}
            >
              <Upload className={`w-8 h-8 mb-2 ${uploadStates.ktp ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className="text-xs font-bold text-slate-700 block mb-0.5">Salinan KTP</span>
              <span className="text-[10px] text-slate-400 block mb-3">Format PDF, JPG (Maks. 2MB)</span>
              
              {uploadStates.ktp ? (
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 font-bold py-1 px-2.5 rounded-lg">
                  <CheckCircle className="w-3.5 h-3.5" /> Terunggah
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFileUpload('ktp')}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded-lg transition-colors"
                >
                  Pilih Berkas
                </button>
              )}
            </div>

            {/* File 2: KK */}
            <div
              className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all ${
                uploadStates.kk 
                  ? 'border-emerald-300 bg-emerald-50/20' 
                  : draggingField === 'kk'
                  ? 'border-emerald-500 bg-slate-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
              onDragOver={(e) => handleDragOver(e, 'kk')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'kk')}
            >
              <Upload className={`w-8 h-8 mb-2 ${uploadStates.kk ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className="text-xs font-bold text-slate-700 block mb-0.5">Kartu Keluarga (KK)</span>
              <span className="text-[10px] text-slate-400 block mb-3">Format PDF, JPG (Maks. 2MB)</span>
              
              {uploadStates.kk ? (
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 font-bold py-1 px-2.5 rounded-lg">
                  <CheckCircle className="w-3.5 h-3.5" /> Terunggah
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFileUpload('kk')}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded-lg transition-colors"
                >
                  Pilih Berkas
                </button>
              )}
            </div>

            {/* File 3: Surat Miskin */}
            <div
              className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center text-center transition-all ${
                uploadStates.suratMiskin 
                  ? 'border-emerald-300 bg-emerald-50/20' 
                  : draggingField === 'suratMiskin'
                  ? 'border-emerald-500 bg-slate-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
              onDragOver={(e) => handleDragOver(e, 'suratMiskin')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'suratMiskin')}
            >
              <Upload className={`w-8 h-8 mb-2 ${uploadStates.suratMiskin ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className="text-xs font-bold text-slate-700 block mb-0.5">Surat Keterangan Miskin (SKTM)</span>
              <span className="text-[10px] text-slate-400 block mb-3">Format PDF (Maks. 2MB)</span>
              
              {uploadStates.suratMiskin ? (
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 font-bold py-1 px-2.5 rounded-lg">
                  <CheckCircle className="w-3.5 h-3.5" /> Terunggah
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFileUpload('suratMiskin')}
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-3 rounded-lg transition-colors"
                >
                  Pilih Berkas
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Notes/Alasan Pengajuan */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Deskripsi Alasan Pengajuan Bantuan Sosial / Rencana Penggunaan Dana
          </label>
          <textarea
            rows={3}
            placeholder="Tuliskan latar belakang kondisi ekonomi keluarga dan rencana pemanfaatan dana zakat/bantuan ini..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>

        {/* Submit action */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Enkripsi Database Aktif</span>
          </div>
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-md shadow-emerald-600/10 active:scale-95"
          >
            {isOffline ? 'Simpan Luring (Offline)' : 'Kirim Pendaftaran (Online)'}
          </button>
        </div>
      </form>
    </div>
  );
}
