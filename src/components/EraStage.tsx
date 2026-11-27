import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Lock,
  Sparkles,
  ArrowRight,
  BookOpen,
  X,
  Check,
  Compass,
} from 'lucide-react';
import { EraConfig, HotspotMaterial } from '../data/curriculum';
import { FloatingParticlesCanvas } from './FloatingParticlesCanvas';
import { GuideAvatar } from './GuideAvatar';

interface EraStageProps {
  era: EraConfig;
  readMaterials: string[];
  isChallengeCompleted: boolean;
  eraScore: number;
  hasNextEra: boolean;
  onReadMaterial: (materialId: string) => void;
  onOpenChallenge: () => void;
  onGoNext: () => void;
}

export const EraStage: React.FC<EraStageProps> = ({
  era,
  readMaterials,
  isChallengeCompleted,
  eraScore,
  hasNextEra,
  onReadMaterial,
  onOpenChallenge,
  onGoNext,
}) => {
  const [activeHotspot, setActiveHotspot] = useState<HotspotMaterial | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const readCount = era.hotspots.filter((h) => readMaterials.includes(h.id)).length;
  const totalCount = era.hotspots.length;
  const allRead = readCount === totalCount;

  const handleOpenHotspot = (hotspot: HotspotMaterial) => {
    setActiveHotspot(hotspot);
    onReadMaterial(hotspot.id);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Header Kontekstual Era */}
      <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-cyan-300">
            Misi Penjelajahan <span aria-hidden="true">·</span> Tahun{' '}
            <span className="font-mono tabular-nums">{era.yearLabel}</span>
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{era.fullTitle}</h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-300">{era.subtitle}</p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-400">Materi Terbaca</p>
            <p className="font-mono text-lg font-bold text-white tabular-nums">
              {readCount}/{totalCount}{' '}
              <span className="text-xs font-medium text-emerald-400">
                {allRead ? '· Lengkap' : '· Klik titik pada gambar'}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Panggung Ilustrasi Interaktif dengan Hotspot */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0b152b] shadow-2xl">
        <div className="relative aspect-[16/9] min-h-[290px] w-full overflow-hidden bg-slate-950">
          {!imgFailed ? (
            /* PLACEHOLDER GAMBAR ERA: Ganti era.imageSrc di src/data/curriculum.ts dengan aset lokal Anda */
            <img
              src={era.imageSrc}
              alt={era.imageAlt}
              data-asset-placeholder={era.imagePlaceholderNote}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="animate-ambient-pan h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 p-6 text-center">
              <Compass className="h-12 w-12 text-cyan-400" />
              <p className="mt-3 text-base font-bold text-white">{era.fullTitle}</p>
              <p className="mt-1 font-mono text-xs text-slate-400">{era.imagePlaceholderNote}</p>
            </div>
          )}

          {/* Partikel Cahaya Mengambang (HTML5 Canvas) di atas latar era */}
          <FloatingParticlesCanvas variant={era.id} className="z-[4]" />

          {/* Subtle vignette for pin readability */}
          <div className="pointer-events-none absolute inset-0 z-[5] bg-gradient-to-t from-[#060d1e]/65 via-transparent to-[#060d1e]/25" />

          {/* Pemandu Avatar Mengambang dengan Idle Breathing */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-[8] hidden items-center gap-3 rounded-xl border border-cyan-400/35 bg-slate-950/85 px-3 py-2 backdrop-blur-md sm:flex">
            <GuideAvatar isSpeaking={!allRead} size="sm" />
            <div className="max-w-xs">
              <p className="text-[11px] font-semibold text-cyan-300">Pemandu Waktu</p>
              <p className="text-xs text-slate-200">
                {allRead
                  ? 'Semua materi terbaca! Ayo buka Tantangan Era ini.'
                  : 'Klik titik bercahaya pada gambar untuk membuka materi.'}
              </p>
            </div>
          </div>

          {/* Hotspot Buttons */}
          {era.hotspots.map((hotspot, idx) => {
            const isRead = readMaterials.includes(hotspot.id);
            return (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => handleOpenHotspot(hotspot)}
                style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                className={`hotspot-pin group absolute z-10 flex min-h-[44px] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-xl border px-3 py-2 text-left shadow-xl transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                  isRead
                    ? 'border-emerald-400/80 bg-emerald-950/90 text-emerald-100'
                    : 'border-cyan-300/90 bg-slate-950/90 text-white hover:border-amber-300'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                    isRead ? 'bg-emerald-500 text-slate-950' : 'bg-cyan-400 text-slate-950'
                  }`}
                >
                  {isRead ? <Check className="h-4 w-4 stroke-[2.5]" /> : idx + 1}
                </span>
                <span className="max-w-[140px] truncate text-xs font-bold sm:max-w-[190px] sm:text-sm">
                  {hotspot.title.split('&')[0].trim()}
                </span>
                {isRead && (
                  <span className="hidden text-[11px] font-semibold text-emerald-300 md:inline whitespace-nowrap">
                    · Sudah Dibaca
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bilah Daftar Materi & Tombol Tantangan */}
        <div className="border-t border-slate-800 bg-[#081124] p-4 sm:p-6">
          <div className="grid gap-3 md:grid-cols-3">
            {era.hotspots.map((hotspot, idx) => {
              const isRead = readMaterials.includes(hotspot.id);
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() => handleOpenHotspot(hotspot)}
                  className={`flex min-h-[64px] items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isRead
                      ? 'border-emerald-500/40 bg-emerald-950/20 hover:bg-emerald-950/35'
                      : 'border-slate-800 bg-slate-900/70 hover:border-cyan-400/50 hover:bg-slate-900'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isRead ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/15 text-cyan-300'
                    }`}
                  >
                    {isRead ? <CheckCircle2 className="h-5 w-5" /> : <MapPin className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-400">
                        Hotspot {idx + 1}
                      </span>
                      {isRead ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 whitespace-nowrap">
                          <Check className="h-3.5 w-3.5" />
                          Sudah Dibaca
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-300 whitespace-nowrap">
                          Belum Dibaca
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-sm font-bold text-white">{hotspot.title}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-400">{hotspot.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer Aksi Era: Buka Tantangan atau Lanjut ke Era Berikutnya */}
          <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center">
            <div className="text-sm text-slate-300">
              {isChallengeCompleted ? (
                <span className="flex items-center gap-2 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  Tantangan {era.shortTitle} selesai! Skor era ini:{' '}
                  <span className="font-mono tabular-nums text-amber-300">{eraScore} poin</span>
                </span>
              ) : allRead ? (
                <span className="flex items-center gap-2 font-semibold text-cyan-200">
                  <Sparkles className="h-5 w-5 shrink-0 text-amber-400" />
                  Semua materi telah dibaca. Tantangan {era.shortTitle} siap dibuka!
                </span>
              ) : (
                <span className="flex items-center gap-2 text-slate-400">
                  <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                  Baca seluruh {totalCount} materi pada gambar untuk membuka Tantangan {era.shortTitle}.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                disabled={!allRead}
                onClick={onOpenChallenge}
                className={`inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  allRead
                    ? isChallengeCompleted
                      ? 'border border-cyan-400/50 bg-slate-900 text-cyan-200 hover:bg-slate-800'
                      : 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/20 hover:from-amber-300 hover:to-yellow-300'
                    : 'cursor-not-allowed border border-slate-800 bg-slate-900/60 text-slate-500'
                }`}
              >
                {!allRead && <Lock className="h-4 w-4" />}
                <span>
                  {isChallengeCompleted
                    ? `Tinjau Tantangan ${era.shortTitle}`
                    : `Buka Tantangan ${era.shortTitle.replace('Era ', 'Era ')}`}
                </span>
              </button>

              {isChallengeCompleted && (
                <button
                  type="button"
                  onClick={onGoNext}
                  className="inline-flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0"
                >
                  <span>{hasNextEra ? 'Lanjut ke Era Berikutnya' : 'Lihat Sertifikat Akhir'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Materi Hotspot */}
      {activeHotspot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hotspot-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-cyan-500/35 bg-[#0b152b] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-start gap-3.5">
                <GuideAvatar isSpeaking={true} size="sm" className="mt-0.5 hidden sm:block" />
                <div>
                  <p className="text-xs font-semibold text-cyan-300">
                    {activeHotspot.conceptTag} <span aria-hidden="true">·</span> {era.yearLabel}
                  </p>
                  <h2 id="hotspot-modal-title" className="mt-1 text-xl font-bold text-white sm:text-2xl">
                    {activeHotspot.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-400">{activeHotspot.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveHotspot(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50 hover:text-white"
                aria-label="Tutup materi"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-200">
              <p className="text-base text-slate-100">{activeHotspot.summary}</p>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                  <BookOpen className="h-4 w-4" />
                  Poin Penting Konsep IPS
                </h3>
                <ul className="mt-3 space-y-2.5 text-slate-300">
                  {activeHotspot.keyPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-2.5">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500/20 font-mono text-xs font-bold text-cyan-300">
                        {index + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Contoh Nyata di Masyarakat
                </p>
                <p className="mt-1.5 text-sm text-amber-100/90">{activeHotspot.example}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Status: Sudah Dibaca
              </span>
              <button
                type="button"
                onClick={() => setActiveHotspot(null)}
                className="min-h-[44px] rounded-xl bg-cyan-500 px-6 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-400"
              >
                Tutup &amp; Lanjutkan Eksplorasi
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
