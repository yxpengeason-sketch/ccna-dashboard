import React, { useState, useEffect } from 'react';
import { Question, RuntimeQuestion, WrongBookStore } from '../types';
import { MODULE_META } from '../data/ccnaData';
import {
  prepareRuntimeQuestion,
  shuffleArray,
  getOptionLetter,
  formatOptionsText,
  recordWrong,
  resolveWrong,
  getUnresolvedWrongQuizList
} from '../utils/quizUtils';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

interface QuizDrillProps {
  allQuestions: Question[];
  wrongbook: WrongBookStore;
  onUpdateWrongbook: () => void;
  initialMode?: string | number;
}

export const QuizDrill: React.FC<QuizDrillProps> = ({
  allQuestions,
  wrongbook,
  onUpdateWrongbook,
  initialMode = 'all'
}) => {
  const [filterMode, setFilterMode] = useState<string | number>(initialMode);
  const [runtimeQuestions, setRuntimeQuestions] = useState<RuntimeQuestion[]>([]);
  const [userPicks, setUserPicks] = useState<Record<number, number[]>>({});
  const [submittedCards, setSubmittedCards] = useState<Record<number, boolean>>({});
  const [multiDraftPicks, setMultiDraftPicks] = useState<Record<number, number[]>>({});

  const unresolvedCount = getUnresolvedWrongQuizList(allQuestions).length;
  void wrongbook;

  const initQuiz = (mode: string | number) => {
    setFilterMode(mode);
    let pool: Question[] = [];

    if (mode === 'wrongbook') {
      pool = getUnresolvedWrongQuizList(allQuestions);
    } else if (mode === 'all') {
      pool = allQuestions;
    } else {
      pool = allQuestions.filter(q => q.m === mode);
    }

    const shuffled = shuffleArray(pool);
    const prepared = shuffled.map(prepareRuntimeQuestion);

    setRuntimeQuestions(prepared);
    setUserPicks({});
    setSubmittedCards({});
    setMultiDraftPicks({});
  };

  useEffect(() => {
    initQuiz(filterMode);
  }, []);

  const handleSelectSingle = (qIdx: number, optIdx: number) => {
    if (submittedCards[qIdx]) return;
    const q = runtimeQuestions[qIdx];
    if (!q) return;

    setUserPicks(prev => ({ ...prev, [qIdx]: [optIdx] }));
    setSubmittedCards(prev => ({ ...prev, [qIdx]: true }));

    const isCorrect = optIdx === q.a;
    if (isCorrect) {
      resolveWrong(q.raw);
    } else {
      recordWrong(q, optIdx);
    }
    onUpdateWrongbook();
  };

  const handleToggleMulti = (qIdx: number, optIdx: number) => {
    if (submittedCards[qIdx]) return;
    const q = runtimeQuestions[qIdx];
    if (!q) return;

    const draft = multiDraftPicks[qIdx] || [];
    let nextDraft: number[];

    if (draft.includes(optIdx)) {
      nextDraft = draft.filter(x => x !== optIdx);
    } else {
      if (draft.length < q.requiredCount) {
        nextDraft = [...draft, optIdx].sort((a, b) => a - b);
      } else {
        nextDraft = draft;
      }
    }
    setMultiDraftPicks(prev => ({ ...prev, [qIdx]: nextDraft }));
  };

  const handleSubmitMulti = (qIdx: number) => {
    if (submittedCards[qIdx]) return;
    const q = runtimeQuestions[qIdx];
    const draft = multiDraftPicks[qIdx] || [];
    if (!q || draft.length !== q.requiredCount) return;

    setUserPicks(prev => ({ ...prev, [qIdx]: draft }));
    setSubmittedCards(prev => ({ ...prev, [qIdx]: true }));

    const correctSorted = (q.a as number[]).slice().sort((a, b) => a - b);
    const userSorted = draft.slice().sort((a, b) => a - b);
    const isCorrect =
      correctSorted.length === userSorted.length &&
      correctSorted.every((v, i) => v === userSorted[i]);

    if (isCorrect) {
      resolveWrong(q.raw);
    } else {
      recordWrong(q, draft);
    }
    onUpdateWrongbook();
  };

  // Metrics
  const answeredTotal = Object.keys(submittedCards).length;
  let correctTotal = 0;
  runtimeQuestions.forEach((q, idx) => {
    if (submittedCards[idx]) {
      const picks = userPicks[idx] || [];
      if (q.isMulti) {
        const correctPicks = (q.a as number[]).slice().sort((a, b) => a - b);
        const userSorted = picks.slice().sort((a, b) => a - b);
        if (
          correctPicks.length === userSorted.length &&
          correctPicks.every((v, i) => v === userSorted[i])
        ) {
          correctTotal++;
        }
      } else {
        if (picks.length === 1 && picks[0] === q.a) {
          correctTotal++;
        }
      }
    }
  });

  const accuracy = answeredTotal > 0 ? Math.round((correctTotal / answeredTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Page Header & Filter Controls */}
      <div className="pb-5 border-b border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              題庫分章練習
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              依官方考綱模組即時作答與對照詳解，答錯自動記錄至錯題本
            </p>
          </div>

          <button
            onClick={() => initQuiz(filterMode)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-slate-800 bg-slate-900 text-slate-300 hover:text-slate-100 hover:border-slate-700 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重新洗牌</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => initQuiz('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
              filterMode === 'all'
                ? 'border-sky-500 bg-sky-500/15 text-sky-400 font-semibold'
                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            全題庫 ({allQuestions.length})
          </button>

          {MODULE_META.map(m => (
            <button
              key={m.id}
              onClick={() => initQuiz(m.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === m.id
                  ? 'border-sky-500 bg-sky-500/15 text-sky-400 font-semibold'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.fullName}
            </button>
          ))}

          <button
            onClick={() => initQuiz('wrongbook')}
            disabled={unresolvedCount === 0}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              filterMode === 'wrongbook'
                ? 'border-rose-500 bg-rose-500/15 text-rose-400 font-semibold cursor-pointer'
                : unresolvedCount === 0
                ? 'opacity-40 border-slate-800 bg-slate-900 text-slate-600 cursor-not-allowed'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-400 hover:border-rose-500/50 cursor-pointer'
            }`}
          >
            錯題重練 ({unresolvedCount})
          </button>
        </div>
      </div>

      {/* Unified KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800 rounded-lg border border-slate-800 bg-slate-900">
        <div className="p-4">
          <div className="text-xs text-slate-400">題庫總數</div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-100 tabular-nums">
            {runtimeQuestions.length}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-400">已作答</div>
          <div className="mt-1 text-xl font-bold font-mono text-sky-400 tabular-nums">
            {answeredTotal}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-400">答對題數</div>
          <div className="mt-1 text-xl font-bold font-mono text-emerald-400 tabular-nums">
            {correctTotal}
          </div>
        </div>

        <div className="p-4">
          <div className="text-xs text-slate-400">正確率</div>
          <div className="mt-1 text-xl font-bold font-mono text-amber-400 tabular-nums">
            {answeredTotal > 0 ? `${accuracy}%` : '—'}
          </div>
        </div>
      </div>

      {/* Zero State */}
      {runtimeQuestions.length === 0 && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-10 text-center">
          <CheckCircle2 className="h-7 w-7 text-emerald-400 mx-auto mb-2.5" />
          <h3 className="text-base font-semibold text-slate-100 mb-1">
            目前沒有待攻克的錯題
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mb-4">
            所有錯題都已答對克服，可切回全題庫練習或進行模擬抽考。
          </p>
          <button
            onClick={() => initQuiz('all')}
            className="px-4 py-2 rounded-md bg-sky-600 text-xs font-medium text-white hover:bg-sky-500 cursor-pointer"
          >
            切回全題庫練習
          </button>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {runtimeQuestions.map((q, qIdx) => {
          const isDone = submittedCards[qIdx];
          const picks = userPicks[qIdx] || [];
          const draft = multiDraftPicks[qIdx] || [];
          const isCorrect =
            isDone &&
            (q.isMulti
              ? (q.a as number[]).slice().sort().join('') === picks.slice().sort().join('')
              : picks[0] === q.a);

          return (
            <div
              key={qIdx}
              className={`rounded-lg border p-5 bg-slate-900 ${
                isDone
                  ? isCorrect
                    ? 'border-emerald-500/30'
                    : 'border-rose-500/30'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-sky-400">Q{qIdx + 1}.</span>
                  <span className="text-slate-300 font-medium">
                    {MODULE_META[q.m]?.name || '考綱'}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className={q.isMulti ? 'text-amber-400 font-medium' : 'text-slate-400'}>
                    {q.isMulti ? `複選題 (需選 ${q.requiredCount} 項)` : '單選題'}
                  </span>
                </div>

                {isDone && (
                  <div>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> 答對
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400">
                        <XCircle className="h-3.5 w-3.5" /> 答錯
                      </span>
                    )}
                  </div>
                )}
              </div>

              <p className="text-sm font-semibold text-slate-100 leading-relaxed mb-4">
                {q.q}
              </p>

              <div className="space-y-2">
                {q.o.map((optText, optIdx) => {
                  const isAnswer = q.isMulti
                    ? (q.a as number[]).includes(optIdx)
                    : optIdx === q.a;
                  const isPicked = picks.includes(optIdx);
                  const isDraft = draft.includes(optIdx);

                  let optClass = 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-200';

                  if (isDone) {
                    if (isAnswer) {
                      optClass = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200';
                    } else if (isPicked && !isAnswer) {
                      optClass = 'border-rose-500/50 bg-rose-500/10 text-rose-200';
                    } else {
                      optClass = 'border-slate-800 bg-slate-950/30 text-slate-500';
                    }
                  } else if (q.isMulti && isDraft) {
                    optClass = 'border-sky-500 bg-sky-500/10 text-slate-100';
                  }

                  return (
                    <button
                      key={optIdx}
                      disabled={isDone}
                      onClick={() =>
                        q.isMulti ? handleToggleMulti(qIdx, optIdx) : handleSelectSingle(qIdx, optIdx)
                      }
                      className={`w-full flex items-start gap-3 rounded-md border p-3 text-left text-xs leading-normal transition-colors cursor-pointer ${optClass}`}
                    >
                      <div className="font-mono font-bold shrink-0 pt-0.5">
                        {getOptionLetter(optIdx)}.
                      </div>
                      <div className="flex-1">{optText}</div>
                    </button>
                  );
                })}
              </div>

              {q.isMulti && !isDone && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleSubmitMulti(qIdx)}
                    disabled={draft.length !== q.requiredCount}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      draft.length === q.requiredCount
                        ? 'bg-sky-600 text-white hover:bg-sky-500 cursor-pointer'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    確認送出 ({draft.length}/{q.requiredCount})
                  </button>
                </div>
              )}

              {isDone && (
                <div className="mt-4 rounded-md bg-slate-950 border border-slate-800 p-3.5 text-xs leading-relaxed">
                  <div className="font-semibold text-slate-400 mb-1">
                    正確解答：{formatOptionsText(q, q.a)}
                  </div>
                  <div className="text-slate-300">{q.e}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
