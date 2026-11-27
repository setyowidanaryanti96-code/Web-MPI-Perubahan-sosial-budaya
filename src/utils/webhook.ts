import { EraId, ScreenState, StudentProfile } from '../data/curriculum';

export const DEFAULT_GAS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbzOAD0w9Bc0cQ-EefA6zmDGugorBXGNyhKlORjtKPDl9gIKX57exxMIE7NNhcJZCOCgBw/exec';

const STORAGE_PROGRESS_KEY = 'mpi_timetravel_progress_v1';
const STORAGE_WEBHOOK_KEY = 'mpi_timetravel_gas_url_v1';

export interface SavedProgress {
  student: StudentProfile | null;
  currentScreen: ScreenState;
  unlockedEras: EraId[];
  readMaterials: string[];
  completedChallenges: EraId[];
  eraScores: Record<EraId, number>;
  certificateUnlocked: boolean;
  lastUpdated: string;
}

export interface TrackingPayload {
  timestamp: string;
  nama: string;
  kelas: string;
  absen: string;
  era_terakhir: string;
  materi_dibaca: string;
  skor_total: number;
  status_kelulusan: string;
}

export interface LeaderboardEntry {
  nama: string;
  kelas: string;
  absen: string;
  skor_total: number;
  era_terakhir: string;
  materi_dibaca: string;
  status_kelulusan: string;
  timestamp: string;
}

export interface LeaderboardResult {
  ok: boolean;
  entries: LeaderboardEntry[];
  error?: string;
}

export function getSavedWebhookUrl(): string {
  try {
    const stored = localStorage.getItem(STORAGE_WEBHOOK_KEY);
    return stored && stored.trim().length > 0 ? stored.trim() : DEFAULT_GAS_WEBHOOK_URL;
  } catch {
    return DEFAULT_GAS_WEBHOOK_URL;
  }
}

