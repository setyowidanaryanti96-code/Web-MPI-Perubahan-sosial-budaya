import React, { useState } from 'react';
import { Settings, Volume2, VolumeX, ArrowRight, Compass, ShieldCheck, Music } from 'lucide-react';
import { ASSETS, StudentProfile } from '../data/curriculum';
import { FloatingParticlesCanvas } from './FloatingParticlesCanvas';
import { GuideAvatar } from './GuideAvatar';

interface LoginViewProps {
  initialStudent: StudentProfile | null;
  isMuted: boolean;
  isBgmEnabled: boolean;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onOpenSettings: () => void;
  onStartJourney: (student: StudentProfile) => void;
}

const CLASSES: StudentProfile['kelas'][] = ['9A', '9B', '9C', '9D', '9E', '9F'];

export const LoginView: React.FC<LoginViewProps> = ({
  initialStudent,
  isMuted,
  isBgmEnabled,
  onToggleMute,
  onToggleBgm,
  onOpenSettings,
  onStartJourney,
}) => {
  const [nama, setNama] = useState(initialStudent?.nama ?? '');
  const [kelas, setKelas] = useState<StudentProfile['kelas']>(initialStudent?.kelas ?? '9A');
  const [absen, setAbsen] = useState(initialStudent?.absen ?? '');
  const [error, setError] = useState('');
  const [portalImgFailed, setPortalImgFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nama.trim();
    const cleanAbsen = absen.trim();

    if (cleanName.length < 2) {
      setError('Mohon masukkan nama lengkap siswa (minimal 2 karakter).');
      return;
    }

    const absenNum = Number(cleanAbsen);
    if (!cleanAbsen || Number.isNaN(absenNum) || absenNum < 1 || absenNum > 60) {
      setError('Mohon masukkan nomor absen yang valid (1 - 60).');
      return;
    }

    setError('');
    onStartJourney({
      nama: cleanName,
      kelas,
      absen: String(absenNum),
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#060d1e] text-slate-100">
      {/* Lapisan Cincin Energi Cyan Berputar & Berdenyut di Tengah Layar Portal Mesin Waktu */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 z-0 flex h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 items-center justify-center sm:h-[680px] sm:w-[680px]"
      >
        <div className="animate-portal-pulse absolute inset-0 rounded-full bg-radial from-cyan-400/20 via-sky-500/8 to-transparent blur-2xl" />
        <svg
          viewBox="0 0 400 400"
          className="animate-portal-cw absolute h-full w-full opacity-55"
        >
          <circle
            cx="200"
            cy="200"
            r="186"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.5"
            strokeDasharray="18 12 4 12"
          />
          <circle
            cx="200"
            cy="200"
            r="152"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1"
            strokeDasharray="6 14"
            opacity="0.7"
          />
        </svg>
        <svg
          viewBox="0 0 400 400"
          className="animate-portal-ccw absolute h-[78%] w-[78%] opacity-65"
        >
          <circle
            cx="200"
            cy="200"
            r="176"
            fill="none"
            stroke="#67e8f9"
            strokeWidth="2"
            strokeDasharray="36 22 10 22"
          />
          <circle
            cx="200"
            cy="200"
            r="134"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.2"
            strokeDasharray="4 18"
            opacity="0.65"
          />
        </svg>
      </div>

      {/* Top-Right Utility Controls (Musik Latar, Efek Suara, & Pengaturan Guru) */}
      <div className="absolute right-4 top-4 z-30 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={onToggleBgm}
          className={`flex h-11 items-center gap-2 rounded-xl border px-3 text-xs font-semibold backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 whitespace-nowrap shrink-0 ${
            isBgmEnabled
              ? 'border-cyan-400/60 bg-cyan-950/60 text-cyan-200 hover:border-cyan-300'
              : 'border-slate-700/80 bg-slate-900/85 text-slate-400 hover:border-slate-500 hover:text-slate-200'
          }`}
          aria-label={isBgmEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
          title={isBgmEnabled ? 'Musik Latar: Aktif' : 'Musik Latar: Nonaktif'}
        >
          <Music className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">Musik: {isBgmEnabled ? 'On' : 'Off'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/85 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-400/60 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          aria-label={isMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
          title={isMuted ? 'Efek Suara: Nonaktif' : 'Efek Suara: Aktif'}
        >
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex h-11 items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/85 px-3.5 text-sm font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-amber-400/60 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          aria-label="Pengaturan URL Google Apps Script"
          title="Pengaturan Google Sheet Guru"
        >
          <Settings className="h-4 w-4 text-amber-400" />
          <span className="hidden sm:inline whitespace-nowrap">Pengaturan Guru</span>
        </button>
      </div>

      {/* Main Two-Column Desktop Split */}
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-16 sm:px-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-10">
        {/* Left Visual Stage: Ruang Mesin Waktu */}
        <div className="relative mb-8 lg:col-span-7 lg:mb-0">
          <div className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-slate-900/90 shadow-2xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
              {!portalImgFailed ? (
                /* PLACEHOLDER ASET PORTAL MESIN WAKTU: Ganti src dengan aset lokal Anda bila perlu */
                <img
                  src={ASSETS.loginPortalBg}
                  alt="Ruang kelas dengan mesin portal waktu bercahaya biru dan emas"
                  referrerPolicy="no-referrer"
                  onError={() => setPortalImgFailed(true)}
                  className="animate-ambient-pan h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 p-8 text-center">
                  <Compass className="h-14 w-14 text-cyan-400" />
                  <p className="mt-3 font-semibold text-cyan-200">Ruang Mesin Waktu — IPS Kelas 9</p>
                </div>
              )}

              {/* Partikel Cahaya Mengambang (HTML5 Canvas) */}
              <FloatingParticlesCanvas variant="login" className="z-[5]" />

              {/* Cincin Energi Portal di atas ilustrasi mesin waktu */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[24%] top-[44%] z-[6] flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center sm:h-48 sm:w-48"
              >
                <div className="animate-portal-pulse absolute inset-0 rounded-full border-2 border-cyan-300/75 shadow-[0_0_32px_rgba(34,211,238,0.65)]" />
                <div className="animate-portal-cw absolute inset-2 rounded-full border border-dashed border-cyan-200/80" />
                <div className="animate-portal-ccw absolute inset-5 rounded-full border border-dotted border-amber-300/70" />
              </div>

              {/* Contrast Scrim for Text Overlay */}
              <div className="absolute inset-0 z-[7] bg-gradient-to-t from-[#060d1e] via-[#060d1e]/35 to-transparent" />

              {/* Bottom Hero Caption */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7">
                <p className="text-xs font-medium tracking-wide text-cyan-300">
                  Multimedia Pembelajaran Interaktif · IPS Kelas 9 SMP
                </p>
                <h1 className="mt-1.5 text-2xl font-extrabold leading-tight text-white sm:text-4xl">
                  Time Travel: Petualangan Perubahan Sosial Budaya
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-200">
                  Jelajahi lintas zaman dari desa tahun 1980-an, kota modern 2026, hingga Indonesia Emas 2045 untuk
                  memahami bentuk, faktor, dan dampak perubahan sosial budaya.
                </p>
              </div>
            </div>

            {/* Clean Unboxed Curriculum Journey Strip */}
            <div className="grid grid-cols-3 divide-x divide-slate-800 border-t border-slate-800/90 bg-[#0a1328]/95 px-4 py-3.5 text-center sm:px-6">
              <div>
                <p className="font-mono text-sm font-bold text-amber-400 tabular-nums">1980-an</p>
                <p className="mt-0.5 text-xs text-slate-400">Faktor Internal</p>
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-cyan-300 tabular-nums">2026</p>
                <p className="mt-0.5 text-xs text-slate-400">Globalisasi</p>
              </div>
              <div>
                <p className="font-mono text-sm font-bold text-amber-300 tabular-nums">2045</p>
                <p className="mt-0.5 text-xs text-slate-400">Sikap Kritis</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Card: Identitas Penjelajah Waktu */}
        <div className="relative z-10 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0b152b]/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
            <div className="flex items-center gap-4 border-b border-slate-800 pb-5">
              <GuideAvatar isSpeaking={true} size="md" />
              <div>
                <h2 className="text-xl font-bold text-white">Ruang Mesin Waktu</h2>
                <p className="mt-0.5 text-sm text-cyan-200/90">
                  &ldquo;Halo Penjelajah! Isi datamu untuk mengaktifkan portal waktu.&rdquo;
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="student-name" className="block text-sm font-semibold text-slate-200">
                  Nama Lengkap
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Nadia Pratama"
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="student-class" className="block text-sm font-semibold text-slate-200">
                    Kelas
                  </label>
                  <select
                    id="student-class"
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value as StudentProfile['kelas'])}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                  >
                    {CLASSES.map((c) => (
                      <option key={c} value={c}>
                        Kelas {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="student-absen" className="block text-sm font-semibold text-slate-200">
                    Nomor Absen
                  </label>
                  <input
                    id="student-absen"
                    type="number"
                    min={1}
                    max={60}
                    value={absen}
                    onChange={(e) => setAbsen(e.target.value)}
                    placeholder="1 - 40"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 font-mono text-sm text-white tabular-nums placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-medium text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-6 py-3 text-base font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:from-cyan-300 hover:to-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <span>Mulai Perjalanan Waktu</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>

            <div className="mt-5 flex items-center gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
              <span>Progres belajar tersimpan otomatis di perangkat dan terhubung ke laporan guru.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
