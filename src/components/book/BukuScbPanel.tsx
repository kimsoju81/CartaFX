import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CandlestickChart,
  ChevronLeft,
  ChevronRight,
  ListTree,
  RotateCcw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { BookChapter, CoreIndicatorSettings, Language } from '../../types/market';
import { getTranslations } from '../../i18n/translations';

const IDB_NAME = 'cartafx_buku_db';
const IDB_STORE = 'chapters';
const IDB_KEY = 'scb_book_v1';
const LS_BOOK_KEY = 'cartafx_buku_scb_v1';
const LS_FONT_KEY = 'cartafx_buku_font_v1';
const LS_CHAPTER_KEY = 'cartafx_buku_active_id_v1';

const FONT_SIZES = [13, 15, 17, 19] as const;

async function readBookFromIndexedDb(): Promise<BookChapter[] | null> {
  if (typeof window === 'undefined') return null;
  if ('indexedDB' in window) {
    try {
      const result = await new Promise<BookChapter[] | null>((resolve, reject) => {
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const getReq = store.get(IDB_KEY);
          getReq.onsuccess = () => {
            db.close();
            resolve(Array.isArray(getReq.result) ? (getReq.result as BookChapter[]) : null);
          };
          getReq.onerror = () => {
            db.close();
            reject(getReq.error);
          };
        };
        req.onerror = () => reject(req.error);
      });
      if (result && result.length > 0) return result;
    } catch {
      // Fall back to localStorage below
    }
  }
  try {
    const raw = window.localStorage.getItem(LS_BOOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as BookChapter[]) : null;
  } catch {
    return null;
  }
}

async function writeBookToOfflineStore(chapters: BookChapter[]): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_BOOK_KEY, JSON.stringify(chapters));
  } catch {
    // Ignore quota limits if IndexedDB succeeds
  }
  if ('indexedDB' in window) {
    try {
      await new Promise<void>((resolve, reject) => {
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(chapters, IDB_KEY);
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            reject(tx.error);
          };
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Fallback already persisted to localStorage
    }
  }
}

function validateChaptersPayload(data: unknown): BookChapter[] | null {
  if (!Array.isArray(data) || data.length === 0) return null;
  const cleaned: BookChapter[] = [];
  for (let i = 0; i < data.length; i++) {
    const item = data[i] as Partial<BookChapter> | null;
    if (!item || typeof item !== 'object') return null;
    if (typeof item.id !== 'string' || typeof item.title !== 'string' || typeof item.content !== 'string') {
      return null;
    }
    cleaned.push({
      id: item.id,
      chapterNumber: typeof item.chapterNumber === 'number' ? item.chapterNumber : i + 1,
      title: item.title,
      category: typeof item.category === 'string' ? item.category : 'Umum',
      pageRef: typeof item.pageRef === 'string' ? item.pageRef : '',
      content: item.content,
      keyRules: Array.isArray(item.keyRules) ? item.keyRules.map(String) : [],
      formulas: Array.isArray(item.formulas) ? item.formulas.map(String) : [],
      linkedIndicatorKey: item.linkedIndicatorKey,
    });
  }
  return cleaned;
}

interface BukuScbPanelProps {
  lang: Language;
  onOpenIndicator: (indicatorKey: keyof CoreIndicatorSettings) => void;
}

