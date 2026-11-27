import React from 'react';
import { Award, CheckCircle2, Lock, Music, Settings, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ASSETS, ERAS, EraId, MAX_TOTAL_SCORE, ScreenState, StudentProfile } from '../data/curriculum';

interface TimelineHeaderProps {
  student: StudentProfile;
  currentScreen: ScreenState;
  unlockedEras: EraId[];
  completedChallenges: EraId[];
  certificateUnlocked: boolean;
  totalScore: number;
  progressPercent: number;
  isMuted: boolean;
  isBgmEnabled: boolean;
  onSelectScreen: (screen: ScreenState) => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onOpenSettings: () => void;
}

export const TimelineHeader: React.FC<TimelineHeaderProps> = ({
  student,
  currentScreen,
  unlockedEras,
  completedChallenges,
  certificateUnlocked,
  totalScore,
  progressPercent,
  isMuted,
  isBgmEnabled,
  onSelectScreen,
  onToggleMute,
  onToggleBgm,
  onOpenSettings,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-[#071024]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Zona 1: Identitas Siswa */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={ASSETS.studentAvatar}
              alt={student.nama}
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-xl border border-cyan-400/50 object-cover object-top bg-slate-900"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{student.nama}</p>
              <p className="text-xs text-slate-400 whitespace-nowrap">
                Kelas {student.kelas} <span aria-hidden="true">·</span> Absen{' '}
                <span className="font-mono tabular-nums">{student.absen}</span>
              </p>
            </div>
          </div>

          {/* Zona 2: Navigasi Timeline Era [1980-an] -> [2026] -> [2045] */}
          <nav
            aria-label="Navigasi Timeline Era"
            className="flex flex-1 items-center justify-center gap-1.5 overflow-x-auto py-1 sm:gap-2"
          >
            {ERAS.map((era, index) => {
              const isUnlocked = unlockedEras.includes(era.id);
              const isCompleted = completedChallenges.includes(era.id);
              const isActive = currentScreen === era.id;

              return (
                <React.Fragment key={era.id}>
                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => isUnlocked && onSelectScreen(era.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 sm:text-sm ${
                      isActive
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-sm shadow-cyan-500/20'
                        : isUnlocked
                        ? 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400/50 hover:text-white'
                        : 'cursor-not-allowed border-slate-800 bg-slate-950/60 text-slate-500 opacity-75'
                    }`}
                    title={
                      isUnlocked
                        ? `Buka ${era.shortTitle}`
                        : `Terkunci — selesaikan era sebelumnya terlebih dahulu`
                    }
                  >
                    {!isUnlocked ? (
                      <Lock className="h-3.5 w-3.5 text-slate-500" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <span className="font-mono text-xs text-cyan-400">{index + 1}.</span>
                    )}
                    <span className="font-mono tabular-nums">{era.yearLabel}</span>
                  </button>

                  {index < ERAS.length - 1 && (
                    <span className="text-slate-600 select-none" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}

            <span className="text-slate-600 select-none" aria-hidden="true">
              →
            </span>

            <button
              type="button"
              disabled={!certificateUnlocked}
              onClick={() => certificateUnlocked && onSelectScreen('CERTIFICATE')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:text-sm ${
                currentScreen === 'CERTIFICATE'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : certificateUnlocked
                  ? 'border-amber-500/40 bg-amber-950/30 text-amber-300 hover:border-amber-400'
                  : 'cursor-not-allowed border-slate-800 bg-slate-950/60 text-slate-500 opacity-75'
              }`}
            >
              {certificateUnlocked ? (
                <Award className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-slate-500" />
              )}
              <span>Sertifikat</span>
            </button>
          </nav>

          {/* Zona 3: Skor, Musik, Suara, & Pengaturan */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-950/25 px-3 py-1.5">
              <Trophy className="h-4 w-4 text-amber-400" />
              <div className="text-right">
                <span className="block text-[10px] font-medium uppercase tracking-wider text-amber-300/80">
                  Skor
                </span>
                <span className="font-mono text-sm font-bold leading-none text-amber-300 tabular-nums">
                  {totalScore}/{MAX_TOTAL_SCORE}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleBgm}
              className={`flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isBgmEnabled
                  ? 'border-cyan-400/50 bg-cyan-950/40 text-cyan-200 hover:border-cyan-300'
                  : 'border-slate-700 bg-slate-900/80 text-slate-400 hover:text-slate-200'
              }`}
              aria-label={isBgmEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
              title={isBgmEnabled ? 'Musik Latar: On' : 'Musik Latar: Off'}
            >
              <Music className="h-4 w-4" />
              <span className="hidden lg:inline">{isBgmEnabled ? 'On' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
              aria-label={isMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
              title={isMuted ? 'Efek Suara: Off' : 'Efek Suara: On'}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-300"
              aria-label="Pengaturan Google Apps Script"
              title="Pengaturan Guru"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar 0% - 100% */}
        <div className="mt-2.5 flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums whitespace-nowrap shrink-0">
            Progres {progressPercent}%
          </span>
        </div>
      </div>
    </header>
  );
};
