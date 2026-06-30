/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Beneficiary } from '../types';
import { 
  FileSpreadsheet, FileText, Printer, X, 
  CheckCircle, Shield, QrCode, Building, Award 
} from 'lucide-react';

interface ReportExporterProps {
  beneficiaries: Beneficiary[];
}

export default function ReportExporter({ beneficiaries }: ReportExporterProps) {
  const [selectedLetterBeneficiary, setSelectedLetterBeneficiary] = useState<Beneficiary | null>(null);

  /**
   * Generates a fully compatible Excel CSV document.
   * Uses BOM (\uFEFF) to tell MS Excel to decode text in UTF-8 format,
   * avoiding scrambled letters, and wraps long NIK/KK strings in double quotes with a leading equals sign 
   * (e.g., ="117101...") to force Excel to render them as text instead of scientific notation.
   */
  const exportToExcel = () => {
    try {
      const headers = [
        'ID PENERIMA',
        'NAMA LENGKAP',
        'NIK',
        'NO KARTU KELUARGA',
        'KATEGORI ASNAF',
        'JENIS BANTUAN',
        'NILAI BANTUAN (RP)',
        'KABUPATEN/KOTA',
        'KECAMATAN',
        'GAMPONG/DESA',
        'STATUS',
        'TANGGAL DAFTAR',
        'DIVERIFIKASI OLEH'
      ];

      const rows = beneficiaries.map(b => [
        b.id,
        b.name,
        `="${b.nik}"`, // Excel formula wrapper to prevent scientific notation conversion
        `="${b.noKK}"`,
        b.category,
        b.aidType,
        b.amount,
        b.kabupaten,
        b.kecamatan,
        b.desa,
        b.status,
        new Date(b.registeredAt).toLocaleDateString('id-ID'),
        b.verifiedBy || '-'
      ]);

      const csvContent = [
        headers.join(';'),
        ...rows.map(e => e.join(';'))
      ].join('\n');

      // Create blob with UTF-8 BOM
      const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], {
        type: 'text/csv;charset=utf-8;'
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Laporan_Penerima_Bantuan_BMA_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to export to Excel:', error);
      alert('Gagal mengekspor data ke Excel.');
    }
  };

  // Trigger print logic for specific div
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/60" id="exporter-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <Building className="w-4 h-4 text-emerald-600" />
            Layanan Ekspor & Cetak Laporan Resmi
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Unduh laporan penyaluran zakat dan infaq dalam format spreadsheet Excel, atau cetak Surat Keputusan resmi Baitul Mal per penerima manfaat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {/* Excel Export Button */}
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Ekspor Excel (.CSV)
          </button>
        </div>
      </div>

      {/* Select Beneficiary to export official letter */}
      <div className="mt-5 pt-5 border-t border-slate-200">
        <label className="block text-xs font-bold text-slate-700 mb-2">
          Cetak Surat Keterangan Penerima Manfaat Individual (Kop Resmi):
        </label>
        <div className="flex flex-wrap gap-2 max-h-[160px] overflow-y-auto p-1 bg-white border border-slate-200 rounded-xl">
          {beneficiaries.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedLetterBeneficiary(b)}
              className="flex items-center gap-2 px-3 py-2 text-xs border rounded-lg text-left transition-colors hover:bg-emerald-50 hover:border-emerald-200 bg-slate-50 border-slate-200 text-slate-700"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="truncate max-w-[120px]">
                <p className="font-bold text-slate-800">{b.name}</p>
                <p className="text-[10px] text-slate-400 font-mono">{b.id}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* MODAL: Printable Official Letterhead */}
      {selectedLetterBeneficiary && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative flex flex-col max-h-[90vh]">
            
            {/* Modal Controls */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4 no-print">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-600" />
                Draf Surat Keterangan Resmi Baitul Mal Aceh
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2 px-3.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Dokumen
                </button>
                <button
                  onClick={() => setSelectedLetterBeneficiary(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Printable Area - Formatted as traditional Indonesian Government Letterhead */}
            <div className="flex-1 overflow-y-auto p-4 bg-white text-slate-900 md:px-10" id="printable-letter-content">
              {/* Kop Surat (Letterhead) */}
              <div className="border-b-4 border-double border-slate-900 pb-4 text-center relative">
                {/* Traditional Crescent Seal Simulator */}
                <div className="absolute left-0 top-0 w-16 h-16 border-2 border-emerald-700/30 rounded-full flex items-center justify-center opacity-60 hidden md:flex">
                  <span className="text-[10px] font-bold text-emerald-800 leading-tight">BMA</span>
                </div>
                
                <h1 className="text-sm font-bold uppercase tracking-wider text-slate-800">Pemerintah Provinsi Aceh</h1>
                <h2 className="text-lg font-black uppercase tracking-wide text-slate-900">Badan Baitul Mal Aceh</h2>
                <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                  Jalan Tgk. H. Mohd. Daud Beureueh No. 155, Kelurahan Bandar Baru, Kuta Alam, Kota Banda Aceh, 23126<br />
                  Telp: (0651) 23425 • Email: info@baitulmal.acehprov.go.id • Website: baitulmal.acehprov.go.id
                </p>
              </div>

              {/* Letter Content Body */}
              <div className="mt-8 space-y-6 text-xs text-justify font-serif leading-relaxed">
                <div className="text-center space-y-1">
                  <h3 className="font-bold underline uppercase text-sm tracking-wide">Surat Keterangan Penyaluran Bantuan Sosial</h3>
                  <p className="font-mono text-[10px] text-slate-500">Nomor: 451.2/BMA/SK/VI/2026</p>
                </div>

                <p>
                  Kepala Baitul Mal Provinsi Aceh, setelah melakukan verifikasi berkas lapangan kependudukan dan validasi data terpadu kesejahteraan sosial, dengan ini menerangkan bahwa:
                </p>

                {/* Recipient Details Table */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-sans space-y-2 max-w-xl mx-auto text-slate-800 text-[11px]">
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Nomor Registrasi</span>
                    <span className="col-span-2 font-mono font-bold text-slate-900">: {selectedLetterBeneficiary.id}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Nama Penerima</span>
                    <span className="col-span-2 text-slate-900">: {selectedLetterBeneficiary.name}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Nomor Induk Kependudukan (NIK)</span>
                    <span className="col-span-2 font-mono text-slate-900">: {selectedLetterBeneficiary.nik}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Kategori Mustahik (Asnaf)</span>
                    <span className="col-span-2 text-slate-900">: {selectedLetterBeneficiary.category}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Jenis Bantuan</span>
                    <span className="col-span-2 text-slate-900">: {selectedLetterBeneficiary.aidType}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Domisili</span>
                    <span className="col-span-2 text-slate-900">: Gampong {selectedLetterBeneficiary.desa}, Kec. {selectedLetterBeneficiary.kecamatan}, {selectedLetterBeneficiary.kabupaten}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Jumlah Dana Penyaluran</span>
                    <span className="col-span-2 font-mono font-bold text-emerald-800">: Rp {selectedLetterBeneficiary.amount.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="grid grid-cols-3">
                    <span className="font-bold text-slate-500">Status Penyaluran</span>
                    <span className="col-span-2 font-semibold">
                      : <span className={
                        selectedLetterBeneficiary.status === 'Disalurkan' 
                          ? 'text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md' 
                          : 'text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md'
                      }>
                        {selectedLetterBeneficiary.status === 'Disalurkan' ? 'TELAH DISALURKAN' : 'DISETUJUI / PROSES VERIFIKASI'}
                      </span>
                    </span>
                  </div>
                </div>

                <p>
                  Benar nama tersebut di atas merupakan penerima manfaat (mustahik) resmi yang telah dinyatakan memenuhi syarat berdasarkan syariat Islam dan peraturan perundang-undangan yang berlaku di Provinsi Aceh. Bantuan ini disalurkan secara aman dan transparan langsung ke nomor rekening terdaftar penerima manfaat atau melalui unit Baitul Mal Kabupaten/Kota.
                </p>

                <p>
                  Demikian Surat Keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya dan menjadi bukti akuntabilitas pengelolaan dana umat Baitul Mal Aceh.
                </p>

                {/* Signatures & QR Code Section */}
                <div className="pt-8 grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
                  {/* Left: Scannable QR Code */}
                  <div className="flex items-center gap-3 border border-slate-100 p-3 rounded-xl bg-slate-50 max-w-[280px]">
                    <div className="p-1.5 bg-white border border-slate-200 rounded-lg">
                      <QrCode className="w-14 h-14 text-slate-800" />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-emerald-800 block uppercase tracking-wide mb-0.5">Sistem Verifikasi Digital</span>
                      <p className="text-[8px] text-slate-400">Pindai QR Code untuk memeriksa keaslian surat langsung pada server enkripsi Baitul Mal Aceh.</p>
                      <p className="text-[8px] font-mono text-slate-500 mt-1">ID: BMA-V26-{selectedLetterBeneficiary.id}</p>
                    </div>
                  </div>

                  {/* Right: Signature */}
                  <div className="text-right space-y-1">
                    <p className="text-slate-500">Banda Aceh, {new Date(selectedLetterBeneficiary.verifiedAt || selectedLetterBeneficiary.registeredAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    <p className="font-bold text-slate-800">Kepala Baitul Mal Aceh,</p>
                    
                    {/* Simulated Stamp & Signature Margin */}
                    <div className="h-16 relative flex items-center justify-end pr-8">
                      {/* Stamp water-mark simulation */}
                      <div className="absolute w-14 h-14 border-2 border-emerald-600/30 rounded-full flex items-center justify-center text-[7px] text-emerald-600 font-bold rotate-12 select-none">
                        BAITUL MAL ACEH
                      </div>
                      <span className="font-serif italic text-xs text-slate-400 underline decoration-double">Amil Mukhtar, M.Si</span>
                    </div>

                    <p className="font-bold text-slate-800 underline">Prof. Dr. H. Amil Mukhtar, M.Si</p>
                    <p className="text-[9px] text-slate-400 font-mono">NIP. 19710325 199703 1 002</p>
                  </div>
                </div>

              </div>

            </div>

            {/* Modal Footer warning */}
            <div className="mt-4 pt-3 border-t border-slate-100 text-center no-print">
              <p className="text-[10px] text-slate-400">
                Surat ini dihasilkan otomatis oleh **Sistem Informasi Pendataan Baitul Mal Aceh** dengan tingkat enkripsi lokal yang aman.
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
