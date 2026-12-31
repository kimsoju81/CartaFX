# Strategi Carta Bogel (SCB) — CartaFX Terminal

Aplikasi web progresif (**PWA**) dan terminal carta Forex & kripto masa nyata yang dibina untuk kegunaan dalam talian dan **mod luar talian penuh (offline-first)** termasuk pembungkusan WebView / APK Android.

![Ikon Aplikasi SCB](/pwa-192x192.png)

## Ringkasan Ciri Utama

1. **Carta & Lukisan Interaktif (`Carta`)**
   - Menyokong **21 pasangan** (7 Major, 12 Cross/Minor, `XAU/USD`, dan `BTC/USDT`) dengan ketepatan `pipSize` dan titik perpuluhan automatik.
   - Rangka masa: `1m`, `5m`, `15m`, `30m`, `1H`, `4H`, `1D`.
   - **Penunjuk Teras**: Moving Average (SMA / EMA / LWMA), MACD (lalai `5, 13, 2` + pratetap pantas), Bollinger Bands, Stochastic Oscillator, RSI, ATR, Ichimoku Cloud, dan Alligator (`50 / 13 / 4` EMA).
   - **Penunjuk SCB**: 22 strategi dari buku *Strategi Carta Bogel* (termasuk *Kaedah Malas*, *Kaedah Xlitang Malas*, *Kaedah Rugi 1000*, *ABO*, *LBO*, *USBO*, *CaReS*, *SoNaR*, *Bar Ahad*, *Asas Dagang Jurang*, dan lain-lain).

2. **Senarai Pantau (`Senarai Pantau`)**
   - Penjejakan harga langsung merentas semua pasangan utama, silang, emas, dan kripto dengan pemilih pasangan mesra skrin sentuh.

3. **Kalendar Ekonomi & Amaran Awal (`Kalendar Ekonomi`)**
   - Penapis impak (`High`, `Medium`, `Low`, `Holiday`), lencana amaran awal berdetik masa nyata pada bar atas, serta penanda berita langsung di atas carta.

4. **Enjin Isyarat Pertemuan Masa Nyata (`Isyarat`)**
   - Validasi ketat: pilih **2–3 Penunjuk Teras** dan **2–3 Penunjuk SCB**.
   - **Peraturan Kesahihan 75%**: setiap isyarat BUY/SELL mempunyai tempoh sah laku tepat `75%` daripada rangka masa (`1m` = 45s, `5m` = 3m 45s, `15m` = 11m 15s, `30m` = 22m 30s, `1H` = 45m, `4H` = 3j, `1D` = 18j) dengan pemasa undur langsung.
   - Perlindungan anti-isyarat palsu (langgar SL, penurunan pertemuan, lonjakan melebihi `1.5× ATR`, dan amaran kelewatan > `50%` TP).
   - **Jadual Ketepatan `%PL` FIFO**: merekod keputusan `PROFIT` (TP dicapai) dan `LOSS` (SL dilanggar) dalam `localStorage` (`cartafx_signal_outcomes_v1`) dengan had tetingkap FIFO mengikut rangka masa (`1m`/`5m`: 50, `15m`/`30m`: 30, `1H`: 12, `4H`: 6, `1D`: 3).
   - Butang tab **Isyarat** berkelip **hijau (`#22c55e`)** untuk BUY dan **merah (`#ef4444`)** untuk SELL selagi isyarat aktif.

5. **Pembaca Buku SCB Luar Talian (`Buku SCB`)**
   - Mengandungi teks rujukan *Strategi Carta Bogel* daripada `/data/bukuScb.json` yang disimpan ke dalam **IndexedDB** (`cartafx_buku_db` / store `chapters` / kunci `scb_book_v1`) dengan sandaran `localStorage` (`cartafx_buku_scb_v1`).
   - Menyokong carian bab, tetapan saiz fon, dan import fail `.json`/`.scb`.

6. **Always-On Display, Bunyi "Ding" & Jambatan `AndroidNotifier`**
   - **Screen Wake Lock API** (Always-On Display) memastikan skrin kekal hidup semasa memantau carta dan isyarat.
   - Bunyi loceng **"ding"** tunggal melalui Web Audio API apabila isyarat baharu atau amaran berita baharu muncul.
   - Jambatan natif **`window.AndroidNotifier`** dengan dua saluran:
     - `cartafx_signals_channel` (*Isyarat Dagangan*, `IMPORTANCE_HIGH = 4`)
     - `cartafx_calendar_channel` (*Kalendar Ekonomi*, `IMPORTANCE_HIGH = 4`)
   - Jika tiada jambatan WebView natif, aplikasi secara automatik menggunakan `ServiceWorkerRegistration.showNotification` (Chrome Android) atau Web Notification API.

---

## Aset Ikon & Splash Screen

Semua aset dijana daripada imej rasmi **Strategi Carta Bogel (SCB)** (`public/assets/aistudio/1798685505148_57d9df7f.jpg`):

| Fail | Saiz | Kegunaan |
| :--- | :--- | :--- |
| `public/pwa-192x192.png` | `192×192` | Ikon PWA (`purpose: "any"`), favicon, notifikasi push & shortcut |
| `public/pwa-512x512.png` | `512×512` | Ikon PWA beresolusi tinggi (`purpose: "any"`) & skrin splash |
| `public/pwa-maskable-512x512.png` | `512×512` | Ikon adaptif Android dengan zon selamat (`purpose: "maskable"`) |
| `public/apple-touch-icon.png` | `180×180` | Ikon skrin utama iOS Safari |
| `public/splash-scb.png` | `1080×1920` | Imej skrin pelancaran (`apple-touch-startup-image`) |
| `public/screenshots/scb-desktop.png` | `1280×720` | Tangkap layar manifest (`form_factor: "wide"`) |
| `public/screenshots/scb-mobile.png` | `720×1280` | Tangkap layar manifest (`form_factor: "narrow"`) |

