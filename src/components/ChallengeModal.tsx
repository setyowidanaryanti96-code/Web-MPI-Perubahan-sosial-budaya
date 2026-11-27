import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  X,
  ArrowRight,
  GripVertical,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Award,
} from 'lucide-react';
import {
  ERA1_QUESTIONS,
  ERA2_CLASSIFICATION_ITEMS,
  ERA3_CASE_STUDIES,
  EraConfig,
  EraId,
} from '../data/curriculum';
import { soundFX } from '../utils/sound';

interface ChallengeModalProps {
  era: EraConfig;
  isOpen: boolean;
  onClose: () => void;
  onCompleteChallenge: (eraId: EraId, score: number) => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  era,
  isOpen,
  onClose,
  onCompleteChallenge,
}) => {
  // Era 1 MCQ state
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  // Era 2 Drag & Drop / Classification state
  const [assignments, setAssignments] = useState<Record<string, 'positif' | 'negatif' | null>>({
    'item-1': null,
    'item-2': null,
    'item-3': null,
    'item-4': null,
  });
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragSubmitted, setDragSubmitted] = useState(false);

  // Era 3 Decision Simulation state
  const [caseChoices, setCaseChoices] = useState<Record<string, string>>({});
  const [caseSubmitted, setCaseSubmitted] = useState(false);

  if (!isOpen) return null;

  // --- ERA 1 HANDLERS ---
  const era1AllAnswered = ERA1_QUESTIONS.every((q) => Boolean(mcqAnswers[q.id]));
  const era1Score = ERA1_QUESTIONS.reduce((sum, q) => {
    return sum + (mcqAnswers[q.id] === q.correctOptionId ? q.points : 0);
  }, 0);

  const handleSubmitEra1 = () => {
    if (!era1AllAnswered) return;
    setMcqSubmitted(true);
    if (era1Score >= 15) {
      soundFX.playSuccess();
    } else {
      soundFX.playError();
    }
  };

  // --- ERA 2 HANDLERS ---
  const era2AllAssigned = ERA2_CLASSIFICATION_ITEMS.every((item) => assignments[item.id] !== null);
  const era2Score = ERA2_CLASSIFICATION_ITEMS.reduce((sum, item) => {
    return sum + (assignments[item.id] === item.correctCategory ? item.points : 0);
  }, 0);

  const handleAssignItem = (itemId: string, category: 'positif' | 'negatif' | null) => {
    if (dragSubmitted) return;
    soundFX.playClick();
    setAssignments((prev) => ({ ...prev, [itemId]: category }));
  };

  const handleDropOnZone = (e: React.DragEvent, category: 'positif' | 'negatif') => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (itemId) {
      handleAssignItem(itemId, category);
    }
    setDraggedItemId(null);
  };

  const handleSubmitEra2 = () => {
    if (!era2AllAssigned) return;
    setDragSubmitted(true);
    if (era2Score >= 20) {
      soundFX.playSuccess();
    } else {
      soundFX.playError();
    }
  };

  // --- ERA 3 HANDLERS ---
  const era3AllAnswered = ERA3_CASE_STUDIES.every((c) => Boolean(caseChoices[c.id]));
  const era3Score = ERA3_CASE_STUDIES.reduce((sum, c) => {
    const selected = c.choices.find((ch) => ch.id === caseChoices[c.id]);
    return sum + (selected?.points ?? 0);
  }, 0);

  const handleSubmitEra3 = () => {
    if (!era3AllAnswered) return;
    setCaseSubmitted(true);
    soundFX.playSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="challenge-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-amber-400/35 bg-[#0b152b] p-5 shadow-2xl sm:p-7">
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold text-amber-300">
              Evaluasi Misi <span aria-hidden="true">·</span> {era.yearLabel}
            </p>
            <h2 id="challenge-modal-title" className="mt-1 text-xl font-bold text-white sm:text-2xl">
              {era.challengeTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{era.challengeInstruction}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50 hover:text-white"
            aria-label="Tutup tantangan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* BODY: ERA 1 PILIHAN GANDA */}
        {era.id === 'era1' && (
          <div className="mt-6 space-y-6">
            {ERA1_QUESTIONS.map((q, qIdx) => {
              const selected = mcqAnswers[q.id];
              const isCorrect = selected === q.correctOptionId;

              return (
                <div key={q.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
                  <p className="text-sm font-bold text-white sm:text-base">
                    <span className="mr-2 font-mono text-cyan-300">0{qIdx + 1}.</span>
                    {q.question}
                  </p>
                  <div className="mt-3.5 grid gap-2.5">
                    {q.options.map((opt) => {
                      const isChosen = selected === opt.id;
                      const isRightOption = opt.id === q.correctOptionId;

                      let optionStyle =
                        'border-slate-700/90 bg-slate-950/70 text-slate-200 hover:border-cyan-400/60';
                      if (!mcqSubmitted && isChosen) {
                        optionStyle = 'border-cyan-400 bg-cyan-500/20 text-white';
                      } else if (mcqSubmitted && isRightOption) {
                        optionStyle = 'border-emerald-400 bg-emerald-950/50 text-emerald-100';
                      } else if (mcqSubmitted && isChosen && !isRightOption) {
                        optionStyle = 'border-rose-400 bg-rose-950/50 text-rose-100';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={mcqSubmitted}
                          onClick={() => {
                            soundFX.playClick();
                            setMcqAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                          }}
                          className={`flex min-h-[44px] items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${optionStyle}`}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono text-xs font-bold uppercase text-cyan-300">
                            {opt.id}
                          </span>
                          <span className="flex-1">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {mcqSubmitted && (
                    <div
                      className={`mt-3.5 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
                        isCorrect
                          ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                          : 'border-amber-500/40 bg-amber-950/40 text-amber-100'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      )}
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              {!mcqSubmitted ? (
                <button
                  type="button"
                  disabled={!era1AllAnswered}
                  onClick={handleSubmitEra1}
                  className="ml-auto inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Periksa Jawaban Era 1
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                      Skor Era 1: {era1Score}/30
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMcqSubmitted(false);
                        setMcqAnswers({});
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Coba Ulang
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteChallenge('era1', era1Score)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-400"
                  >
                    <span>Simpan &amp; Buka Era 2026</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* BODY: ERA 2 DRAG & DROP / KLASIFIKASI DAMPAK MODERNISASI */}
        {era.id === 'era2' && (
          <div className="mt-6 space-y-5">
            {/* Unassigned Pool */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <p className="text-xs font-semibold text-cyan-300">
                Daftar Fenomena (Seret kartu ke kotak kategori di bawah, atau klik tombol + Positif / + Negatif)
              </p>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {ERA2_CLASSIFICATION_ITEMS.filter((item) => assignments[item.id] === null).map((item) => (
                  <div
                    key={item.id}
                    draggable={!dragSubmitted}
                    onDragStart={(e) => {
                      setDraggedItemId(item.id);
                      e.dataTransfer.setData('text/plain', item.id);
                    }}
                    className="flex cursor-grab flex-col justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/90 p-3.5 shadow-sm active:cursor-grabbing"
                  >
                    <div className="flex items-start gap-2.5">
                      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      <p className="text-sm font-medium text-slate-100">{item.statement}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAssignItem(item.id, 'positif')}
                        className="flex-1 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/60"
                      >
                        + Dampak Positif
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAssignItem(item.id, 'negatif')}
                        className="flex-1 rounded-lg border border-rose-500/40 bg-rose-950/40 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/60"
                      >
                        + Dampak Negatif
                      </button>
                    </div>
                  </div>
                ))}

                {ERA2_CLASSIFICATION_ITEMS.every((item) => assignments[item.id] !== null) && (
                  <p className="col-span-full py-2 text-center text-xs text-slate-400">
                    Seluruh fenomena sudah dikelompokkan. Periksa penempatan di bawah sebelum mengirimkan jawaban.
                  </p>
                )}
              </div>
            </div>

            {/* Drop Zones */}
            <div className="grid gap-4 md:grid-cols-2">
              {(['positif', 'negatif'] as const).map((category) => {
                const isPositif = category === 'positif';
                const itemsInZone = ERA2_CLASSIFICATION_ITEMS.filter(
                  (item) => assignments[item.id] === category
                );

                return (
                  <div
                    key={category}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropOnZone(e, category)}
                    className={`min-h-[190px] rounded-xl border-2 border-dashed p-4 transition-colors ${
                      isPositif
                        ? 'border-emerald-500/40 bg-emerald-950/15'
                        : 'border-rose-500/40 bg-rose-950/15'
                    }`}
                  >
                    <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2.5">
                      {isPositif ? (
                        <ThumbsUp className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <ThumbsDown className="h-4 w-4 text-rose-400" />
                      )}
                      <h3
                        className={`text-sm font-bold ${
                          isPositif ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {isPositif ? 'Dampak Positif Modernisasi' : 'Dampak Negatif Modernisasi'}
                      </h3>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {itemsInZone.length === 0 && (
                        <p className="py-6 text-center text-xs text-slate-500">
                          Seret atau tambahkan kartu fenomena ke sini
                        </p>
                      )}

                      {itemsInZone.map((item) => {
                        const isRight = item.correctCategory === category;
                        return (
                          <div
                            key={item.id}
                            className={`rounded-xl border p-3 text-xs sm:text-sm ${
                              !dragSubmitted
                                ? 'border-slate-700 bg-slate-900/90 text-slate-100'
                                : isRight
                                ? 'border-emerald-400/70 bg-emerald-950/50 text-emerald-100'
                                : 'border-rose-400/70 bg-rose-950/50 text-rose-100'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p>{item.statement}</p>
                              {!dragSubmitted && (
                                <button
                                  type="button"
                                  onClick={() => handleAssignItem(item.id, null)}
                                  className="shrink-0 rounded-md px-1.5 py-0.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
                                  title="Kembalikan ke daftar"
                                >
                                  Ubah
                                </button>
                              )}
                            </div>

                            {dragSubmitted && (
                              <p className="mt-2 flex items-start gap-1.5 text-xs opacity-90">
                                {isRight ? (
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                ) : (
                                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                                )}
                                <span>{item.explanation}</span>
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              {!dragSubmitted ? (
                <button
                  type="button"
                  disabled={!era2AllAssigned}
                  onClick={handleSubmitEra2}
                  className="ml-auto inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Periksa Klasifikasi Era 2
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                      Skor Era 2: {era2Score}/40
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDragSubmitted(false);
                        setAssignments({
                          'item-1': null,
                          'item-2': null,
                          'item-3': null,
                          'item-4': null,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Ulangi Klasifikasi
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteChallenge('era2', era2Score)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-400"
                  >
                    <span>Simpan &amp; Buka Era 2045</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* BODY: ERA 3 SIMULASI PENGAMBILAN KEPUTUSAN */}
        {era.id === 'era3' && (
          <div className="mt-6 space-y-6">
            {ERA3_CASE_STUDIES.map((study) => {
              const selectedId = caseChoices[study.id];
              const chosenObj = study.choices.find((c) => c.id === selectedId);

              return (
                <div key={study.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-cyan-200">{study.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{study.scenario}</p>

                  <div className="mt-4 grid gap-2.5">
                    {study.choices.map((choice) => {
                      const isSelected = selectedId === choice.id;
                      let style =
                        'border-slate-700 bg-slate-950/75 text-slate-200 hover:border-cyan-400/60';

                      if (!caseSubmitted && isSelected) {
                        style = 'border-cyan-400 bg-cyan-500/20 text-white';
                      } else if (caseSubmitted && choice.isBest) {
                        style = 'border-emerald-400 bg-emerald-950/50 text-emerald-100';
                      } else if (caseSubmitted && isSelected && !choice.isBest) {
                        style = 'border-amber-400 bg-amber-950/40 text-amber-100';
                      }

                      return (
                        <button
                          key={choice.id}
                          type="button"
                          disabled={caseSubmitted}
                          onClick={() => {
                            soundFX.playClick();
                            setCaseChoices((prev) => ({ ...prev, [study.id]: choice.id }));
                          }}
                          className={`flex min-h-[44px] items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${style}`}
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono text-xs font-bold uppercase text-cyan-300">
                            {choice.id}
                          </span>
                          <span className="flex-1">{choice.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {caseSubmitted && chosenObj && (
                    <div
                      className={`mt-3.5 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
                        chosenObj.isBest
                          ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                          : 'border-amber-500/40 bg-amber-950/40 text-amber-100'
                      }`}
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div>
                        <span className="font-semibold">
                          (+{chosenObj.points} poin){' '}
                        </span>
                        {chosenObj.feedback}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              {!caseSubmitted ? (
                <button
                  type="button"
                  disabled={!era3AllAnswered}
                  onClick={handleSubmitEra3}
                  className="ml-auto inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Tetapkan Keputusan Akhir
                </button>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                      Skor Era 3: {era3Score}/30
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCaseSubmitted(false);
                        setCaseChoices({});
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Ubah Keputusan
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteChallenge('era3', era3Score)}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg hover:from-amber-300 hover:to-yellow-300"
                  >
                    <Award className="h-4 w-4" />
                    <span>Selesaikan &amp; Lihat Sertifikat</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