export function saveWebhookUrl(url: string): string {
  const clean = url.trim() || DEFAULT_GAS_WEBHOOK_URL;
  try {
    localStorage.setItem(STORAGE_WEBHOOK_KEY, clean);
  } catch {
    // Ignore storage quota issues
  }
  return clean;
}

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      student: parsed.student ?? null,
      currentScreen: parsed.currentScreen ?? (parsed.student ? 'era1' : 'LOGIN'),
      unlockedEras:
        Array.isArray(parsed.unlockedEras) && parsed.unlockedEras.length > 0
          ? parsed.unlockedEras
          : ['era1'],
      readMaterials: Array.isArray(parsed.readMaterials) ? parsed.readMaterials : [],
      completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges : [],
      eraScores: {
        era1: parsed.eraScores?.era1 ?? 0,
        era2: parsed.eraScores?.era2 ?? 0,
        era3: parsed.eraScores?.era3 ?? 0,
      },
      certificateUnlocked: Boolean(parsed.certificateUnlocked),
      lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    localStorage.setItem(
      STORAGE_PROGRESS_KEY,
      JSON.stringify({
        ...progress,
        lastUpdated: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export function clearProgress(): SavedProgress {
  const fresh = createInitialProgress();
  try {
    localStorage.removeItem(STORAGE_PROGRESS_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function createInitialProgress(): SavedProgress {
  return {
    student: null,
    currentScreen: 'LOGIN',
    unlockedEras: ['era1'],
    readMaterials: [],
    completedChallenges: [],
    eraScores: { era1: 0, era2: 0, era3: 0 },
    certificateUnlocked: false,
    lastUpdated: new Date().toISOString(),
  };
}

export async function sendTrackingWebhook(
  url: string,
  payload: TrackingPayload
): Promise<{ ok: boolean; message: string }> {
  const targetUrl = (url || DEFAULT_GAS_WEBHOOK_URL).trim();
  if (!targetUrl.startsWith('http')) {
    return { ok: false, message: 'URL Google Apps Script tidak valid.' };
  }

  try {
    await fetch(targetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    return { ok: true, message: 'Jejak waktu tersimpan!' };
  } catch {
    return {
      ok: false,
      message: 'Gagal menghubungi server pelacakan. Periksa koneksi atau URL Apps Script.',
    };
  }
}

function normalizeRecord(raw: Record<string, unknown>): LeaderboardEntry | null {
  const getString = (...keys: string[]): string => {
    for (const k of keys) {
      const matchKey = Object.keys(raw).find((rk) => rk.toLowerCase() === k.toLowerCase());
      if (matchKey && raw[matchKey] !== undefined && raw[matchKey] !== null) {
        return String(raw[matchKey]).trim();
      }
    }
    return '';
  };

  const nama = getString('nama', 'name', 'nama_siswa', 'nama lengkap');
  if (!nama || nama.toLowerCase() === 'uji koneksi guru') return null;

  const rawScore = getString('skor_total', 'skor', 'score', 'nilai');
  const skor = Number(rawScore);

  return {
    nama,
    kelas: getString('kelas', 'class') || '-',
    absen: getString('absen', 'no_absen', 'nomor absen') || '-',
    skor_total: Number.isFinite(skor) ? skor : 0,
    era_terakhir: getString('era_terakhir', 'era') || '-',
    materi_dibaca: getString('materi_dibaca', 'materi') || '-',
    status_kelulusan: getString('status_kelulusan', 'status') || 'Dalam Proses',
    timestamp: getString('timestamp', 'waktu', 'date') || '',
  };
}

function extractRawRows(json: unknown): Record<string, unknown>[] {
  if (Array.isArray(json)) {
    // Cek apakah array 2D (baris 0 header) atau array objek
    if (json.length > 0 && Array.isArray(json[0])) {
      const headers = (json[0] as unknown[]).map((h) => String(h ?? '').trim());
      return json.slice(1).map((row) => {
        const obj: Record<string, unknown> = {};
        if (Array.isArray(row)) {
          headers.forEach((h, idx) => {
            if (h) obj[h] = row[idx];
          });
        }
        return obj;
      });
    }
    return json.filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'));
  }

  if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    for (const key of ['data', 'rows', 'leaderboard', 'records', 'values', 'result']) {
      if (Array.isArray(obj[key])) {
        return extractRawRows(obj[key]);
      }
    }
  }

  return [];
}

/**
 * Mengambil data leaderboard langsung dari Google Apps Script Web App (GET)
 * yang membaca Google Sheet, lalu mengelompokkan per siswa (skor tertinggi)
 * dan mengurutkan peringkat dari tertinggi ke terendah.
 */
export async function fetchLeaderboard(url: string): Promise<LeaderboardResult> {
  const targetUrl = (url || DEFAULT_GAS_WEBHOOK_URL).trim();
  if (!targetUrl.startsWith('http')) {
    return { ok: false, entries: [], error: 'URL Google Apps Script belum valid.' };
  }

  try {
    const separator = targetUrl.includes('?') ? '&' : '?';
    const requestUrl = `${targetUrl}${separator}action=leaderboard&t=${Date.now()}`;

    const response = await fetch(requestUrl, {
      method: 'GET',
      redirect: 'follow',
    });

    if (!response.ok) {
      return {
        ok: false,
        entries: [],
        error: `Server Google Sheet merespons status ${response.status}.`,
      };
    }

    const text = await response.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return {
        ok: false,
        entries: [],
        error:
          'Google Apps Script belum mengembalikan JSON pada fungsi doGet(e). Pastikan doGet mengembalikan data Sheet dalam format JSON.',
      };
    }

    const rawRows = extractRawRows(parsed);
    const normalized = rawRows
      .map(normalizeRecord)
      .filter((item): item is LeaderboardEntry => item !== null);

    // Deduplikasi per siswa (nama + kelas + absen) dengan mengambil skor tertinggi / terbaru
    const bestByStudent = new Map<string, LeaderboardEntry>();
    for (const entry of normalized) {
      const key = `${entry.nama.toLowerCase()}|${entry.kelas.toLowerCase()}|${entry.absen.toLowerCase()}`;
      const existing = bestByStudent.get(key);
      if (!existing) {
        bestByStudent.set(key, entry);
      } else {
        const existingTime = Date.parse(existing.timestamp) || 0;
        const entryTime = Date.parse(entry.timestamp) || 0;
        if (
          entry.skor_total > existing.skor_total ||
          (entry.skor_total === existing.skor_total && entryTime >= existingTime)
        ) {
          bestByStudent.set(key, entry);
        }
      }
    }

    const sorted = Array.from(bestByStudent.values()).sort((a, b) => {
      if (b.skor_total !== a.skor_total) return b.skor_total - a.skor_total;
      const tA = Date.parse(a.timestamp) || 0;
      const tB = Date.parse(b.timestamp) || 0;
      return tB - tA;
    });

    return { ok: true, entries: sorted };
  } catch {
    return {
      ok: false,
      entries: [],
      error:
        'Tidak dapat membaca data langsung dari Google Apps Script (periksa izin akses "Anyone" dan fungsi doGet pada Apps Script).',
    };
  }
}
