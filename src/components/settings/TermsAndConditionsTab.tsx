import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Heart,
  QrCode,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { Language } from '../../types/market';

const STORAGE_DUITNOW_QR_KEY = 'cartafx_duitnow_qr_v1';
const MAX_QR_FILE_BYTES = 2 * 1024 * 1024; // 2 MB safe localStorage cap

interface TermsAndConditionsTabProps {
  lang: Language;
}

function readStoredQrDataUrl(): string | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_DUITNOW_QR_KEY);
    if (!raw) return null;
    if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw)) {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframe/WebView permissions
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const TermsAndConditionsTab: React.FC<TermsAndConditionsTabProps> = ({ lang }) => {
  const isMs = lang === 'ms';
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [qrImageSrc, setQrImageSrc] = useState<string | null>(() => readStoredQrDataUrl());
  const [qrError, setQrError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setCopiedId(null);
    }, 2200);
  };

  const handleCopy = async (id: string, value: string, label: string) => {
    const ok = await copyTextSafely(value);
    if (ok) {
      setCopiedId(id);
      showToast(
        isMs ? `Disalin (${label}): ${value}` : `Copied (${label}): ${value}`
      );
    } else {
      showToast(
        isMs
          ? `Tidak dapat menyalin secara automatik: ${value}`
          : `Unable to copy automatically: ${value}`
      );
    }
  };

  const handleQrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQrError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setQrError(
        isMs
          ? 'Sila pilih fail imej PNG, JPG, atau WebP sahaja.'
          : 'Please choose a PNG, JPG, or WebP image file.'
      );
      return;
    }

    if (file.size > MAX_QR_FILE_BYTES) {
      setQrError(
        isMs
          ? 'Saiz imej terlalu besar (maksimum 2 MB).'
          : 'Image is too large (maximum 2 MB).'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(result)) {
        setQrError(
          isMs ? 'Format imej tidak disokong.' : 'Unsupported image format.'
        );
        return;
      }
      setQrImageSrc(result);
      try {
        window.localStorage.setItem(STORAGE_DUITNOW_QR_KEY, result);
      } catch {
        setQrError(
          isMs
            ? 'Imej dipaparkan tetapi storan setempat penuh.'
            : 'Image displayed, but local browser storage is full.'
        );
      }
      showToast(
        isMs
          ? 'Imej DuitNow QR berjaya dimuat naik.'
          : 'DuitNow QR image uploaded successfully.'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveQr = () => {
    setQrImageSrc(null);
    setQrError(null);
    try {
      window.localStorage.removeItem(STORAGE_DUITNOW_QR_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const standardSections = [
    {
      num: 1,
      title: isMs
        ? 'Tujuan Aplikasi & Bukan Nasihat Kewangan'
        : 'Application Purpose & Not Financial Advice',
      body: isMs
        ? 'CartaFX Terminal dibina sebagai alat bantu analisis teknikal, pembelajaran, dan paparan data pasaran masa nyata sahaja. Aplikasi ini bukan nasihat kewangan, pelaburan, atau cadangan rasmi untuk membeli atau menjual sebarang instrumen.'
        : 'CartaFX Terminal is built solely as a technical analysis, educational, and real-time market data visualization tool. This application does not constitute financial advice, investment guidance, or an official recommendation to buy or sell any instrument.',
    },
    {
      num: 2,
      title: isMs
        ? 'Risiko Dagangan Forex & Pengurusan Modal'
        : 'Forex Trading Risk & Capital Management',
      body: isMs
        ? 'Dagangan mata wang asing (Forex), komoditi, dan kripto melibatkan risiko kerugian yang tinggi. Semua keputusan dagangan, saiz lot, serta penetapan Stop Loss (SL) dan Take Profit (TP) adalah di atas tanggungjawab dan risiko pengguna sendiri.'
        : 'Foreign exchange (Forex), commodities, and cryptocurrency trading carry a high risk of financial loss. All trading decisions, position sizing, and Stop Loss (SL) / Take Profit (TP) placements remain strictly the user’s own responsibility and risk.',
    },
    {
      num: 3,
      title: isMs
        ? 'Ketepatan Data & Isyarat (Signal)'
        : 'Data & Signal Accuracy',
      body: isMs
        ? 'Harga carta, kalendar ekonomi, dan isyarat (BUY/SELL) bergantung kepada suapan API pihak ketiga. Sebarang kelewatan rangkaian, kegagalan sambungan, atau perbezaan spread broker boleh menjejaskan ketepatan isyarat dan kiraan %PL.'
        : 'Chart prices, economic calendar events, and BUY/SELL signals depend on third-party API feeds. Network latency, connection drops, or broker spread differences may impact signal timing, execution, and %PL accuracy calculations.',
    },
    {
      num: 4,
      title: isMs
        ? 'Privasi & Penyimpanan Setempat (API Key)'
        : 'Privacy & Local Storage (API Keys)',
      body: isMs
        ? 'Semua kunci API pilihan pengguna (Twelve Data, Polygon.io, Finnhub, Kalendar Ekonomi), tetapan penunjuk, dan rekod sejarah %PL disimpan secara setempat di dalam peranti pengguna (localStorage) dan tidak dihantar ke mana-mana pelayan pembina aplikasi.'
        : 'All optional user API keys (Twelve Data, Polygon.io, Finnhub, Economic Calendar), indicator preferences, and %PL history records are stored locally on your device (localStorage) and are never collected or transmitted to any developer server.',
    },
    {
      num: 5,
      title: isMs
        ? 'Had Liabiliti Pembina Aplikasi'
        : 'Limitation of Developer Liability',
      body: isMs
        ? 'Pembina aplikasi tidak akan bertanggungjawab atas sebarang kerugian kewangan, panggilan margin (Margin Call), atau kerosakan data yang berpunca daripada penggunaan aplikasi ini atau strategi di dalamnya.'
        : 'The application developer shall not be held liable for any financial losses, margin calls, or data loss arising from the use of this application or any trading strategies contained within it.',
    },
  ];

  return (
    <div className="space-y-3 text-xs relative">
      {/* Live Copy / Upload Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="sticky top-0 z-20 px-3 py-2 rounded-lg bg-emerald-600/95 border border-emerald-400/50 text-white text-[11px] font-medium shadow-lg flex items-center gap-2 backdrop-blur-sm"
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Compact Intro Banner */}
      <div className="p-3 rounded-lg bg-[#0F141F] border border-[#1E2638] flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-semibold text-white">
            {isMs
              ? 'Terma, Syarat & Penafian CartaFX Terminal'
              : 'CartaFX Terminal Terms, Conditions & Disclaimer'}
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {isMs
              ? 'Sila baca terma penggunaan, risiko dagangan, kredit buku SCB, serta saluran sumbangan pembina aplikasi di bawah.'
              : 'Please review the terms of use, trading risk disclosures, SCB book credits, and developer support channels below.'}
          </p>
        </div>
      </div>

      {/* Sections 1 to 5 */}
      {standardSections.map((section) => (
        <section
          key={section.num}
          className="p-3.5 rounded-lg bg-[#0B0E14] border border-[#1E2638] space-y-1.5"
        >
          <div className="flex items-start gap-2">
            <span className="w-5 h-5 rounded bg-[#161C2C] border border-[#253047] text-[11px] font-mono-tabular font-bold text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
              {section.num}
            </span>
            <h3 className="text-xs font-semibold text-white leading-snug pt-0.5">
              {section.title}
            </h3>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed pl-7">{section.body}</p>
        </section>
      ))}

      {/* Section 6: Book Reference & Author Credit */}
      <section className="p-3.5 rounded-lg bg-[#0B0E14] border border-blue-500/30 space-y-2">
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded bg-blue-500/15 border border-blue-500/40 text-[11px] font-mono-tabular font-bold text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
            6
          </span>
          <div className="flex items-center gap-1.5 pt-0.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <h3 className="text-xs font-semibold text-white leading-snug">
              {isMs
                ? 'Rujukan Buku & Kredit Penulis (Strategi Carta Bogel)'
                : 'Book Reference & Author Credit (Strategi Carta Bogel)'}
            </h3>
          </div>
        </div>

        <div className="pl-7 space-y-2 text-[11px] text-slate-300 leading-relaxed">
          <p>
            {isMs ? (
              <>
                Modul penunjuk SCB, jadual strategi, dan bacaan dalam tab &ldquo;Buku SCB&rdquo;
                diadaptasi daripada buku{' '}
                <strong className="text-white">
                  &ldquo;Strategi Carta Bogel (Naked Chart&apos;s Strategies)&rdquo;
                </strong>
                , Edisi Semakan Semula Mei 2016.
              </>
            ) : (
              <>
                The SCB indicator modules, strategy tables, and reading material in the &ldquo;SCB
                Book&rdquo; tab are adapted from the book{' '}
                <strong className="text-white">
                  &ldquo;Strategi Carta Bogel (Naked Chart&apos;s Strategies)&rdquo;
                </strong>
                , Revised Edition May 2016.
              </>
            )}
          </p>

          <p>
            {isMs ? (
              <>
                Kredit penuh diberikan kepada penulis asal:{' '}
                <strong className="text-white">Mohd Nur Syaitul</strong> (Maybank:{' '}
                <span className="font-mono-tabular text-amber-300">154026565302</span>). Kandungan
                ini dikreditkan dan tidak diubah suai hak milik asalnya selaras dengan syarat
                pengarang.
              </>
            ) : (
              <>
                Full credit is given to the original author:{' '}
                <strong className="text-white">Mohd Nur Syaitul</strong> (Maybank:{' '}
                <span className="font-mono-tabular text-amber-300">154026565302</span>). This
                content is attributed without altering original authorship rights in accordance with
                the author&apos;s terms.
              </>
            )}
          </p>

          <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-[#111622] border border-[#1E2638]">
            <div className="min-w-0">
              <div className="text-[10px] text-slate-400">Maybank · Mohd Nur Syaitul</div>
              <div className="text-xs font-mono-tabular font-semibold text-white">154026565302</div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('author_maybank', '154026565302', 'Maybank')}
              className={`min-h-[32px] px-2.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                copiedId === 'author_maybank'
                  ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300'
                  : 'bg-[#161C2C] hover:bg-[#1E2638] border-[#253047] text-slate-200'
              }`}
            >
              {copiedId === 'author_maybank' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{isMs ? 'Disalin' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>{isMs ? 'Salin' : 'Copy'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Section 7: Highlighted Donation & Developer Sponsorship Card */}
      <section className="p-4 rounded-xl bg-gradient-to-b from-[#131A29] to-[#0B0E14] border border-amber-500/45 shadow-lg space-y-3.5">
        <div className="flex items-start gap-2">
          <span className="w-5 h-5 rounded bg-amber-500/20 border border-amber-400/50 text-[11px] font-mono-tabular font-bold text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
            7
          </span>
          <div className="flex items-center gap-1.5 pt-0.5">
            <Heart className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <h3 className="text-xs font-semibold text-amber-200 leading-snug">
              {isMs
                ? 'Saluran Sumbangan Ikhlas & Tajaan Pembina Aplikasi'
                : 'Voluntary Contributions & Developer Sponsorship'}
            </h3>
          </div>
        </div>

        {/* Developer Info */}
        <div className="p-3 rounded-lg bg-[#0B0E14]/90 border border-[#1E2638] space-y-1">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            {isMs ? 'Nama Pembina' : 'Developer'}
          </div>
          <div className="text-xs sm:text-sm font-semibold text-white">
            Syaitul Mustakim{' '}
            <span className="text-slate-400 font-normal">
              (Pembangun CartaFX dan Penulis Buku SCB, Melaka)
            </span>
          </div>
        </div>

        {/* Bank Muamalat Account with Copy Button */}
        <div className="p-3 rounded-lg bg-[#0B0E14]/90 border border-[#1E2638] flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="text-[10px] uppercase tracking-wider text-amber-300/90 font-semibold">
              {isMs ? 'Bank · Bank Muamalat' : 'Bank · Bank Muamalat'}
            </div>
            <div className="text-[11px] text-slate-400">
              {isMs ? 'Nombor Akaun' : 'Account Number'}
            </div>
            <div className="text-sm font-mono-tabular font-bold text-white tracking-wide">
              12050055977725
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('muamalat', '12050055977725', 'Bank Muamalat')}
            className={`min-h-[38px] px-3 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
              copiedId === 'muamalat'
                ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300'
                : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/50 text-amber-200'
            }`}
          >
            {copiedId === 'muamalat' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{isMs ? 'Disalin!' : 'Copied!'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{isMs ? 'Salin' : 'Copy'}</span>
              </>
            )}
          </button>
        </div>

        {/* Touch 'n Go eWallet Account with Copy Button */}
        <div className="p-3 rounded-lg bg-[#0B0E14]/90 border border-[#1E2638] flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">
              {isMs
                ? "Sumbangan Luar Malaysia (Touch 'n Go eWallet)"
                : "International Contribution (Touch 'n Go eWallet)"}
            </div>
            <div className="text-[11px] text-slate-400">
              {isMs ? "Akaun Touch 'n Go eWallet" : "Touch 'n Go eWallet ID"}
            </div>
            <div className="text-sm font-mono-tabular font-bold text-white tracking-wide">
              182128421248
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('tng', '182128421248', "Touch 'n Go eWallet")}
            className={`min-h-[38px] px-3 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
              copiedId === 'tng'
                ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300'
                : 'bg-blue-600/20 hover:bg-blue-600/30 border-blue-500/50 text-blue-200'
            }`}
          >
            {copiedId === 'tng' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{isMs ? 'Disalin!' : 'Copied!'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{isMs ? 'Salin' : 'Copy'}</span>
              </>
            )}
          </button>
        </div>

        {/* Malaysia National QR (DuitNow QR) Display / Upload Container */}
        <div className="p-3.5 rounded-xl bg-[#0B0E14]/90 border border-[#E11D64]/45 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#F43F7E] shrink-0" />
              <div>
                <div className="text-xs font-semibold text-white">
                  Malaysia National QR (DuitNow QR)
                </div>
                <div className="text-[10px] text-slate-400">
                  {isMs
                    ? 'Imbas kod QR DuitNow atau muat naik imej QR untuk dipaparkan di sini'
                    : 'Scan the DuitNow QR code or upload your QR image to display here'}
                </div>
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleQrFileChange}
            className="hidden"
          />

          {qrImageSrc ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-full max-w-[240px] rounded-2xl p-2.5 bg-[#EC1C64] shadow-xl">
                <div className="rounded-xl bg-white p-2 flex items-center justify-center overflow-hidden">
                  <img
                    src={qrImageSrc}
                    alt="Malaysia National QR (DuitNow QR)"
                    className="w-full h-auto max-h-[220px] object-contain rounded-lg"
                  />
                </div>
                <div className="pt-2 pb-0.5 text-center text-[11px] font-bold tracking-wider text-white uppercase">
                  MALAYSIA NATIONAL QR
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[34px] px-3 rounded-md bg-[#161C2C] hover:bg-[#1E2638] border border-[#253047] text-[11px] font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[#F43F7E]" />
                  <span>{isMs ? 'Tukar Imej QR' : 'Change QR Image'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemoveQr}
                  className="min-h-[34px] px-3 rounded-md bg-[#161C2C] hover:bg-rose-500/15 border border-[#253047] hover:border-rose-500/50 text-[11px] font-medium text-slate-300 hover:text-rose-300 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isMs ? 'Buang' : 'Remove'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center gap-2.5 py-5 px-4 rounded-xl border border-dashed border-[#E11D64]/50 bg-[#111622]/70">
              <div className="w-12 h-12 rounded-xl bg-[#EC1C64]/15 border border-[#EC1C64]/45 flex items-center justify-center">
                <QrCode className="w-6 h-6 text-[#F43F7E]" />
              </div>
              <div className="space-y-0.5 max-w-xs">
                <div className="text-xs font-semibold text-white">
                  {isMs
                    ? 'Ruang Kod Malaysia National QR (DuitNow QR)'
                    : 'Malaysia National QR (DuitNow QR) Slot'}
                </div>
                <p className="text-[11px] text-slate-400">
                  {isMs
                    ? 'Muat naik imej DuitNow QR anda (PNG/JPG) untuk dipaparkan terus di dalam kad ini.'
                    : 'Upload your DuitNow QR image (PNG/JPG) to display it directly inside this card.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-4 rounded-md bg-[#EC1C64] hover:bg-[#D6185B] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isMs ? 'Muat Naik DuitNow QR' : 'Upload DuitNow QR'}</span>
              </button>
            </div>
          )}

          {qrError && (
            <p className="text-[11px] text-rose-300 text-center">{qrError}</p>
          )}
        </div>
      </section>
    </div>
  );
};
