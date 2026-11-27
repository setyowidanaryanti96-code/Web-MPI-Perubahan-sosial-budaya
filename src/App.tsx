import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import {
  ERAS,
  EraId,
  ScreenState,
  StudentProfile,
  TOTAL_MATERIALS_COUNT,
} from './data/curriculum';
import {
  SavedProgress,
  clearProgress,
  getSavedWebhookUrl,
  loadProgress,
  saveProgress,
  saveWebhookUrl,
  sendTrackingWebhook,
} from './utils/webhook';
import { soundFX } from './utils/sound';
import { LoginView } from './components/LoginView';
import { TimelineHeader } from './components/TimelineHeader';
import { EraStage } from './components/EraStage';
import { ChallengeModal } from './components/ChallengeModal';
import { CertificateView } from './components/CertificateView';
import { SettingsModal } from './components/SettingsModal';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [webhookUrl, setWebhookUrl] = useState<string>(() => getSavedWebhookUrl());
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isBgmEnabled, setIsBgmEnabled] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [challengeOpenForEra, setChallengeOpenForEra] = useState<EraId | null>(null);
  const [warpLabel, setWarpLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Memulai musik latar pada interaksi pertama pengguna (sesuai kebijakan autoplay browser)
  // dan memutar efek suara 'click' saat tombol ditekan di seluruh aplikasi.
  useEffect(() => {
    const handleFirstInteraction = () => {
      soundFX.unlockAndSyncBgm();
    };

    const handleGlobalButtonClick = (e: MouseEvent) => {
      soundFX.unlockAndSyncBgm();
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button');
      if (btn && !btn.hasAttribute('disabled')) {
        soundFX.playClick();
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    document.addEventListener('click', handleGlobalButtonClick, true);

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      document.removeEventListener('click', handleGlobalButtonClick, true);
    };
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3400);
  }, []);

  const dispatchTracking = useCallback(
    async (
      student: StudentProfile,
      eraLabel: string,
      readCount: number,
      scoreTotal: number,
      graduationStatus: string
    ) => {
      const result = await sendTrackingWebhook(webhookUrl, {
        timestamp: new Date().toISOString(),
        nama: student.nama,
        kelas: student.kelas,
        absen: student.absen,
        era_terakhir: eraLabel,
        materi_dibaca: `${readCount}/${TOTAL_MATERIALS_COUNT}`,
        skor_total: scoreTotal,
        status_kelulusan: graduationStatus,
      });

      if (result.ok) {
        showToast('Jejak waktu tersimpan!', 'success');
      } else {
        showToast(result.message, 'error');
      }
    },
    [webhookUrl, showToast]
  );

  const totalScore = useMemo(() => {
    return progress.eraScores.era1 + progress.eraScores.era2 + progress.eraScores.era3;
  }, [progress.eraScores]);

  const progressPercent = useMemo(() => {
    const totalMilestones = TOTAL_MATERIALS_COUNT + ERAS.length; // 8 materi + 3 tantangan = 11
    const done = progress.readMaterials.length + progress.completedChallenges.length;
    return Math.min(100, Math.round((done / totalMilestones) * 100));
  }, [progress.readMaterials.length, progress.completedChallenges.length]);

  const triggerWarpTransition = useCallback((label: string, nextScreen: ScreenState) => {
    soundFX.playWarp();
    setWarpLabel(label);
    window.setTimeout(() => {
      setProgress((prev) => ({
        ...prev,
        currentScreen: nextScreen,
      }));
    }, 280);
    window.setTimeout(() => {
      setWarpLabel(null);
    }, 760);
  }, []);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundFX.setMuted(next);
  };

  const handleToggleBgm = () => {
    const next = !isBgmEnabled;
    setIsBgmEnabled(next);
    soundFX.setBgmEnabled(next);
  };

  const handleStartJourney = (student: StudentProfile) => {
    soundFX.unlockAndSyncBgm();
    const fresh: SavedProgress = {
      student,
      currentScreen: 'LOGIN',
      unlockedEras: ['era1'],
      readMaterials: [],
      completedChallenges: [],
      eraScores: { era1: 0, era2: 0, era3: 0 },
      certificateUnlocked: false,
      lastUpdated: new Date().toISOString(),
    };

    setProgress(fresh);
    triggerWarpTransition('Meluncur ke Tahun 1980-an', 'era1');
    void dispatchTracking(student, 'Login Ruang Mesin Waktu', 0, 0, 'Memulai Perjalanan');
  };

  const handleReadMaterial = (materialId: string) => {
    if (!progress.student) return;
    if (progress.readMaterials.includes(materialId)) {
      return;
    }

    soundFX.playMaterialRead();
    const updatedRead = [...progress.readMaterials, materialId];
    const currentEra = ERAS.find((e) => e.hotspots.some((h) => h.id === materialId));

    setProgress((prev) => ({
      ...prev,
      readMaterials: updatedRead,
    }));

    if (currentEra) {
      const eraAllRead = currentEra.hotspots.every((h) => updatedRead.includes(h.id));
      if (eraAllRead) {
        const status = progress.certificateUnlocked ? 'Lulus' : 'Dalam Proses';
        void dispatchTracking(
          progress.student,
          `${currentEra.shortTitle} (Semua Materi Dibaca)`,
          updatedRead.length,
          totalScore,
          status
        );
      }
    }
  };

  const handleCompleteChallenge = (eraId: EraId, score: number) => {
    if (!progress.student) return;

    const updatedScores = {
      ...progress.eraScores,
      [eraId]: score,
    };
    const updatedTotal = updatedScores.era1 + updatedScores.era2 + updatedScores.era3;
    const updatedCompleted = progress.completedChallenges.includes(eraId)
      ? progress.completedChallenges
      : [...progress.completedChallenges, eraId];

    const updatedUnlocked = [...progress.unlockedEras];
    let nextScreen: ScreenState = 'CERTIFICATE';
    let warpText = 'Menuju Sertifikat Penjelajah Waktu';

    if (eraId === 'era1') {
      if (!updatedUnlocked.includes('era2')) updatedUnlocked.push('era2');
      nextScreen = 'era2';
      warpText = 'Meluncur ke Tahun 2026';
    } else if (eraId === 'era2') {
      if (!updatedUnlocked.includes('era3')) updatedUnlocked.push('era3');
      nextScreen = 'era3';
      warpText = 'Meluncur ke Tahun 2045';
    }

    const isGraduated = eraId === 'era3' || progress.certificateUnlocked;
    const eraMeta = ERAS.find((e) => e.id === eraId);

    setChallengeOpenForEra(null);
    setProgress((prev) => ({
      ...prev,
      eraScores: updatedScores,
      completedChallenges: updatedCompleted,
      unlockedEras: updatedUnlocked,
      certificateUnlocked: isGraduated,
    }));

    triggerWarpTransition(warpText, nextScreen);

    void dispatchTracking(
      progress.student,
      `${eraMeta?.shortTitle ?? eraId} (Tantangan Selesai)`,
      progress.readMaterials.length,
      updatedTotal,
      isGraduated ? (updatedTotal >= 70 ? 'Lulus' : 'Selesai Perlu Pendalaman') : 'Dalam Proses'
    );
  };

  const handleSelectScreen = (screen: ScreenState) => {
    if (screen === progress.currentScreen) return;
    if (screen === 'CERTIFICATE') {
      triggerWarpTransition('Membuka Laporan & Sertifikat Akhir', 'CERTIFICATE');
      return;
    }
    const era = ERAS.find((e) => e.id === screen);
    if (era) {
      triggerWarpTransition(`Menuju Tahun ${era.yearLabel}`, era.id);
    }
  };

  const handleGoNextFromEra = (eraId: EraId) => {
    if (eraId === 'era1') {
      triggerWarpTransition('Meluncur ke Tahun 2026', 'era2');
    } else if (eraId === 'era2') {
      triggerWarpTransition('Meluncur ke Tahun 2045', 'era3');
    } else {
      triggerWarpTransition('Membuka Sertifikat Akhir', 'CERTIFICATE');
    }
  };

  const handleResetProgress = () => {
    const fresh = clearProgress();
    setProgress(fresh);
    setChallengeOpenForEra(null);
    showToast('Sesi perjalanan waktu telah direset.', 'success');
  };

  const activeEra = ERAS.find((e) => e.id === progress.currentScreen);
  const challengeEra = ERAS.find((e) => e.id === challengeOpenForEra);

  return (
    <div className="min-h-screen bg-[#060d1e] text-slate-100">
      {/* Halaman Login atau Ruang Eksplorasi Era */}
      {progress.currentScreen === 'LOGIN' || !progress.student ? (
        <LoginView
          initialStudent={progress.student}
          isMuted={isMuted}
          isBgmEnabled={isBgmEnabled}
          onToggleMute={handleToggleMute}
          onToggleBgm={handleToggleBgm}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onStartJourney={handleStartJourney}
        />
      ) : (
        <>
          <TimelineHeader
            student={progress.student}
            currentScreen={progress.currentScreen}
            unlockedEras={progress.unlockedEras}
            completedChallenges={progress.completedChallenges}
            certificateUnlocked={progress.certificateUnlocked}
            totalScore={totalScore}
            progressPercent={progressPercent}
            isMuted={isMuted}
            isBgmEnabled={isBgmEnabled}
            onSelectScreen={handleSelectScreen}
            onToggleMute={handleToggleMute}
            onToggleBgm={handleToggleBgm}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />

          <main className="pb-12">
            {activeEra && (
              <EraStage
                key={activeEra.id}
                era={activeEra}
                readMaterials={progress.readMaterials}
                isChallengeCompleted={progress.completedChallenges.includes(activeEra.id)}
                eraScore={progress.eraScores[activeEra.id]}
                hasNextEra={activeEra.id !== 'era3'}
                onReadMaterial={handleReadMaterial}
                onOpenChallenge={() => setChallengeOpenForEra(activeEra.id)}
                onGoNext={() => handleGoNextFromEra(activeEra.id)}
              />
            )}

            {progress.currentScreen === 'CERTIFICATE' && (
              <CertificateView
                student={progress.student}
                readMaterials={progress.readMaterials}
                eraScores={progress.eraScores}
                totalScore={totalScore}
                webhookUrl={webhookUrl}
                onRestartJourney={handleResetProgress}
              />
            )}
          </main>
        </>
      )}

      {/* Modal Tantangan Per Era */}
      {challengeEra && (
        <ChallengeModal
          key={challengeEra.id}
          era={challengeEra}
          isOpen={Boolean(challengeOpenForEra)}
          onClose={() => setChallengeOpenForEra(null)}
          onCompleteChallenge={handleCompleteChallenge}
        />
      )}

      {/* Modal Pengaturan Guru (URL Google Apps Script) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        webhookUrl={webhookUrl}
        onSaveUrl={(newUrl) => setWebhookUrl(saveWebhookUrl(newUrl))}
        onResetProgress={handleResetProgress}
        hasActiveSession={Boolean(progress.student)}
        onClose={() => setIsSettingsOpen(false)}
        onNotify={(msg, type) => showToast(msg, type)}
      />

      {/* Efek Transisi Warp Perpindahan Waktu */}
      {warpLabel && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#040a18]/90 backdrop-blur-md"
          aria-live="polite"
        >
          <div className="animate-warp-ring flex flex-col items-center justify-center rounded-full border-2 border-cyan-400/70 bg-cyan-950/50 px-10 py-10 text-center shadow-[0_0_80px_rgba(34,211,238,0.35)]">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
              Transisi Lintas Waktu
            </span>
            <p className="mt-2 font-display text-xl font-extrabold text-white sm:text-2xl">
              {warpLabel}
            </p>
          </div>
        </div>
      )}

      {/* Notifikasi Toast Pojok Layar */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold shadow-2xl transition-all ${
            toast.type === 'success'
              ? 'border-emerald-400/50 bg-[#08241d] text-emerald-100'
              : 'border-rose-400/50 bg-[#2a0c15] text-rose-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
