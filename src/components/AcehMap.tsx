/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { AcehDistrict, Beneficiary } from '../types';
import { acehDistricts } from '../data/acehData';
import { MapPin, Info, TrendingUp, Users, Award, Landmark } from 'lucide-react';

interface AcehMapProps {
  beneficiaries: Beneficiary[];
  selectedDistrict: string | null;
  onSelectDistrict: (districtName: string | null) => void;
}

export default function AcehMap({
  beneficiaries,
  selectedDistrict,
  onSelectDistrict,
}: AcehMapProps) {
  const [hoveredDistrict, setHoveredDistrict] = useState<AcehDistrict | null>(null);

  // Calculate statistics per district
  const districtStats = useMemo(() => {
    const stats: {
      [key: string]: {
        count: number;
        totalAmount: number;
        disbursedCount: number;
        pendingCount: number;
      };
    } = {};

    // Initialize all districts
    acehDistricts.forEach((d) => {
      stats[d.name] = {
        count: 0,
        totalAmount: 0,
        disbursedCount: 0,
        pendingCount: 0,
      };
    });

    // Populate data
    beneficiaries.forEach((b) => {
      if (stats[b.kabupaten]) {
        stats[b.kabupaten].count += 1;
        stats[b.kabupaten].totalAmount += b.status !== 'Ditolak' ? b.amount : 0;
        if (b.status === 'Disalurkan') {
          stats[b.kabupaten].disbursedCount += 1;
        } else if (b.status === 'Pending') {
          stats[b.kabupaten].pendingCount += 1;
        }
      }
    });

    return stats;
  }, [beneficiaries]);

  // Max count to normalize heat colors
  const maxBeneficiaryCount = useMemo(() => {
    const counts = Object.values(districtStats).map((s: any) => s.count);
    return Math.max(...counts, 1);
  }, [districtStats]);

  // Get heat color for a district node
  const getDistrictColor = (districtName: string, isSelected: boolean) => {
    const count = districtStats[districtName]?.count || 0;
    if (isSelected) {
      return 'fill-emerald-600 stroke-emerald-200 stroke-[3px] shadow-lg shadow-emerald-500/50';
    }
    if (count === 0) {
      return 'fill-slate-100 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700 hover:fill-slate-200';
    }
    
    // Gradient heat map of green/emerald for Baitul Mal distribution
    const ratio = count / maxBeneficiaryCount;
    if (ratio > 0.75) return 'fill-emerald-500 stroke-emerald-600 hover:fill-emerald-400';
    if (ratio > 0.5) return 'fill-teal-500 stroke-teal-600 hover:fill-teal-400';
    if (ratio > 0.25) return 'fill-cyan-500 stroke-cyan-600 hover:fill-cyan-400';
    return 'fill-sky-400 stroke-sky-500 hover:fill-sky-300';
  };

  const totalAcehFunds = useMemo(() => {
    return beneficiaries
      .filter(b => b.status === 'Disalurkan')
      .reduce((sum, b) => sum + b.amount, 0);
  }, [beneficiaries]);

  const totalRegistered = beneficiaries.length;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col h-full" id="aceh-map-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Landmark className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-800">Visualisasi Peta Sebaran Aceh</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Klik wilayah kabupaten/kota pada peta kependudukan untuk menyaring data distribusi bantuan sosial Baitul Mal.
          </p>
        </div>
        
        {/* Quick Legend */}
        <div className="flex flex-wrap gap-3 items-center text-xs text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100">
          <span className="font-semibold text-slate-500">Kepadatan:</span>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-slate-100 border border-slate-300 rounded" />
            <span>0</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-sky-400 border border-sky-500 rounded" />
            <span>Rendah</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-cyan-500 border border-cyan-600 rounded" />
            <span>Sedang</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-emerald-500 border border-emerald-600 rounded" />
            <span>Tinggi</span>
          </div>
        </div>
      </div>

      {/* Guide Info */}
      <div className="bg-teal-50/60 border border-teal-100 rounded-xl p-3 text-xs text-teal-800 flex gap-2 items-start mb-6">
        <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Panduan Peta:</span> Klik salah satu wilayah di peta untuk meneliti kecamatan & gampong/desa penerima manfaat. Klik di luar lingkaran/wilayah peta untuk mereset filter wilayah.
        </div>
      </div>

      {/* Main Map Visual Block */}
      <div className="relative flex-1 min-h-[380px] bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center p-4">
        {/* Abstract Coastline Background Graphic of Aceh Province */}
        <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="absolute top-4 left-4 bg-slate-800/80 backdrop-blur border border-slate-700 rounded-xl p-3 text-white max-w-[180px]">
          <span className="text-[10px] text-slate-400 block uppercase font-mono tracking-wider">Provinsi</span>
          <span className="font-bold text-sm block tracking-wide">Aceh Darussalam</span>
          <div className="mt-2 pt-2 border-t border-slate-700 text-xs flex flex-col gap-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Penerima:</span>
              <span className="font-mono font-bold text-emerald-400">{totalRegistered}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Dana Cair:</span>
              <span className="font-mono font-bold text-sky-400">Rp {(totalAcehFunds / 1e6).toFixed(1)}M</span>
            </div>
          </div>
        </div>

        {/* Selected District Overlay indicator */}
        {selectedDistrict && (
          <div className="absolute top-4 right-4 bg-emerald-950/90 border border-emerald-500/30 rounded-xl p-3 text-emerald-200 text-xs">
            <div className="flex items-center gap-1.5 font-bold mb-1 text-emerald-300">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Filter Wilayah Aktif:</span>
            </div>
            <p className="font-semibold text-white text-sm">{selectedDistrict}</p>
            <button 
              onClick={() => onSelectDistrict(null)}
              className="mt-2 text-[10px] bg-emerald-800 hover:bg-emerald-700 text-white font-semibold py-1 px-2 rounded-lg transition-colors w-full"
            >
              Hapus Filter Peta
            </button>
          </div>
        )}

        {/* SVG Map Canvas */}
        <svg 
          viewBox="0 0 600 520" 
          className="w-full h-full max-w-[550px] max-h-[480px] drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] cursor-default select-none"
        >
          {/* Animated Connecting Lines representing administrative integration network */}
          <g opacity="0.15" stroke="#0ea5e9" strokeWidth="1.2" strokeDasharray="4 2">
            {acehDistricts.map((d, index) => {
              // Connect every district to adjacent or to Banda Aceh center
              if (index === 0) return null;
              const parent = acehDistricts[0];
              return (
                <line 
                  key={`line-${d.id}`} 
                  x1={parent.svgX} 
                  y1={parent.svgY} 
                  x2={d.svgX} 
                  y2={d.svgY} 
                />
              );
            })}
          </g>

          {/* District Nodes / Regions */}
          {acehDistricts.map((district) => {
            const isSelected = selectedDistrict === district.name;
            const stats = districtStats[district.name] || { count: 0, totalAmount: 0 };
            
            // Adjust radius based on data count
            const baseRadius = district.type === 'Kota' ? 12 : 22;
            const sizeMultiplier = Math.min(1.5, 1 + (stats.count / (maxBeneficiaryCount || 1)) * 0.5);
            const radius = baseRadius * sizeMultiplier;

            return (
              <g 
                key={district.id}
                transform={`translate(${district.svgX}, ${district.svgY})`}
                className="cursor-pointer group"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDistrict(isSelected ? null : district.name);
                }}
                onMouseEnter={() => setHoveredDistrict(district)}
                onMouseLeave={() => setHoveredDistrict(null)}
              >
                {/* Pulse wave animation for highly active distribution districts */}
                {stats.count > 0 && (
                  <circle 
                    r={radius + 8} 
                    className="fill-none stroke-emerald-400/40 stroke-2 animate-ping"
                    style={{ animationDuration: '3s' }}
                  />
                )}

                {/* Main District Node Shape */}
                <circle 
                  r={radius} 
                  className={`transition-all duration-300 ${getDistrictColor(district.name, isSelected)}`}
                />

                {/* Subtle outer ring */}
                <circle 
                  r={radius + 2} 
                  className="fill-none stroke-slate-700/50 group-hover:stroke-slate-400/50 transition-all duration-200"
                />

                {/* District Label Text or Abbreviation inside circle */}
                <text 
                  textAnchor="middle" 
                  dy=".3em" 
                  className="fill-slate-900 font-bold text-[8px] tracking-tight group-hover:scale-110 transition-transform pointer-events-none font-sans"
                >
                  {district.name.replace('Kabupaten ', '').replace('Kota ', '').substring(0, 5)}
                </text>

                {/* Count indicator Badge */}
                {stats.count > 0 && (
                  <g transform={`translate(${radius - 4}, -${radius - 4})`}>
                    <circle r="8" className="fill-red-500 stroke-slate-900 stroke-1" />
                    <text 
                      textAnchor="middle" 
                      dy=".3em" 
                      className="fill-white font-mono font-bold text-[7px]"
                    >
                      {stats.count}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip - Floating Box */}
        {hoveredDistrict && (
          <div 
            className="absolute bg-slate-950/95 border border-slate-700 text-white rounded-xl p-3 shadow-2xl pointer-events-none z-50 min-w-[220px]"
            style={{
              left: `${Math.min(340, hoveredDistrict.svgX + 20)}px`,
              top: `${Math.min(320, hoveredDistrict.svgY - 40)}px`,
            }}
          >
            <div className="flex justify-between items-start border-b border-slate-800 pb-2 mb-2">
              <div>
                <span className="text-[9px] bg-slate-800 text-slate-300 font-mono py-0.5 px-1.5 rounded-md uppercase">
                  {hoveredDistrict.type} • Kode {hoveredDistrict.id}
                </span>
                <h4 className="font-bold text-xs text-white mt-1">{hoveredDistrict.name}</h4>
              </div>
            </div>

            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>Penerima Manfaat:</span>
                <span className="font-bold text-white font-mono">{districtStats[hoveredDistrict.name]?.count || 0} KK</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Bantuan Terverifikasi:</span>
                <span className="font-bold text-emerald-400 font-mono">
                  Rp {((districtStats[hoveredDistrict.name]?.totalAmount || 0)).toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Disalurkan (Tuntas):</span>
                <span className="font-bold text-teal-300 font-mono">
                  {districtStats[hoveredDistrict.name]?.disbursedCount || 0} KK
                </span>
              </div>
              <div className="pt-2 border-t border-slate-900 flex flex-wrap gap-1">
                <span className="text-[9px] text-slate-500">Kecamatan: {hoveredDistrict.kecamatan.length}</span>
                <span className="text-[9px] text-slate-500">•</span>
                <span className="text-[9px] text-slate-500">
                  Desa: {hoveredDistrict.kecamatan.reduce((acc, k) => acc + k.villages.length, 0)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Selected District statistics */}
      {selectedDistrict && (
        <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-lg">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-emerald-950 text-sm">{selectedDistrict}</h3>
              <p className="text-xs text-emerald-800">
                Menyaring {districtStats[selectedDistrict]?.count || 0} dari total {totalRegistered} penerima bantuan Baitul Mal.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-right">
              <span className="text-[10px] text-emerald-700 block uppercase font-semibold">Total Nilai Bantuan</span>
              <span className="text-sm font-bold text-emerald-900 font-mono">
                Rp {(districtStats[selectedDistrict]?.totalAmount || 0).toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
