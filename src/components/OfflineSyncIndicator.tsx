/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle, Database, ServerCrash, ArrowUpRight } from 'lucide-react';

interface OfflineSyncIndicatorProps {
  isOffline: boolean;
  onToggleOffline: () => void;
  offlineQueueCount: number;
  onTriggerSync: () => void;
}

export default function OfflineSyncIndicator({
  isOffline,
  onToggleOffline,
  offlineQueueCount,
  onTriggerSync,
}: OfflineSyncIndicatorProps) {
  const [syncing, setSyncing] = useState(false);
  const [syncStep, setSyncStep] = useState(0);
  const [syncProgress, setSyncProgress] = useState(0);

  const syncStepsText = [
    'Menginisialisasi jabat tangan aman (SSL Handshake)...',
    'Membuka kunci berkas terenkripsi lokal...',
    'Memvalidasi ulang data NIK di database kependudukan Aceh...',
    'Mengunggah berkas terlampir ke penyimpanan awan...',
    'Sinkronisasi relasional tabel penerima Baitul Mal...',
    'Mengirim antrean notifikasi otomatis (SMS/WhatsApp)...',
    'Sinkronisasi selesai! Status database diperbarui.'
  ];

  // Auto-sync effect when toggled back online and queue has items
  useEffect(() => {
    if (!isOffline && offlineQueueCount > 0) {
      handleStartSync();
    }
  }, [isOffline]);

  const handleStartSync = () => {
    if (offlineQueueCount === 0) return;
    setSyncing(true);
    setSyncStep(0);
    setSyncProgress(5);

    // Simulated multi-stage sync progress bar
    const interval = setInterval(() => {
      setSyncProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 15) + 5;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onTriggerSync();
            setSyncing(false);
            setSyncStep(0);
            setSyncProgress(0);
          }, 800);
          return 100;
        }
        
        // Advance step text based on progress
        const step = Math.min(
          syncStepsText.length - 1,
          Math.floor((next / 100) * syncStepsText.length)
        );
        setSyncStep(step);
        return next;
      });
    }, 450);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm" id="connectivity-sync-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Connection status indicator */}
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${isOffline ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
            {isOffline ? (
              <WifiOff className="w-5 h-5 animate-pulse" />
            ) : (
              <Wifi className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-slate-800 text-sm">Status Sinkronisasi Sistem</h4>
              <span className={`w-2 h-2 rounded-full ${isOffline ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`} />
            </div>
            <p className="text-xs text-slate-500">
              {isOffline 
                ? 'Mode Luring (Offline). Input disimpan dalam cache enkripsi lokal.' 
                : 'Terhubung ke Database Awan Baitul Mal (Daring).'}
            </p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Offline/Online toggle for user demo purposes */}
          <button
            onClick={onToggleOffline}
            className={`text-xs font-bold py-2 px-3.5 rounded-xl border transition-all cursor-pointer ${
              isOffline 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
            }`}
          >
            {isOffline ? 'Aktifkan Mode Daring (Online)' : 'Simulasikan Mode Luring (Offline)'}
          </button>

          {/* Sync Trigger button */}
          {offlineQueueCount > 0 && (
            <button
              onClick={handleStartSync}
              disabled={isOffline || syncing}
              className={`flex items-center gap-1.5 text-xs font-bold py-2 px-3.5 rounded-xl text-white transition-all cursor-pointer ${
                isOffline || syncing
                  ? 'bg-slate-300 border-slate-200 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/10 active:scale-95'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sinkronisasikan ({offlineQueueCount})
            </button>
          )}
        </div>

      </div>

      {/* Queue Info */}
      {offlineQueueCount > 0 && (
        <div className="mt-4 p-3 bg-amber-50/60 border border-amber-100 rounded-xl flex items-center justify-between text-xs text-amber-800">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-600" />
            <span>Terdapat <strong>{offlineQueueCount} data baru</strong> dalam antrean luring lokal yang belum tersimpan di cloud.</span>
          </div>
          {isOffline && (
            <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
              Menunggu Jaringan <ArrowUpRight className="w-3 h-3" />
            </span>
          )}
        </div>
      )}

      {/* SYNCHRONIZING SCREEN OVERLAY */}
      {syncing && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-100 shadow-2xl text-center space-y-6">
            <div className="relative w-16 h-16 mx-auto bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
              <RefreshCw className="w-8 h-8 animate-spin" />
              <div className="absolute inset-0 border-2 border-emerald-500 rounded-full animate-ping opacity-35" />
            </div>

            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-900 text-lg">Mengunggah Data Penerima</h3>
              <p className="text-xs text-slate-500">
                Menyinkronkan data pendaftaran luring Baitul Mal Aceh ke cloud database terenkripsi...
              </p>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>{syncProgress}% Terkompresi</span>
                <span>Langkah {Math.min(syncStepsText.length, Math.floor(syncProgress / (100 / syncStepsText.length)) + 1)} dari {syncStepsText.length}</span>
              </div>
            </div>

            {/* Step text */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-700 font-mono text-left flex gap-2.5 items-center min-h-[48px]">
              <Database className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{syncStepsText[syncStep]}</span>
            </div>

            <p className="text-[10px] text-slate-400">
              Jangan tutup jendela ini. Sistem sedang memastikan integritas enkripsi relasional data kependudukan Aceh.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
