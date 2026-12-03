import React, { useState } from 'react';
import { WrongBookStore } from '../types';
import { MODULE_META } from '../data/ccnaData';
import { clearWrongBookStorage } from '../utils/quizUtils';
import { Trash2, Search, CheckCircle2, RotateCcw, AlertTriangle, X, XCircle } from 'lucide-react';

interface WrongBookViewProps {
  wrongbook: WrongBookStore;
  onUpdateWrongbook: () => void;
  onStartRequiz: () => void;
}

export const WrongBookView: React.FC<WrongBookViewProps> = ({
  wrongbook,
  onUpdateWrongbook,
  onStartRequiz
}) => {
  const [filter, setFilter] = useState<'all' | 'unresolved' | 'resolved'>('all');
  const [search, setSearch] = useState<string>('');
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  const entries = Object.entries(wrongbook);
  const totalCount = entries.length;
  const unresolvedCount = entries.filter(([, it]) => !it.resolved).length;
  const resolvedCount = totalCount - unresolvedCount;

  const filteredEntries = entries.filter(([, it]) => {
    if (filter === 'unresolved' && it.resolved) return false;
    if (filter === 'resolved' && !it.resolved) return false;
    if (search.trim()) {
      const qText = (it.q || '').toLowerCase();
      const expText = (it.e || '').toLowerCase();
      const s = search.toLowerCase();
      if (!qText.includes(s) && !expText.includes(s)) return false;
    }
    return true;
  });

  const handleClear = () => {
    clearWrongBookStorage();
    onUpdateWrongbook();
    setShowClearConfirm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="pb-5 border-b border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              錯題本
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>累計 <strong className="font-mono text-slate-200">{totalCount}</strong> 題</span>
              <span aria-hidden="true">·</span>
              <span>待攻克 <strong className="font-mono text-rose-400">{unresolvedCount}</strong> 題</span>
              <span aria-hidden="true">·</span>
              <span>已攻克 <strong className="font-mono text-emerald-400">{resolvedCount}</strong> 題</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onStartRequiz}
              disabled={unresolvedCount === 0}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors ${
                unresolvedCount > 0
                  ? 'bg-rose-600 text-white hover:bg-rose-500 cursor-pointer'
                  : 'bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>錯題專項抽測 ({unresolvedCount})</span>
            </button>

            {totalCount > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-slate-800 bg-slate-900 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>清空</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-md border border-slate-800">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                filter === 'all' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              全部 ({totalCount})
            </button>
            <button
              onClick={() => setFilter('unresolved')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                filter === 'unresolved'
                  ? 'bg-rose-500/15 text-rose-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              未攻克 ({unresolvedCount})
            </button>
            <button
              onClick={() => setFilter('resolved')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                filter === 'resolved'
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              已攻克 ({resolvedCount})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="搜尋錯題關鍵字..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-md border border-slate-800 bg-slate-900 pl-9 pr-8 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="清除搜尋"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-500 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredEntries.length === 0 && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-10 text-center">
          <CheckCircle2 className="h-7 w-7 text-emerald-400 mx-auto mb-2.5" />
          <h3 className="text-base font-semibold text-slate-100 mb-1">
            {totalCount === 0 ? '目前尚無錯題紀錄' : '無符合篩選條件的錯題'}
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {totalCount === 0
              ? '隨機抽題模擬或分章練習答錯時，題目會自動記錄於此處以利覆盤。'
              : '請清除搜尋關鍵字或切換篩選狀態查看其他錯題。'}
          </p>
        </div>
      )}

      {/* Wrong Items List */}
      <div className="space-y-4">
        {filteredEntries.map(([key, it]) => {
          const modName = MODULE_META[it.m]?.name || '考綱單元';

          return (
            <div
              key={key}
              className={`rounded-lg border p-5 bg-slate-900 ${
                it.resolved
                  ? 'border-slate-800 opacity-80'
                  : 'border-rose-500/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-sky-400">{modName}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-400 font-mono">
                    累計答錯 {it.count} 次
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-500">最近作答：{it.last}</span>
                </div>

                {it.resolved ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> 已攻克
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400">
                    <XCircle className="h-3.5 w-3.5" /> 待加強
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-slate-100 leading-relaxed mb-3">
                {it.q}
              </p>

              <div className="space-y-1.5 mb-3 text-xs">
                <div className="rounded-md bg-rose-500/10 border border-rose-500/20 p-2.5 text-rose-300">
                  <span className="font-semibold text-rose-400">你的作答：</span>
                  {it.yourAns}
                </div>
                <div className="rounded-md bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-emerald-300">
                  <span className="font-semibold text-emerald-400">正確解答：</span>
                  {it.correct}
                </div>
              </div>

              <div className="rounded-md bg-slate-950 border border-slate-800 p-3 text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-slate-400">解析：</span>
                {it.e}
              </div>
            </div>
          );
        })}
      </div>

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-800 bg-slate-900 p-6">
            <div className="flex items-center gap-2.5 text-rose-400 mb-3">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-base font-semibold text-slate-100">確定清空所有錯題？</h3>
            </div>
            <p className="text-xs text-slate-300 mb-5 leading-relaxed">
              此操作將清除全部 <strong className="font-mono">{totalCount}</strong> 筆錯題與弱點分析資料，且無法復原。
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="rounded-md border border-slate-800 bg-slate-950 px-4 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleClear}
                className="rounded-md bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500 cursor-pointer"
              >
                確定清空
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