export const BukuScbPanel: React.FC<BukuScbPanelProps> = ({ lang, onOpenIndicator }) => {
  const t = getTranslations(lang);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [chapters, setChapters] = useState<BookChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tocOpenMobile, setTocOpenMobile] = useState(false);

  const [fontSizeIdx, setFontSizeIdx] = useState<number>(() => {
    const saved = Number(window.localStorage.getItem(LS_FONT_KEY));
    return Number.isInteger(saved) && saved >= 0 && saved < FONT_SIZES.length ? saved : 1;
  });

  const [activeId, setActiveId] = useState<string>(() => {
    return window.localStorage.getItem(LS_CHAPTER_KEY) || '';
  });

  const loadBundledDefault = async (overwriteCache: boolean) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (!overwriteCache) {
        const cached = await readBookFromIndexedDb();
        if (cached && cached.length > 0) {
          setChapters(cached);
          setActiveId((prev) => (cached.some((c) => c.id === prev) ? prev : cached[0].id));
          setLoading(false);
          return;
        }
      }

      const res = await fetch('/data/bukuScb.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const validated = validateChaptersPayload(json);
      if (!validated) throw new Error(t.bukuImportError);

      await writeBookToOfflineStore(validated);
      setChapters(validated);
      setActiveId((prev) => (validated.some((c) => c.id === prev) ? prev : validated[0].id));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.bukuLoadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBundledDefault(false);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(LS_FONT_KEY, String(fontSizeIdx));
  }, [fontSizeIdx]);

  useEffect(() => {
    if (activeId) {
      window.localStorage.setItem(LS_CHAPTER_KEY, activeId);
    }
  }, [activeId]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter((ch) => {
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.category.toLowerCase().includes(q) ||
        ch.content.toLowerCase().includes(q) ||
        ch.keyRules.some((r) => r.toLowerCase().includes(q)) ||
        ch.formulas.some((f) => f.toLowerCase().includes(q)) ||
        String(ch.chapterNumber).includes(q)
      );
    });
  }, [chapters, searchQuery]);

  const groupedToc = useMemo(() => {
    const map = new Map<string, BookChapter[]>();
    for (const ch of filteredChapters) {
      const list = map.get(ch.category) || [];
      list.push(ch);
      map.set(ch.category, list);
    }
    return Array.from(map.entries());
  }, [filteredChapters]);

  const activeIndex = useMemo(
    () => chapters.findIndex((c) => c.id === activeId),
    [chapters, activeId]
  );

  const activeChapter =
    (activeIndex >= 0 ? chapters[activeIndex] : null) || filteredChapters[0] || chapters[0] || null;

  const handleJsonUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = validateChaptersPayload(parsed);
      if (!validated) {
        setErrorMsg(t.bukuImportError);
        return;
      }
      await writeBookToOfflineStore(validated);
      setChapters(validated);
      setActiveId(validated[0].id);
      setStatusNotice(t.bukuImportSuccess);
    } catch {
      setErrorMsg(t.bukuImportError);
    }
  };

  const renderTocList = () => (
    <div className="divide-y divide-[#1E2638]/70">
      {groupedToc.length === 0 ? (
        <div className="p-4 text-xs text-slate-400">{t.bukuNoSearchMatch}</div>
      ) : (
        groupedToc.map(([category, items]) => (
          <div key={category} className="py-2">
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {category}
            </div>
            <div className="space-y-0.5 px-2">
              {items.map((ch) => {
                const isSelected = activeChapter?.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setActiveId(ch.id);
                      setTocOpenMobile(false);
                    }}
                    className={`w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-start gap-2 transition-colors ${
                      isSelected
                        ? 'bg-blue-600/20 border border-blue-500/50 text-white'
                        : 'border border-transparent text-slate-300 hover:bg-[#161C2C] hover:text-white'
                    }`}
                  >
                    <span className="text-[11px] font-mono-tabular font-bold text-blue-400 shrink-0 mt-0.5">
                      {String(ch.chapterNumber).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium leading-snug line-clamp-2">
                        {ch.title}
                      </div>
                      {ch.pageRef && (
                        <div className="text-[10px] font-mono-tabular text-slate-500 mt-0.5">
                          {ch.pageRef}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#0B0E14] overflow-hidden">
      {/* Top Toolbar */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 border-b border-[#1E2638] bg-[#111622] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-blue-400 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-white truncate">{t.bukuTitle}</h2>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-[10px] font-mono-tabular font-semibold text-emerald-300 whitespace-nowrap">
                  {t.bukuOfflineReady}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">{t.bukuSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTocOpenMobile((o) => !o)}
            className="lg:hidden min-h-[38px] px-2.5 rounded-lg bg-[#161C2C] border border-[#253047] text-xs font-medium text-slate-200 flex items-center gap-1.5 shrink-0"
          >
            <ListTree className="w-4 h-4 text-blue-400" />
            <span>{t.bukuTocTitle}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[190px] sm:w-64 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.bukuSearchPlaceholder}
              className="w-full min-h-[38px] pl-8 pr-7 rounded-lg bg-[#0B0E14] border border-[#1E2638] focus:border-blue-500 outline-none text-xs text-slate-100 placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Font Size A- / A+ */}
          <div className="flex items-center rounded-lg border border-[#1E2638] bg-[#0B0E14] overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => setFontSizeIdx((i) => Math.max(0, i - 1))}
              disabled={fontSizeIdx === 0}
              className="min-h-[38px] px-2.5 text-xs font-bold text-slate-200 hover:bg-[#161C2C] disabled:opacity-40"
            >
              A-
            </button>
            <span className="px-1.5 text-[11px] font-mono-tabular text-slate-400">
              {FONT_SIZES[fontSizeIdx]}
            </span>
            <button
              type="button"
              onClick={() => setFontSizeIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1))}
              disabled={fontSizeIdx === FONT_SIZES.length - 1}
              className="min-h-[38px] px-2.5 text-xs font-bold text-slate-200 hover:bg-[#161C2C] disabled:opacity-40"
            >
              A+
            </button>
          </div>

          {/* Import JSON */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleJsonUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[38px] px-2.5 rounded-lg bg-[#161C2C] hover:bg-[#1E2638] border border-[#253047] text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-blue-400" />
            <span>{t.bukuImportJson}</span>
          </button>

          <button
            type="button"
            onClick={() => loadBundledDefault(true)}
            title={t.bukuResetDefault}
            className="min-h-[38px] px-2.5 rounded-lg bg-[#161C2C] hover:bg-[#1E2638] border border-[#253047] text-xs font-medium text-slate-300 flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t.bukuResetDefault}</span>
          </button>
        </div>
      </div>

      {/* Notices */}
      {(errorMsg || statusNotice) && (
        <div
          className={`shrink-0 px-4 py-2 text-xs flex items-center justify-between gap-2 border-b ${
            errorMsg
              ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
              : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <span>{errorMsg || statusNotice}</span>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setStatusNotice(null);
            }}
            className="p-0.5 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Split TOC + Reader Area */}
      <div className="flex-1 min-h-0 flex relative">
        {/* Desktop TOC Sidebar */}
        <aside className="hidden lg:flex flex-col w-72 xl:w-80 shrink-0 border-r border-[#1E2638] bg-[#0F141F] min-h-0">
          <div className="px-3.5 py-2 border-b border-[#1E2638] flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
            <span className="font-semibold text-slate-200 uppercase">{t.bukuTocTitle}</span>
            <span>
              {filteredChapters.length} {t.bukuChaptersCount}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto terminal-scroll">{renderTocList()}</div>
        </aside>

        {/* Mobile Slide-Over TOC */}
        {tocOpenMobile && (
          <div className="lg:hidden absolute inset-0 z-30 flex bg-black/60">
            <div className="w-80 max-w-[85%] h-full bg-[#0F141F] border-r border-[#1E2638] flex flex-col">
              <div className="px-3.5 py-2.5 border-b border-[#1E2638] flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase">{t.bukuTocTitle}</span>
                <button
                  type="button"
                  onClick={() => setTocOpenMobile(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto terminal-scroll">{renderTocList()}</div>
            </div>
            <div className="flex-1" onClick={() => setTocOpenMobile(false)} />
          </div>
        )}

        {/* Chapter Reader Canvas */}
        <div className="flex-1 min-w-0 overflow-y-auto terminal-scroll p-4 sm:p-6">
          {loading ? (
            <div className="max-w-3xl mx-auto py-12 text-center text-xs text-slate-400">
              Memuatkan Buku SCB...
            </div>
          ) : !activeChapter ? (
            <div className="max-w-3xl mx-auto py-12 text-center text-xs text-slate-400">
              {t.bukuNoSearchMatch}
            </div>
          ) : (
            <article className="max-w-3xl mx-auto space-y-5 pb-8">
              {/* Chapter Header */}
              <div className="rounded-xl bg-[#111622] border border-[#1E2638] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-600/20 border border-blue-500/40 text-xs font-mono-tabular font-bold text-blue-300">
                      BAB {String(activeChapter.chapterNumber).padStart(2, '0')}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#161C2C] border border-[#253047] text-[11px] text-slate-300">
                      {activeChapter.category}
                    </span>
                    {activeChapter.pageRef && (
                      <span className="text-[11px] font-mono-tabular text-slate-400">
                        {activeChapter.pageRef}
                      </span>
                    )}
                  </div>

                  {activeChapter.linkedIndicatorKey && (
                    <button
                      type="button"
                      onClick={() => onOpenIndicator(activeChapter.linkedIndicatorKey!)}
                      className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <CandlestickChart className="w-3.5 h-3.5" />
                      <span>{t.bukuOpenInChart}</span>
                    </button>
                  )}
                </div>

                <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {activeChapter.title}
                </h1>
              </div>

              {/* Main Body Text */}
              <div
                className="rounded-xl bg-[#111622] border border-[#1E2638] p-4 sm:p-6 text-slate-200 leading-relaxed whitespace-pre-line"
                style={{ fontSize: `${FONT_SIZES[fontSizeIdx]}px` }}
              >
                {activeChapter.content}
              </div>

              {/* Key Rules */}
              {activeChapter.keyRules.length > 0 && (
                <div className="rounded-xl bg-[#111622] border border-[#1E2638] p-4 sm:p-5 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-300">
                    {t.bukuKeyRulesTitle}
                  </h3>
                  <ul className="space-y-2">
                    {activeChapter.keyRules.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-slate-200 leading-relaxed"
                        style={{ fontSize: `${Math.max(13, FONT_SIZES[fontSizeIdx] - 1)}px` }}
                      >
                        <span className="w-5 h-5 rounded bg-blue-600/20 border border-blue-500/40 text-[11px] font-mono-tabular font-bold text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Formulas */}
              {activeChapter.formulas.length > 0 && (
                <div className="rounded-xl bg-[#0F141F] border border-[#253047] p-4 sm:p-5 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    {t.bukuFormulasTitle}
                  </h3>
                  <div className="space-y-1.5 font-mono-tabular text-xs sm:text-[13px] text-amber-100">
                    {activeChapter.formulas.map((f, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg bg-[#0B0E14] border border-[#1E2638]"
                      >
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prev / Next Chapter Navigation */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => {
                    if (activeIndex > 0) setActiveId(chapters[activeIndex - 1].id);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#111622] hover:bg-[#161C2C] border border-[#1E2638] text-xs font-semibold text-slate-200 flex items-center gap-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.bukuPrevChapter}</span>
                </button>

                <button
                  type="button"
                  disabled={activeIndex < 0 || activeIndex >= chapters.length - 1}
                  onClick={() => {
                    if (activeIndex >= 0 && activeIndex < chapters.length - 1) {
                      setActiveId(chapters[activeIndex + 1].id);
                    }
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#111622] hover:bg-[#161C2C] border border-[#1E2638] text-xs font-semibold text-slate-200 flex items-center gap-1.5 disabled:opacity-40"
                >
                  <span>{t.bukuNextChapter}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
};
