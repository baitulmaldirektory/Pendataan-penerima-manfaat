/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { NotificationLog, Beneficiary } from '../types';
import { 
  MessageSquare, Send, Mail, CheckCircle, 
  Eye, RefreshCw, Smartphone, PhoneCall, HelpCircle, ArrowRight 
} from 'lucide-react';

interface NotificationSimulatorProps {
  logs: NotificationLog[];
  beneficiaries: Beneficiary[];
  onSendManualNotification: (beneficiaryId: string, type: 'sms' | 'whatsapp' | 'email') => void;
}

export default function NotificationSimulator({
  logs,
  beneficiaries,
  onSendManualNotification,
}: NotificationSimulatorProps) {
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [targetBeneficiaryId, setTargetBeneficiaryId] = useState('');
  const [targetType, setTargetType] = useState<'sms' | 'whatsapp' | 'email'>('whatsapp');

  const activeLog = logs.find(l => l.id === selectedLogId) || (logs.length > 0 ? logs[0] : null);

  const handleSendTest = () => {
    if (!targetBeneficiaryId) {
      alert('Pilih penerima manfaat terlebih dahulu.');
      return;
    }
    onSendManualNotification(targetBeneficiaryId, targetType);
    alert(`Notifikasi simulasi (${targetType.toUpperCase()}) sukses dikirim.`);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm" id="notifications-panel">
      <div className="flex items-center gap-2 mb-4">
        <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
          <MessageSquare className="w-5 h-5" />
        </span>
        <h2 className="text-lg font-bold text-slate-800">Sistem Notifikasi Otomatis Penyaluran</h2>
      </div>
      <p className="text-xs text-slate-500 mb-6">
        Saat status bantuan diubah menjadi <span className="font-bold text-emerald-600">"Disalurkan"</span> oleh Amil, sistem secara otomatis merumuskan berkas pesan terenkripsi dan menembakkannya ke nomor WhatsApp, SMS, dan Email penerima secara instan.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: LIST OF NOTIFICATIONS (7 cols) */}
        <div className="lg:col-span-7 flex flex-col h-[460px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <h3 className="text-xs uppercase tracking-wider font-bold text-slate-400">Pusat Log Pengiriman Pesan</h3>
            <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full">
              {logs.length} Notifikasi Terkirim
            </span>
          </div>

          {/* Quick manual sender for testing */}
          <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 mb-4 grid grid-cols-1 md:grid-cols-3 gap-2.5 items-end">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 mb-1">Simulasikan Kirim Notifikasi Manual:</label>
              <select
                value={targetBeneficiaryId}
                onChange={(e) => setTargetBeneficiaryId(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-white"
              >
                <option value="">-- Pilih Penerima --</option>
                {beneficiaries.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.id})</option>
                ))}
              </select>
            </div>
            
            <div className="flex gap-1.5 justify-end">
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value as any)}
                className="text-xs p-2 rounded-lg border border-slate-200 bg-white"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS</option>
                <option value="email">Email</option>
              </select>
              <button
                onClick={handleSendTest}
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                title="Kirim Pesan"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Table list scrollable */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {logs.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <MessageSquare className="w-12 h-12 mx-auto opacity-10 mb-2" />
                <p className="text-xs">Belum ada notifikasi otomatis yang terkirim.</p>
                <p className="text-[10px]">Ubah status penerima di tabel ke "Disalurkan" untuk menguji pengiriman.</p>
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  onClick={() => setSelectedLogId(log.id)}
                  className={`p-3 rounded-xl border text-xs text-left transition-all cursor-pointer flex justify-between items-start ${
                    activeLog?.id === log.id 
                      ? 'border-emerald-500 bg-emerald-50/30 ring-1 ring-emerald-500/20' 
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-flex items-center justify-center p-1 rounded ${
                        log.type === 'whatsapp' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : log.type === 'sms' 
                          ? 'bg-sky-100 text-sky-800' 
                          : 'bg-indigo-100 text-indigo-800'
                      }`}>
                        {log.type === 'whatsapp' ? 'WA' : log.type.toUpperCase()}
                      </span>
                      <span className="font-bold text-slate-800">{log.beneficiaryName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({log.beneficiaryId})</span>
                    </div>
                    <p className="text-slate-500 text-[11px] line-clamp-1">{log.message}</p>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.sentAt).toLocaleTimeString('id-ID')} - {new Date(log.sentAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Sukses
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: SMARTPHONE PREVIEW MOCKUP (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center" id="phone-preview-mockup">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold mb-3 uppercase">
            <Smartphone className="w-4 h-4 text-emerald-600" />
            Pratinjau Smartphone Penerima
          </div>

          {activeLog ? (
            <div className="w-[280px] h-[440px] border-[8px] border-slate-800 rounded-[32px] bg-slate-900 shadow-xl relative overflow-hidden flex flex-col text-slate-100">
              {/* Speaker & camera slot */}
              <div className="absolute top-0 inset-x-0 h-4 flex justify-center items-center z-20">
                <div className="w-16 h-3.5 bg-slate-800 rounded-b-xl" />
              </div>

              {/* Status Bar */}
              <div className="h-6 pt-1.5 px-6 flex justify-between text-[8px] font-bold text-slate-300 bg-slate-950 z-10 shrink-0">
                <span>09:45</span>
                <div className="flex gap-1 items-center">
                  <span>LTE</span>
                  <div className="w-3 h-1.5 bg-slate-300 rounded-xs" />
                </div>
              </div>

              {/* App/Chat Header based on type */}
              <div className={`p-3 pt-4 flex items-center gap-2 border-b text-left shrink-0 ${
                activeLog.type === 'whatsapp' 
                  ? 'bg-emerald-850 border-emerald-900' 
                  : activeLog.type === 'sms' 
                  ? 'bg-slate-950 border-slate-900' 
                  : 'bg-indigo-950 border-indigo-900'
              }`}>
                <div className="w-7 h-7 bg-white/10 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                  BMA
                </div>
                <div>
                  <h4 className="text-[10px] font-bold leading-tight">Baitul Mal Aceh</h4>
                  <p className="text-[7px] text-emerald-200">Verifikasi Resmi & Akuntabel</p>
                </div>
              </div>

              {/* Message Content Container */}
              <div className="flex-1 bg-slate-950 p-3 overflow-y-auto flex flex-col justify-end text-[10px] leading-relaxed">
                
                {/* Chat Bubble representing recipient message */}
                <div className={`p-3 rounded-2xl max-w-[90%] text-left shadow-md ${
                  activeLog.type === 'whatsapp' 
                    ? 'bg-emerald-900 text-emerald-50 rounded-br-none self-end' 
                    : activeLog.type === 'sms' 
                    ? 'bg-slate-800 text-slate-100 rounded-bl-none self-start' 
                    : 'bg-indigo-900 text-indigo-50 rounded-br-none self-end'
                }`}>
                  <p className="font-sans whitespace-pre-line">{activeLog.message}</p>
                  <span className="text-[7px] text-slate-400 block text-right mt-1 font-mono">Terkirim</span>
                </div>

              </div>

              {/* Phone Footer Home Bar */}
              <div className="h-4 bg-slate-950 flex justify-center items-center shrink-0">
                <div className="w-20 h-1 bg-slate-700 rounded-full" />
              </div>

            </div>
          ) : (
            <div className="w-[280px] h-[440px] border-4 border-dashed border-slate-200 rounded-[32px] flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Smartphone className="w-12 h-12 opacity-10 mb-2" />
              <p className="text-xs">Pilih salah satu log di samping untuk melihat tampilan pesan di smartphone.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
