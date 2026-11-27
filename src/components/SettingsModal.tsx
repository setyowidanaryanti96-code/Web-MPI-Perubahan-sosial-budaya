import React, { useState } from 'react';
import { X, Save, RotateCcw, Send, CheckCircle2, AlertTriangle, Trash2 } from 'lucide-react';
import { DEFAULT_GAS_WEBHOOK_URL, sendTrackingWebhook } from '../utils/webhook';

interface SettingsModalProps {
  isOpen: boolean;
  webhookUrl: string;
  onSaveUrl: (newUrl: string) => void;
  onResetProgress?: () => void;
  hasActiveSession: boolean;
  onClose: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  webhookUrl,
  onSaveUrl,
  onResetProgress,
  hasActiveSession,
  onClose,
  onNotify,
}) => {
  const [draftUrl, setDraftUrl] = useState(webhookUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveUrl(draftUrl);
    onNotify('URL Google Apps Script diperbarui.', 'success');
    onClose();
  };

  const handleResetDefault = () => {
    setDraftUrl(DEFAULT_GAS_WEBHOOK_URL);
    setTestResult(null);
  };

  const handleTestPing = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await sendTrackingWebhook(draftUrl, {
      timestamp: new Date().toISOString(),
      nama: 'Uji Koneksi Guru',
      kelas: '9A',
      absen: '00',
      era_terakhir: 'Uji Koneksi Pengaturan',
      materi_dibaca: '0/8',
      skor_total: 0,
      status_kelulusan: 'Pengujian Webhook',
    });
    setTesting(false);
    setTestResult({ ok: result.ok, text: result.message });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-cyan-500/30 bg-[#0b152b] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="settings-modal-title" className="text-xl font-bold text-white">
              Konfigurasi Guru &amp; Pelacakan Google Sheet
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Tempelkan URL Web App Google Apps Script untuk mencatat aktivitas siswa secara otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            aria-label="Tutup pengaturan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          <div>
            <label htmlFor="gas-url-input" className="block text-sm font-semibold text-slate-200">
              URL Web App Google Apps Script
            </label>
            <textarea
              id="gas-url-input"
              rows={3}
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 font-mono text-xs text-cyan-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
              required
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>Format payload: JSON POST (timestamp, nama, kelas, absen, era_terakhir, materi_dibaca, skor_total, status_kelulusan)</span>
              <button
                type="button"
                onClick={handleResetDefault}
                className="inline-flex items-center gap-1.5 font-medium text-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Gunakan URL Default
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
            <p className="font-semibold text-cyan-300">Catatan Leaderboard Google Sheet (doGet):</p>
            <p className="mt-1 text-slate-400">
              Agar peringkat kelas tampil otomatis di halaman akhir, pastikan skrip Apps Script Anda memiliki fungsi{' '}
              <code className="font-mono text-amber-300">doGet()</code> yang mengembalikan isi sheet sebagai JSON dan
              di-deploy dengan akses <em>Anyone</em>.
            </p>
          </div>

          {testResult && (
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
                testResult.ok
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              )}
              <span>{testResult.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTestPing}
                disabled={testing}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-4 py-2 text-sm font-medium text-cyan-200 transition-colors hover:bg-cyan-900/50 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" />
                {testing ? 'Mengirim...' : 'Uji Kirim Data'}
              </button>

              {hasActiveSession && onResetProgress && (
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    onClose();
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-sm font-medium text-rose-200 transition-colors hover:bg-rose-900/50 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                  Reset Sesi Siswa
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0"
              >
                <Save className="h-4 w-4" />
                Simpan URL
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
