import React, { useState, useEffect } from 'react';
import { LAB_MODULES } from '../data/labsData';
import { Search, ChevronDown, Terminal, Copy, Check, X } from 'lucide-react';

interface IosLabsViewProps {
  initialKeyword?: string;
}

export const IosLabsView: React.FC<IosLabsViewProps> = ({ initialKeyword = '' }) => {
  const [activeModuleIdx, setActiveModuleIdx] = useState<string | number>('all');
  const [searchTerm, setSearchTerm] = useState<string>(initialKeyword);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSearchTerm(initialKeyword);
    if (initialKeyword) {
      setActiveModuleIdx('all');
    }
  }, [initialKeyword]);

  const totalLabs = LAB_MODULES.reduce((sum, m) => sum + m.items.length, 0);

  const handleCopy = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const filterLabs = (items: typeof LAB_MODULES[0]['items']) => {
    if (!searchTerm.trim()) return items;
    const kw = searchTerm.trim().toLowerCase();
    return items.filter(
      l =>
        l.title.toLowerCase().includes(kw) ||
        l.cfg.toLowerCase().includes(kw) ||
        l.verify.toLowerCase().includes(kw)
    );
  };

  const filteredModules = LAB_MODULES.map((m, idx) => ({
    ...m,
    idx,
    items: filterLabs(m.items)
  })).filter(m => {
    if (activeModuleIdx !== 'all' && activeModuleIdx !== m.idx) return false;
    return m.items.length > 0;
  });

  const matchedCount = filteredModules.reduce((sum, m) => sum + m.items.length, 0);

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="pb-5 border-b border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              Cisco IOS 指令與排錯演練
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{totalLabs} 組 IOS-XE 配置與驗證指令範本</span>
              {searchTerm.trim() && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-sky-400">
                    符合 {matchedCount} 組
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="搜尋 ospf, vlan, helper, rsa, standby..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full rounded-md border border-slate-800 bg-slate-900 pl-9 pr-8 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="清除搜尋關鍵字"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-500 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Module Filters */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveModuleIdx('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeModuleIdx === 'all'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            全部 ({totalLabs})
          </button>

          {LAB_MODULES.map((m, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => setActiveModuleIdx(idx)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeModuleIdx === idx
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {m.moduleName} ({m.items.length})
            </button>
          ))}
        </div>
      </div>

      {/* Labs List */}
      {filteredModules.length === 0 ? (
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-10 text-center space-y-3">
          <p className="text-sm text-slate-300">
            找不到與「<span className="font-mono font-semibold text-sky-400">{searchTerm}</span>」相關的 IOS 指令範本
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setActiveModuleIdx('all');
            }}
            className="px-3.5 py-1.5 rounded-md border border-slate-700 bg-slate-950 text-xs font-medium text-slate-200 hover:border-slate-600 cursor-pointer"
          >
            清除篩選條件
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredModules.map(mGroup => (
            <section key={mGroup.moduleName} className="space-y-3">
              <div className="flex items-baseline justify-between pb-2 border-b border-slate-800">
                <h2 className="text-sm font-semibold text-slate-100">
                  {mGroup.moduleName}
                </h2>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {mGroup.items.length} Labs
                </span>
              </div>

              <div className="space-y-3">
                {mGroup.items.map((lab, lIdx) => {
                  const labKey = `${mGroup.moduleName}_${lIdx}`;
                  return (
                    <details
                      key={lIdx}
                      open={Boolean(searchTerm) || activeModuleIdx !== 'all'}
                      className="group rounded-lg border border-slate-800 bg-slate-900 overflow-hidden"
                    >
                      <summary className="px-4 py-3 font-semibold text-xs sm:text-sm text-slate-100 hover:bg-slate-800/40 cursor-pointer list-none flex items-center justify-between gap-2">
                        <span>{lab.title}</span>
                        <ChevronDown className="h-4 w-4 text-slate-500 shrink-0 transition-transform duration-150 group-open:rotate-180" />
                      </summary>

                      <div className="border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
                        {/* Configuration */}
                        <div className="bg-slate-950/60">
                          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800/80 text-[11px] font-mono text-slate-400">
                            <span className="flex items-center gap-1.5 font-medium text-sky-400">
                              <Terminal className="h-3 w-3" /> Configuration
                            </span>
                            <button
                              type="button"
                              onClick={e => handleCopy(lab.cfg, `cfg_${labKey}`, e)}
                              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-100 cursor-pointer"
                            >
                              {copiedId === `cfg_${labKey}` ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedId === `cfg_${labKey}` ? '已複製' : '複製'}</span>
                            </button>
                          </div>
                          <pre className="p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                            {lab.cfg}
                          </pre>
                        </div>

                        {/* Verification */}
                        <div className="bg-slate-950/40">
                          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800/80 text-[11px] font-mono text-slate-400">
                            <span className="font-medium text-emerald-400">
                              Verification &amp; Troubleshooting
                            </span>
                            <button
                              type="button"
                              onClick={e => handleCopy(lab.verify, `ver_${labKey}`, e)}
                              className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-100 cursor-pointer"
                            >
                              {copiedId === `ver_${labKey}` ? (
                                <Check className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedId === `ver_${labKey}` ? '已複製' : '複製'}</span>
                            </button>
                          </div>
                          <pre className="p-4 text-xs font-mono text-slate-300 leading-relaxed overflow-x-auto whitespace-pre-wrap">
                            {lab.verify}
                          </pre>
                        </div>
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