---

## Ciri `public/manifest.json` & Web Platform APIs

`public/manifest.json` mengandungi ahli standard dan lanjutan penuh berikut:

- **`icons`**: dipisahkan antara `"any"` (`180×180`, `192×192`, `512×512`) dan `"maskable"` (`512×512`).
- **`screenshots`**: paparan `wide` (desktop) dan `narrow` (mudah alih) untuk dialog pemasangan PWA.
- **`scope_extensions`**: mengekalkan skop PWA merentas domain dev dan domain kongsi aplikasi.
- **`related_applications`**: rujukan `webapp` dan pakej Android `my.scb.cartafx.terminal` (`prefer_related_applications: false`).
- **`iarc_rating_id`**: medan kod penarafan umur IARC (`e84b072d-71b3-4d3e-86ae-31a8ce4e53b7` — gantikan dengan kod rasmi apabila didaftarkan di stor aplikasi).
- **`file_handlers`**: membuka fail `.json` / `.scb` terus ke tab **Buku SCB**.
- **`launch_handler`**: `client_mode: ["focus-existing", "auto"]` untuk memfokus tetingkap sedia ada.
- **`protocol_handlers`**: sokongan pautan khas `web+scb://` dan `web+cartafx://`.
- **`share_target`**: menerima teks/pautan yang dikongsi daripada aplikasi lain melalui parameter GET.
- **`widgets`**: kad adaptif Windows (`public/widgets/scb-widget-template.json` & `public/widgets/scb-widget-data.json`).
- **`edge_side_panel`**: `preferred_width: 420` untuk bar sisi Microsoft Edge.
- **`display_override` & `tab_strip`**: menyokong mod `"tabbed"`, `"window-controls-overlay"`, dan `"standalone"`.
- **`note_taking`**: `new_note_url: "/?action=new-note"` untuk integrasi nota pantas OS.
- **`shortcuts`**: pintasan terus ke *Isyarat*, *Buku SCB*, *Kalendar Ekonomi*, dan *Nota Baru*.

### Service Worker Bersepadu (`public/sw.js`)
- **Offline-First Caching**: melakukan pra-cache ke atas shell aplikasi (`/` dan `/index.html`), `/manifest.json`, `/data/bukuScb.json`, semua ikon, splash screen, tangkap layar, dan aset widget. Fail JS/CSS Vite yang dibina disimpan secara automatik ke dalam cache semasa muatan pertama.
- **Background Sync API (`sync`)**: tag `scb-sync-queue` untuk menyegerakkan semula `/data/bukuScb.json` dan data widget apabila sambungan pulih.
- **Periodic Background Sync API (`periodicsync`)**: tag `scb-refresh-data` untuk menyegarkan data cache secara berkala di latar belakang.
- **Web Push Notifications API (`push` & `notificationclick`)**: memaparkan notifikasi tolak sistem dan membuka tab yang berkaitan apabila diklik.
- **Windows Widgets (`widgetinstall` & `widgetclick`)**: mengemas kini kad adaptif widget secara automatik.

*(Fail `public/sw-notifications.js` dikekalkan sebagai shim yang memanggil `importScripts('/sw.js')` demi keserasian dengan cache terdahulu.)*

---

## Mod Luar Talian Penuh (PWA & APK Android)

1. Buka aplikasi sekurang-kurangnya sekali semasa ada sambungan internet supaya Service Worker (`public/sw.js`) memuat turun semua aset statik, ikon, dan `/data/bukuScb.json`, serta **Buku SCB** disimpan ke **IndexedDB**.
2. Tekan butang **Pasang** pada bar atas (atau dalam **Tetapan**) — di Android/Chrome pilih *Install*, di iOS Safari pilih *Share → Add to Home Screen*.
3. Apabila dibuka tanpa internet:
   - Aplikasi akan dilancarkan serta-merta dengan skrin splash **Strategi Carta Bogel (SCB)**.
   - Sepanduk **Mod Luar Talian** akan dipaparkan secara kemas di bawah bar atas.
   - **Buku SCB**, lukisan carta tersimpan, rekod ketepatan `%PL` FIFO, dan tetapan kekal berfungsi 100% tanpa internet. Data carta langsung (`/api/*`) akan bersambung semula secara automatik sebaik sahaja sambungan internet pulih.
4. Untuk pembinaan tempatan:
   ```bash
   npm install
   npm run build
   ```
   Semua aset PWA (`manifest.json`, `sw.js`, ikon, tangkap layar, widget, dan `data/bukuScb.json`) akan disalin secara automatik ke dalam folder `dist/` untuk digunakan sebagai WebApp atau dibungkus ke dalam **APK Android (TWA / WebView)**.

---

## Penafian

Aplikasi ini adalah alat analisis dan pendidikan teknikal sahaja. Kandungan buku *Strategi Carta Bogel* dikreditkan kepada pengarang asal (**Muhammad 99124 / Mohd Nur Syaitul**). Perdagangan Forex dan kripto mempunyai risiko tinggi — gunakan pengurusan risiko yang berdisiplin.
