import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Medal,
  Printer,
  RefreshCw,
  RotateCcw,
  Trophy,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { ASSETS, ERAS, EraId, MAX_TOTAL_SCORE, StudentProfile } from '../data/curriculum';
import { fetchLeaderboard, LeaderboardEntry } from '../utils/webhook';

interface CertificateViewProps {
  student: StudentProfile;
  readMaterials: string[];
  eraScores: Record<EraId, number>;
  totalScore: number;
  webhookUrl: string;
  onRestartJourney: () => void;
}

const CLASS_FILTERS = ['Semua', '9A', '9B', '9C', '9D', '9E', '9F'] as const;

export const CertificateView: React.FC<CertificateViewProps> = ({
  student,
  readMaterials,
  eraScores,
  totalScore,
  webhookUrl,
  onRestartJourney,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState<boolean>(true);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<(typeof CLASS_FILTERS)[number]>('Semua');

  const loadBoard = useCallback(async () => {
    setLoadingBoard(true);
    setBoardError(null);
    const res = await fetchLeaderboard(webhookUrl);
    setLoadingBoard(false);
    if (res.ok) {
      setEntries(res.entries);
    } else {
      setEntries([]);
      setBoardError(res.error ?? 'Gagal memuat data peringkat dari Google Sheet.');
    }
  }, [webhookUrl]);

  useEffect(() => {
    void loadBoard();
  }, [loadBoard]);

  const filteredEntries = useMemo(() => {
    if (classFilter === 'Semua') return entries;
    return entries.filter((e) => e.kelas.toUpperCase() === classFilter);
  }, [entries, classFilter]);

  const predicate =
    totalScore >= 85
      ? 'Lulus Sangat Memuaskan (Penjelajah Waktu Kritis)'
      : totalScore >= 70
      ? 'Lulus Memuaskan (Analis Sosial Tangguh)'
      : 'Lulus (Penjelajah Pemula)';

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
  }).format(new Date());

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSummary = () => {
    const htmlContent = `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<title>Ringkasan Hasil Belajar - ${student.nama}</title>
<style>
  body { font-family: Arial, sans-serif; color: #0f172a; max-width: 820px; margin: 32px auto; padding: 24px; line-height: 1.5; }
  h1 { color: #0369a1; margin-bottom: 4px; }
  .box { border: 2px solid #0284c7; border-radius: 12px; padding: 24px; }
  .meta { background: #f1f5f9; padding: 12px 16px; border-radius: 8px; margin: 16px 0; }
  ul { padding-left: 20px; }
  .score { font-size: 24px; font-weight: bold; color: #b45309; }
</style>
</head>
<body>
  <div class="box">
    <h1>Sertifikat &amp; Ringkasan Hasil Belajar IPS Kelas 9</h1>
    <p><strong>Tema:</strong> Time Travel: Petualangan Perubahan Sosial Budaya</p>
    <div class="meta">
      <p><strong>Nama Siswa:</strong> ${student.nama}</p>
      <p><strong>Kelas / No. Absen:</strong> ${student.kelas} / ${student.absen}</p>
      <p><strong>Tanggal Selesai:</strong> ${formattedDate}</p>
      <p class="score">Skor Akhir: ${totalScore} / ${MAX_TOTAL_SCORE} (${predicate})</p>
    </div>
    <h2>Rincian Skor per Era</h2>
    <ul>
      <li>Era 1980-an (Bentuk &amp; Faktor Internal): ${eraScores.era1} / 30</li>
      <li>Era 2026 (Globalisasi &amp; Faktor Eksternal): ${eraScores.era2} / 40</li>
      <li>Era 2045 (Pendorong, Penghambat, &amp; Sikap Kritis): ${eraScores.era3} / 30</li>
    </ul>
    <h2>Materi yang Telah Dipelajari (${readMaterials.length}/8)</h2>
    <ul>
      ${ERAS.flatMap((era) =>
        era.hotspots
          .filter((h) => readMaterials.includes(h.id))
          .map((h) => `<li><strong>[${era.yearLabel}]</strong> ${h.title} — ${h.conceptTag}</li>`)
      ).join('\n      ')}
    </ul>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Hasil-IPS-TimeTravel-${student.kelas}-${student.nama.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      {/* Kartu Sertifikat Kelulusan */}
      <div className="print-certificate overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-[#0b152b] shadow-2xl">
        {/* Banner Sertifikat */}
        <div className="border-b border-slate-800 bg-gradient-to-r from-[#091834] via-[#0e2249] to-[#091834] px-6 py-8 sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <img
                src={ASSETS.studentAvatar}
                alt={student.nama}
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-2xl border-2 border-amber-400 object-cover object-top bg-slate-900"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Sertifikat Kelulusan Penjelajah Waktu
                </p>
                <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{student.nama}</h1>
                <p className="mt-1 text-sm text-slate-300">
                  Kelas {student.kelas} <span aria-hidden="true">·</span> Nomor Absen{' '}
                  <span className="font-mono tabular-nums">{student.absen}</span>{' '}
                  <span aria-hidden="true">·</span> {formattedDate}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-400/50 bg-amber-950/30 px-6 py-4 text-left sm:text-right">
              <div className="flex items-center gap-2 text-amber-300 sm:justify-end">
                <Trophy className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Skor Akhir</span>
              </div>
              <p className="mt-1 font-mono text-3xl font-extrabold text-amber-300 tabular-nums">
                {totalScore}
                <span className="text-base font-medium text-amber-200/70">/{MAX_TOTAL_SCORE}</span>
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-950/30 px-4 py-3 text-sm font-semibold text-emerald-200">
            <Award className="h-5 w-5 shrink-0 text-amber-400" />
            <span>Predikat: {predicate}</span>
          </div>
        </div>

        {/* Rincian Capaian Per Era */}
        <div className="p-6 sm:p-10">
          <h2 className="text-lg font-bold text-white">Rincian Perjalanan &amp; Materi yang Dipelajari</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {ERAS.map((era) => {
              const maxEraScore = era.id === 'era2' ? 40 : 30;
              return (
                <div key={era.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                    <span className="font-mono text-sm font-bold text-cyan-300">{era.yearLabel}</span>
                    <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                      {eraScores[era.id]}/{maxEraScore}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm font-semibold text-white">{era.shortTitle}</p>
                  <ul className="mt-3 space-y-2 text-xs text-slate-300">
                    {era.hotspots.map((hotspot) => {
                      const done = readMaterials.includes(hotspot.id);
                      return (
                        <li key={hotspot.id} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              done ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span>{hotspot.title}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Tombol Unduh, Cetak, & Ulangi */}
          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6">
            <button
              type="button"
              onClick={onRestartJourney}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi Perjalanan Waktu</span>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadSummary}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-950/40 px-5 py-2.5 text-sm font-bold text-cyan-200 transition-colors hover:bg-cyan-900/50"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Ringkasan</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition-all hover:from-amber-300 hover:to-yellow-300"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak / Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Papan Peringkat Sci-Fi (Leaderboard Google Sheet) */}
      <div className="no-print overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0b152b] shadow-2xl">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 bg-[#081227] px-6 py-5 sm:flex-row sm:items-center sm:px-8">
          <div>
            <div className="flex items-center gap-2 text-cyan-300">
              <Users className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Rekapitulasi Kelas IPS 9
              </span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-white">
              Papan Peringkat Penjelajah Waktu
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Diambil secara langsung dari Google Sheet catatan hasil belajar siswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Kelas */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/80 p-1">
              {CLASS_FILTERS.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setClassFilter(cls)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    classFilter === cls
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadBoard()}
              disabled={loadingBoard}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-900/50 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingBoard ? 'animate-spin' : ''}`} />
              <span>{loadingBoard ? 'Memuat...' : 'Perbarui'}</span>
            </button>
          </div>
        </div>

        <div className="p-6 sm:px-8">
          {loadingBoard ? (
            <div className="space-y-3 py-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-12 w-full animate-pulse rounded-xl bg-slate-900/80"
                />
              ))}
            </div>
          ) : boardError ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-950/25 p-4 text-sm text-amber-100">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                <div>
                  <p className="font-semibold text-amber-300">
                    Data Google Sheet belum dapat dibaca
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-100/85">{boardError}</p>
                </div>
              </div>

              {/* Tampilkan capaian sesi siswa saat ini secara jujur */}
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-slate-900/80 text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Peringkat</th>
                      <th className="px-4 py-3">Penjelajah</th>
                      <th className="px-4 py-3">Kelas</th>
                      <th className="px-4 py-3">Materi</th>
                      <th className="px-4 py-3 text-right">Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    <tr className="bg-cyan-950/25">
                      <td className="px-4 py-3 font-mono font-bold text-amber-300 tabular-nums">#1</td>
                      <td className="px-4 py-3 font-semibold text-white">
                        {student.nama}{' '}
                        <span className="ml-1 text-xs font-medium text-cyan-300">· Sesi Kamu</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300">
                        {student.kelas} / {student.absen}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-300 tabular-nums">
                        {readMaterials.length}/8
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-base font-bold text-amber-300 tabular-nums">
                        {totalScore}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-8 text-center text-sm text-slate-400">
              Belum ada catatan peringkat untuk filter <strong className="text-slate-200">{classFilter}</strong> di Google Sheet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-900/90 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3.5">Peringkat</th>
                    <th className="px-4 py-3.5">Nama Siswa</th>
                    <th className="px-4 py-3.5">Kelas · Absen</th>
                    <th className="px-4 py-3.5">Materi</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/75">
                  {filteredEntries.map((entry, idx) => {
                    const rank = idx + 1;
                    const isCurrentUser =
                      entry.nama.toLowerCase() === student.nama.toLowerCase() &&
                      entry.kelas.toUpperCase() === student.kelas.toUpperCase();

                    const rankColor =
                      rank === 1
                        ? 'text-amber-300'
                        : rank === 2
                        ? 'text-slate-200'
                        : rank === 3
                        ? 'text-amber-500'
                        : 'text-slate-400';

                    return (
                      <tr
                        key={`${entry.nama}-${entry.kelas}-${entry.absen}-${idx}`}
                        className={`transition-colors ${
                          isCurrentUser
                            ? 'bg-cyan-500/15 hover:bg-cyan-500/20'
                            : 'hover:bg-slate-900/60'
                        }`}
                      >
                        <td className={`px-4 py-3.5 font-mono font-bold tabular-nums ${rankColor}`}>
                          <span className="inline-flex items-center gap-1.5">
                            {rank <= 3 && <Medal className="h-4 w-4 shrink-0" />}
                            #{rank}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-white">
                          {entry.nama}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs font-semibold text-cyan-300">
                              · Kamu
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-300 tabular-nums">
                          {entry.kelas} · {entry.absen}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-300 tabular-nums">
                          {entry.materi_dibaca}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-300">
                          {entry.status_kelulusan}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-base font-bold text-amber-300 tabular-nums">
                          {entry.skor_total}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
