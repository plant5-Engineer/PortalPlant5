# Product Requirements Document (PRD)
## Maintenance Plant 5 Team — Operational Portal & Landing Page

| Metadata | Detail |
| :--- | :--- |
| **Project Name** | Maintenance Plant 5 Team |
| **Document Version** | `v1.1` |
| **Document Status** | Draft — menunggu review *Document Owner* |
| **Supersedes** | `v1.0` (Approved for Development, 10 Desember 2026) — arsip: [`PRD-v1.0.md`](./PRD-v1.0.md) |
| **Document Owner** | Manager Maintenance Plant 5 |
| **Stakeholders** | Maintenance Plant 5 Team, Dept of Maintenance 2, Engineering & Infrastructure Division |
| **Target Scope** | Frontend-Only Web Portal (React + Tailwind CSS + HTML/CSS) |
| **Last Updated** | 10 Desember 2026 |

> **Catatan untuk AI Coding Agent:** Tag `[Assumption]` menandakan keputusan default yang perlu dikonfirmasi *Document Owner*. Tag `[v1.1]` menandai bagian yang berubah dari `v1.0`. Seluruh data dinamis/konfigurasi tetap dipisahkan ke berkas JSON di `src/config/`.

---

## Riwayat Perubahan

| Versi | Tanggal | Ringkasan perubahan | Dasar keputusan |
| :--- | :--- | :--- | :--- |
| `v1.0` | 10 Des 2026 | Rilis awal: portal satu halaman, gaya *Atelier Vessa* (sudut tajam `0px`, *hairline grid*, Oswald/Space Mono/Inter). | Disetujui *Document Owner*. |
| `v1.1` | 10 Des 2026 | **(1)** Audiens utama berubah menjadi **manajemen**; **(2)** sistem desain diganti ke kombinasi **`F3 · S2 · LCD · BENTO · Z2`**: font Sora/Inter/IBM Plex Mono, modul *Instrument* bersudut `22px` dengan *glow edge*, angka KPI LCD *seven-segment*, tata letak *bento grid*, *zoom* 6% saat *hover*; **(3)** navigasi pintasan diberi *zoom* saat *hover*; **(4)** kartu `WARNING`/`CRITICAL` dikecualikan dari peredupan; **(5)** metrik keberhasilan & risiko disesuaikan. | Keputusan *Document Owner* setelah review *Style Lab* (`design/style-lab/`). |

---

## Bagian A: Overview, Context & Technical Target

### A.1 Latar Belakang & Masalah Utama (*Problem Statement*)
Tim *Maintenance Plant 5* mengoperasikan **3 aplikasi *fullstack*** untuk aktivitas pemeliharaan harian. Belum ada satu titik masuk terpadu yang menyatukan akses ke ketiganya sekaligus menjadi media komunikasi kinerja tim.

`[v1.1]` Portal difokuskan sebagai **etalase kinerja untuk manajemen**: ringkasan KPI, program kerja, dan profil tim yang dapat dibaca dalam satu layar dan dipresentasikan, dengan tetap menyediakan akses satu klik ke 3 aplikasi.

Kebutuhan utama:
1. **Ringkasan Kinerja Satu Layar (*Management Snapshot*)** `[v1.1]`: KPI utama, status, dan akses aplikasi terlihat tanpa menggulir pada layar laptop/monitor rapat.
2. **Transparansi Kinerja (*Performance Telemetry*)**: *dashboard* KPI *read-only* dengan status kesegaran data yang jujur.
3. **Media *Campaign* & Profil Tim**: program kerja, kapabilitas, dan struktur peran tim.
4. **Gerbang Akses Terpadu (*Application Gateway*)**: tautan langsung ke 3 aplikasi.

### A.2 Target Objektif
* Menyajikan kinerja tim pemeliharaan Plant 5 kepada manajemen secara **modern, ringkas, dan dapat dipresentasikan** `[v1.1]`.
* Meningkatkan transparansi melalui KPI yang dapat dipantau lintas fungsi, dengan label sumber data (*live / cache / simulasi*) yang tidak menyesatkan.
* Menambah *added value* dan visibilitas kontribusi tim di mata manajemen perusahaan.
* Mempertahankan akses cepat ke 3 aplikasi operasional.

### A.3 Target Pengembangan & *Tech Stack*
* **Arsitektur:** Frontend-only SPA / *static build* (`dist/`) sebagai *gateway* dan *read-only telemetry viewer*.
* **Tech Stack:** React (Vite), TypeScript, Tailwind CSS, HTML5, CSS3.
* **Font *self-hosted*** `[v1.1]`: `Sora` (judul), `Inter` (teks), `IBM Plex Mono` (label & angka), `DSEG7 Classic` (angka KPI LCD). Semua berlisensi SIL OFL 1.1, dipaket via `@fontsource`.
* **Hosting:** server intranet (produksi). `[v1.1]` GitHub Pages hanya untuk **pratinjau publik dengan data contoh** (lihat E.2).

---

## Bagian B: Users & Scope

### B.1 Target Audience (User Personas) `[v1.1]`

| Persona | Peran & Profil | Kebutuhan Utama | Perangkat & Frekuensi |
| :--- | :--- | :--- | :--- |
| **1. Manajemen & *Stakeholders* (utama)** | Pimpinan *Dept of Maintenance 2* dan *Engineering & Infrastructure Division*. | Membaca ringkasan kinerja dalam < 1 menit, melihat KPI yang bermasalah, menilai program kerja strategis. | Laptop / monitor rapat (*hover* tersedia). Mingguan / bulanan. |
| **2. Manager Maintenance Plant 5 (pemilik & presenter)** | *Document Owner*; mempresentasikan kinerja tim. | Menampilkan portal saat rapat, membuka aplikasi dengan satu klik, memastikan data mutakhir. | Laptop, proyektor/monitor rapat. Mingguan. |
| **3. Tim pemeliharaan & mitra area (sekunder, tidak menjadi target desain)** | Teknisi, *engineer*, Produksi/QA. | Tetap dapat membuka portal dan aplikasi; tata letak responsif tetap didukung. | Desktop/tablet/HP. Insidental. |

> Konsekuensi: desain mengutamakan **desktop dengan *hover***; layar sentuh tetap berfungsi tetapi tidak mendapat efek *hover*.

### B.2 Pemetaan Gerbang 3 Aplikasi *Fullstack* `[Assumption]`
Dikelola melalui `src/config/apps.config.json` dengan indeks `01`–`03` (tidak berubah dari `v1.0`):
* **App 01** — CMMS / Work Order Management.
* **App 02** — Asset & Utility Monitoring / Sparepart.
* **App 03** — Digital CLIT / TPM / Audit Checklist.
* **Mekanisme Akses:** tautan eksternal langsung (`target="_blank" rel="noopener noreferrer"`), bukan *iframe*.
* `[v1.1]` Gateway ditampilkan sebagai **3 baris ringkas di dalam *tile* Ringkasan** (bukan 3 kartu besar).

### B.3 In-Scope (Rilis v1.1)
* **Navigasi pintasan *sticky*** berbentuk pil mengambang dengan penanda bagian aktif (*scroll-spy*) dan *zoom* saat *hover* `[v1.1]`.
* ***Bento grid* satu halaman** `[v1.1]`: Ringkasan + Gateway + *Snapshot* | Klaster KPI; Tren | Program kerja; Tim | Kontak.
* **Dashboard KPI *read-only***: 4 *tile* angka LCD, grafik tren 6 bulan, filter periode, *refresh* manual, *auto-refresh* 5 menit (dijeda saat tab tidak aktif), *adapter* JSON/REST dengan *fallback* cache/mock berlabel jelas.
* **Program kerja**: daftar terindeks `01`–`06`, filter status, *progress bar*, panel detail.
* **Tim & kontak eskalasi**: misi, kapabilitas, anggota inti dengan *fallback* inisial; kontak klik-untuk-salin; tombol ke App 01.
* **Interaksi & gerakan** `[v1.1]`: *zoom* + peredupan *bento*, animasi tombol, *reveal* saat *scroll*, angka KPI menghitung naik, garis tren tergambar.

### B.4 Out-of-Scope (Dikecualikan pada v1.1)
* Autentikasi, *Login/SSO*, RBAC di sisi portal.
* *Backend* baru, *database* transaksional, CRUD operasional.
* *Admin Panel* / CMS berbasis UI (konten via JSON).
* *Iframe* aplikasi; *contact form* / pelaporan tiket di portal.
* `[v1.1]` Optimasi khusus perangkat lapangan berbasis sentuh (tetap responsif, tanpa efek *hover*).
* `[v1.1]` Klaim *real-time*: KPI bersifat agregat periodik; badge `Live data` hanya berarti "berhasil diambil dari *endpoint*".

---

## Bagian C: Product Specifications & Requirements

### C.1 User Stories `[v1.1]`
* **US-01 (Ringkasan satu layar):** Sebagai **pimpinan departemen/divisi**, saya ingin melihat ringkasan status KPI, program kerja, dan akses aplikasi di layar pertama sehingga saya memahami kondisi Plant 5 tanpa menggulir.
* **US-02 (Transparansi kinerja):** Sebagai **manajemen**, saya ingin memantau 4 KPI pemeliharaan per periode (*Bulanan, Kuartalan, YTD*) lengkap dengan target, *delta*, dan status kesegaran data sehingga evaluasi saya akurat.
* **US-03 (Fokus pada masalah):** Sebagai **manajemen**, saya ingin KPI berstatus *Warning/Critical* selalu menonjol, termasuk saat saya sedang menyorot bagian lain, sehingga masalah tidak terlewat.
* **US-04 (Program kerja):** Sebagai **manajemen**, saya ingin menelusuri program kerja beserta progres, PIC, dan target tanggal sehingga saya dapat menilai inisiatif strategis.
* **US-05 (Presentasi):** Sebagai **Manager Maintenance Plant 5**, saya ingin portal tampil modern dan rapi di layar rapat, serta dapat berpindah antar-bagian dengan satu klik, sehingga presentasi kinerja berjalan lancar.
* **US-06 (Akses aplikasi):** Sebagai **Manager Maintenance Plant 5**, saya ingin membuka salah satu dari 3 aplikasi dengan satu klik dari layar pertama.

### C.2 Functional Requirements

#### FR-01 — Navigasi Pintasan & Struktur Halaman `[v1.1]`
* Bilah navigasi *sticky* mengambang (pil, sudut `26px`, latar semi-transparan + *blur*), memuat identitas `Maintenance Plant 5` dan 5 tautan: `Ringkasan`, `KPI`, `Tren`, `Program kerja`, `Tim & kontak`.
* Penanda aktif berbentuk pil teal yang bergeser ke tautan bagian yang sedang terlihat (*scroll-spy*).
* Tautan **membesar 8% saat *hover*** (`--zoom-nav: 1.08`).
* Layar `< 640px`: identitas disembunyikan; tautan dapat digeser horizontal (menggantikan *drawer* `v1.0`).
* **Acceptance Criteria:**
  * *Given* tautan diklik, *then* halaman menggulir mulus dan judul bagian tidak tertutup bilah navigasi; penanda langsung pindah ke tautan yang diklik.
  * *Given* pengguna menggulir, *then* penanda mengikuti bagian yang berada di area tengah atas layar.
  * *Given* kursor berada di atas tautan, *then* tautan membesar 8% dengan transisi halus.

#### FR-02 — Ringkasan, Gateway & *Snapshot* `[v1.1]`
* *Tile* Ringkasan (2 kolom bento) berisi judul, deskripsi, jumlah aplikasi aktif, tanggal, **3 baris aplikasi** (indeks, nama, badge status, kategori/host, tombol `Salin` dan `Buka ↗`), dan ***Snapshot*** (jumlah KPI *on target/warning/critical*, jumlah program selesai).
* Skema `apps.config.json` tidak berubah dari `v1.0`.
* **Acceptance Criteria:**
  * *Given* *viewport* `>= 1280×720`, *then* ketiga baris aplikasi terlihat tanpa menggulir.
  * *Given* `status === "ACTIVE"`, *then* `Buka ↗` membuka URL di tab baru (`noopener noreferrer`).
  * *Given* `status === "MAINTENANCE"`, *then* tombol utama nonaktif berlabel `Dalam pemeliharaan` dan badge `Maintenance` tampil.
  * *Given* `Salin` diklik, *then* URL tersalin dan *toast* tampil 3 detik.
  * *Given* data KPI dalam MODE SIMULASI, *then* *Snapshot* diberi keterangan `data simulasi`.

#### FR-03 — Klaster KPI & Tren `[v1.1]`
* ***Tile* kontrol** (lebar penuh klaster): judul, badge sumber data, filter periode (segmented pill), tombol `Refresh`, *timestamp* "Data per", "Diambil/Disimpan", hitung mundur *auto-refresh*, dan *banner* `Mode simulasi` / `Data terakhir`. *Tile* kontrol menyala kuning bila data bukan LIVE.
* **4 *tile* KPI LCD** (`Equipment Availability`, `PM Compliance`, `WO Completion Rate`, `MTTR`): panel LCD gelap dengan *scanline*, angka *seven-segment* `DSEG7 Classic` berwarna status dengan segmen mati samar di belakangnya, unit, target, dan *delta*.
  * **Desimal pada angka LCD memakai titik** (`96.4`) karena font *seven-segment* tidak memiliki koma; label aksesibilitas dan bagian lain tetap memakai format Indonesia (`96,4`).
  * Angka **menghitung naik** saat *tile* pertama kali terlihat.
* ***Tile* Tren** (baris kedua): grafik garis 6 bulan satu metrik per tampilan (tab), garis target putus-putus, area gradasi, garis bercahaya yang **tergambar dari kiri ke kanan** saat terlihat, *tooltip* + *crosshair*, navigasi panah keyboard, dan tampilan tabel.
* Kontrak data, nilai `status`, `sourceMode`, dan seluruh **UI states** (Loading, Success, Fallback, Error, Empty) **tidak berubah dari `v1.0`**; *tile* Tren menampilkan *skeleton* / pesan kosong mengikuti state yang sama.

#### FR-04 — Program Kerja `[v1.1]`
* *Tile* Program kerja: filter status (pill: `Semua`, `On track`, `Completed`, `Planned` + jumlah), daftar baris ringkas (indeks, kode, badge, judul, PIC, target, *progress bar* membulat bercahaya yang terisi saat terlihat, `Detail →`).
* Panel detail (*drawer* kanan, sudut membulat) dapat ditutup dengan `Esc`, tombol tutup, atau klik *backdrop*. Kriteria lain sama dengan `v1.0`.

#### FR-05 — Tim `[v1.1]`
* *Tile* Tim: misi, *chip* kapabilitas, 8 anggota dalam 2 kolom (avatar 44×52 px).
* *Given* `photoUrl` kosong atau gagal dimuat, *then* tampil blok inisial dengan tepi teal tanpa ikon gambar rusak.

#### FR-06 — Kontak & Eskalasi `[v1.1]`
* *Tile* Kontak: kontak darurat ditonjolkan (bingkai merah), kontak lain klik-untuk-salin, lokasi, shift, alur eskalasi, dan tombol `Laporkan gangguan via App 01 ↗`.
* *Given* kontak diklik, *then* nilai tersalin dan *toast* tampil (tetap berfungsi di intranet HTTP melalui *fallback* `execCommand`).

#### FR-07 — Isolasi Kesalahan (*Module Error Boundary*)
* Setiap modul (Ringkasan, KPI, Tren, Program kerja, Tim, Kontak) dibungkus *Error Boundary* sendiri; *fallback* tampil sebagai *tile* merah berisi pesan galat dan tombol `Muat ulang modul`.
* *Given* modul KPI gagal *render*, *then* Gateway tetap berfungsi penuh.

#### FR-08 — Interaksi & Gerakan (*Motion*) `[v1.1 — baru]`
| Elemen | Perilaku | Parameter |
| :--- | :--- | :--- |
| *Tile* bento (*hover*/fokus keyboard) | *Tile* yang disorot membesar; *tile* lain meredup, sedikit mengecil, dan berkurang saturasinya. | *Zoom* `1.06` (*tile* kecil); `1.027` untuk *tile* besar (2 kolom) agar tidak menutupi tetangga. Redup: `opacity 0.5`, `scale 0.985`, `saturate 0.6`. Transisi 450 ms. |
| Pengecualian status | *Tile* `WARNING`/`CRITICAL` **tidak ikut meredup**. | — |
| *Glow edge* | Semua *tile* bercahaya teal tipis saat diam; menyala penuh saat disorot; *tile* `WARNING`/`MAINTENANCE` kuning dan `CRITICAL` merah menyala permanen. | `--glow-rest 0.28`, `--glow-status 0.85`. |
| Tombol utama | Naik 1 px, cahaya teal, kilau menyapu sekali, panah `↗` bergeser; ditekan → `scale 0.98`. | 250–800 ms. |
| Tautan navigasi | Membesar saat *hover*; pil penanda bergeser. | `1.08`, 450 ms. |
| *Reveal* | *Tile* KPI muncul berurutan (fade + naik 14 px) sekali saat terlihat. | 550 ms, jeda 70 ms per *tile*. |
| Angka KPI | Menghitung naik dari 0. | 900 ms, *ease-out cubic*. |
| Indikator `Live data` | Satu-satunya animasi berulang (denyut titik). | 2 s per siklus. |

* **Acceptance Criteria:**
  * *Given* kursor di atas *tile* KPI, *then* *tile* itu ber-*transform* `scale(1.06)` dan *tile* non-status lain `opacity 0.5`.
  * *Given* kursor di atas *tile* mana pun, *then* *tile* `WARNING`/`CRITICAL` tetap `opacity 1`.
  * *Given* `prefers-reduced-motion: reduce`, *then* tidak ada *zoom*, *reveal*, hitung naik, maupun animasi garis; konten langsung tampil final.
  * *Given* perangkat tanpa *hover* (sentuh), *then* tidak ada efek *hover* yang "tersangkut".

### C.3 Non-Functional Requirements
* **NFR-01 — Performa & Aset Lokal** `[v1.1]`: LCP `<= 2.0 s` di intranet; CLS `< 0.1`. Font *self-hosted* (Sora, Inter *variable*, IBM Plex Mono 400/600, DSEG7 Classic 700); peramban hanya mengunduh *subset latin* (± 115 KB total, diukur dari berkas font). Animasi hanya pada `transform`, `opacity`, dan `filter` pada elemen yang disorot.
* **NFR-02 — Keamanan Sisi Klien:** tidak berubah dari `v1.0` (tanpa kredensial di *bundle*; `VITE_KPI_API_URL` hanya *read-only*; `noopener noreferrer`).
* **NFR-03 — Aksesibilitas** `[v1.1]`: kontras teks WCAG 2.1 AA pada latar *tile* (teks sekunder ≥ 6:1; merah teks memakai `#F87171`). Status selalu berupa teks + warna. Navigasi keyboard penuh dengan *focus ring* teal; fokus di dalam *tile* memicu *zoom* yang sama dengan *hover*. Menghormati `prefers-reduced-motion`.
  * **Pengecualian yang diterima:** saat satu *tile* disorot, *tile* lain meredup ke `opacity 0.5` sehingga kontrasnya sementara di bawah AA. Ini bersifat sementara, dipicu pengguna, dan tidak berlaku pada *tile* `WARNING`/`CRITICAL`.
* **NFR-04 — Kompatibilitas & *Breakpoints*** `[v1.1]`: 2 versi terakhir Chrome, Edge, Safari, Firefox (membutuhkan dukungan CSS `:has()`; peramban tanpa `:has()` tetap berfungsi tanpa efek redup).
  * Desktop (utama): `>= 1024px` — bento 2 kolom.
  * Tablet: `640–1023px` — satu kolom *tile*, KPI 2 kolom.
  * Mobile: `360–639px` — satu kolom; target sentuh ≥ 44 px.
  * Monitor rapat/TV: `>= 1920px` — skala tipografi proporsional.
* **NFR-05 — *Maintainability*:** pemisahan komponen (`src/components/`) dan konfigurasi (`src/config/*.json`); token desain terpusat di `src/styles/tokens.css`.

---

## Bagian D: Design & User Experience

### D.1 User Flow (UX Flow) `[v1.1]`

```mermaid
flowchart TD
    Start([Manajemen membuka portal]) --> Snap[Layar pertama: Ringkasan + Gateway + Snapshot + Klaster KPI]
    Snap --> FetchKPI{Fetch KPI}
    FetchKPI -- Berhasil --> Live[Tile LCD + badge Live data]
    FetchKPI -- Gagal / belum diatur --> Fallback[Cache / Mock + banner kuning]

    Snap --> Hover[Sorot tile: tile membesar, lainnya meredup kecuali Warning/Critical]
    Snap --> Nav{Navigasi pintasan}
    Nav -->|KPI| Period[Pilih periode / Refresh]
    Nav -->|Tren| Trend[Tab metrik, tooltip, tabel]
    Nav -->|Program kerja| Camp[Filter -> Detail drawer]
    Nav -->|Tim & kontak| Team[Direktori, salin kontak, lapor via App 01]
    Snap --> App[Buka salah satu dari 3 aplikasi di tab baru]
```

### D.2 Design System Tokens — *Precision Telemetry v1.1* (`F3 · S2 · LCD · BENTO · Z2`) `[v1.1]`

| Kelompok | Token | Nilai |
| :--- | :--- | :--- |
| Permukaan | `--bg-canvas` / `--bg-surface` / `--bg-raised` | `#0F1419` / `#171F26` / `#1C252E` |
| *Tile* | `--tile-top` → `--tile-bottom` | `#1B252E` → `#131A20` (gradasi) + kilau radial teal 7% + tepi gradasi (*rim light*) + bingkai dalam (*bezel*) 6 px |
| LCD | `--lcd-top` → `--lcd-bottom` | `#07100E` → `#0B1613`, *scanline* 1 px tiap 3 px, *inner shadow* |
| Teks | `--text-primary` / `--text-secondary` | `#EDF2F7` / `#94A3B8` |
| Aksen | `--accent-primary` / `--accent-secondary` | `#2DD4BF` / `#5EEAD4` |
| Status | ok / warn / err / err-text | `#34D399` / `#F59E0B` / `#EF4444` / `#F87171` |
| Geometri | `--radius-tile` / `--radius-btn` / `--radius-pill` / `--gap-tile` | `22px` / `12px` / `9999px` / `20px` |
| Cahaya | `--glow-rest` / `--glow-status` | `0.28` / `0.85` |
| Gerak | `--zoom` / `--zoom-large` / `--zoom-nav` / `--dim-opacity` / `--ease-out` | `1.06` / `1.027` / `1.08` / `0.5` / `cubic-bezier(.22,1,.36,1)` |
| Tipografi | display / sans / mono / lcd | `Sora` / `Inter` / `IBM Plex Mono` / `DSEG7 Classic` |

Prinsip:
* Warna status **hanya** untuk status; warna seri grafik memakai aksen teal.
* Huruf kapital penuh tidak lagi dipakai untuk judul (gaya kalimat); kurung `[ ]` dari `v1.0` dihapus.
* Latar *ambient*: gradasi radial teal/biru tua + grid 48 px sangat tipis.

### D.3 Blueprint Struktur Layar (*Bento Grid*) `[v1.1]`

```
┌──────────────────── Navigasi pintasan (sticky, pil) ────────────────────┐
├───────────────────────────────┬─────────────────────────────────────────┤
│ RINGKASAN (tile besar)        │ KONTROL TELEMETRI (periode, refresh,    │
│  judul · deskripsi · meta     │  sumber data, banner)                   │
│  3 baris aplikasi             ├────────────────────┬────────────────────┤
│                               │ KPI LCD 01         │ KPI LCD 02         │
│  Snapshot (4 angka)           ├────────────────────┼────────────────────┤
│                               │ KPI LCD 03         │ KPI LCD 04         │
├───────────────────────────────┼────────────────────┴────────────────────┤
│ TREN 6 BULAN (tab metrik)     │ PROGRAM KERJA (filter + 6 baris)        │
├───────────────────────────────┼─────────────────────────────────────────┤
│ TIM (misi, kapabilitas, 8)    │ KONTAK & ESKALASI                       │
└───────────────────────────────┴─────────────────────────────────────────┘
                        Footer + watermark PLANT 05
```

### D.4 Struktur Folder Proyek `[v1.1]`
```text
src/
├── config/                  # apps, campaigns, team, contact, kpi.mock (JSON)
├── services/kpiService.ts   # fetch adapter, validasi kontrak, cache, mock
├── hooks/
│   ├── useKpiFeed.ts        # state machine KPI + polling Page Visibility
│   ├── KpiFeedContext.tsx   # satu feed untuk klaster KPI dan tile Tren
│   └── useReveal.ts         # reveal sekali saat terlihat
├── components/              # Navbar, AppGateway (+Snapshot), KpiDashboard (KpiCluster),
│                            # TrendChart (TrendTile), CampaignSection, TeamSection,
│                            # ContactSection, Modal, Toast, StatusBadge, ErrorBoundary, Footer
├── styles/tokens.css        # token v1.1
└── index.css                # tile, glow, bento hover, LCD, tombol, nav, reveal
design/style-lab/            # halaman perbandingan gaya (dasar keputusan v1.1)
docs/                        # PRD v1.0 (arsip) dan v1.1
```

---

## Bagian E: Evaluation, Risks & Release Plan

### E.1 Success Metrics (KPIs) `[v1.1]`

| Kategori | Metrik | Cara Pengukuran | Target |
| :--- | :--- | :--- | :--- |
| **Pemahaman cepat** | *Time-to-insight* | Uji dengan ≥ 3 pimpinan: waktu menjawab "KPI mana yang bermasalah?" dari layar pertama | `<= 30 detik` |
| **Persepsi manajemen** | Skor kejelasan & kesan modern | Survei 1–5 ke *Dept of Maintenance 2* & *Engineering & Infrastructure Div.* | Rata-rata `>= 4.2` |
| **Pemakaian manajemen** | Kunjungan unik pimpinan per bulan | *Access log* server intranet (**tidak tersedia di GitHub Pages**) | `[Assumption]` ditetapkan setelah 1 bulan *baseline* |
| **Transparansi kinerja** | Kesiapan *live KPI feed* | Persentase status `Live data` pada jam kerja | `100%` terhubung pada Hari ke-30 |
| **Kesegaran konten** | Pembaruan `campaigns`/`team` | Audit `lastReviewed` | `>= 1x/bulan` |
| **Kinerja teknis** | LCP, *JS error*, kelancaran animasi | Lighthouse + uji di laptop presentasi | LCP `<= 2.0 s`; `0` *blocking error*; animasi tanpa patah yang terlihat |

> Metrik `v1.0` "≥ 80% personel aktif mingguan" **dihapus** karena personel lapangan bukan lagi audiens utama.

### E.2 Assumptions, Risks & Dependencies `[v1.1]`

| Tipe | Item | Dampak | Rencana Mitigasi |
| :--- | :--- | :--- | :--- |
| **Dependency** | *Read-only KPI endpoint* & CORS | Tinggi | *Adapter* dengan *fallback* + banner `Mode simulasi`. |
| **Dependency** | *Hosting* intranet dari unit TI | Tinggi | *Relative asset path*; GitHub Pages hanya pratinjau. |
| **Risk** | **Pratinjau GitHub Pages bersifat publik** (repo public) | Tinggi | Hanya data contoh di `src/config/` selama di GitHub Pages; data asli hanya di build intranet. |
| **Risk** | Kebocoran data KPI tanpa login | Tinggi | Hanya angka agregat non-sensitif; akses intranet. |
| **Risk** | **Desimal LCD (titik) berbeda dari format Indonesia (koma)** | Sedang | Dijelaskan di PRD; label aksesibilitas memakai koma; bila ditolak manajemen, ganti ke angka font biasa (satu token). |
| **Risk** | **Teks sedikit buram saat *tile* di-*zoom*** (bergantung peramban/layar) | Rendah–Sedang | *Zoom* dibatasi 6% (dan 2,7% untuk *tile* besar); verifikasi di laptop presentasi. |
| **Risk** | **Efek redup mengaburkan informasi** | Sedang | Hanya saat *hover*; *tile* `WARNING`/`CRITICAL` dikecualikan. |
| **Risk** | ***Glow* teal di semua *tile* melemahkan sinyal status** | Sedang | *Glow* diam hanya `0.28`; *glow* status `0.85` dengan warna berbeda; evaluasi dalam pilot. |
| **Risk** | *Image retention* pada layar OLED yang menyala lama | Rendah `[Assumption: jenis layar belum diketahui]` | Tidak ada elemen terang statis berukuran besar; verifikasi jenis layar. |
| **Risk** | Konten *stale* (pembaruan manual JSON + build ulang) | Sedang | PIC Admin; `lastReviewed` ditampilkan. |

### E.3 Release Plan `[v1.1]` `[Assumption]`

| Fase | Rentang | Deliverables | Penanggung Jawab |
| :--- | :--- | :--- | :--- |
| **Fase 1: Implementasi v1.1** | Minggu 1 (14–18 Des 2026) | Review PR v1.1, perbaikan temuan, merge; pratinjau GitHub Pages dengan data contoh. | Manager Maintenance Plant 5 / AI Coding Agent |
| **Fase 2: Validasi manajemen** | Minggu 2 (21–24 Des 2026) | Uji *time-to-insight* dengan ≥ 3 pimpinan; uji di laptop/proyektor rapat; keputusan final format desimal LCD. | Manager Maintenance Plant 5 |
| **Fase 3: Data asli & intranet** | Minggu 3 (28 Des 2026 – 1 Jan 2027) | Pengisian data asli (hanya di build intranet), koordinasi *endpoint* KPI & CORS, *hosting* intranet. | Manager Maintenance Plant 5 & Unit TI |
| **Fase 4: Go-Live** | Minggu 4 (4–8 Jan 2027) | *Deployment* intranet, sosialisasi ke manajemen, survei persepsi. | Manager Maintenance Plant 5 |

---

## Lampiran: Keputusan Desain v1.1

| Keputusan | Pilihan | Alternatif yang ditolak | Alasan |
| :--- | :--- | :--- | :--- |
| Tipografi | **F3** Sora + Inter + IBM Plex Mono | F0 (v1.0), F1 Geist, F2 Space Grotesk | Pilihan *Document Owner* setelah review Style Lab. |
| Gaya blok | **S2 Instrument** (22 px, *bezel*, *glow*) | S0 tajam, S1 Soft Glow | Kesan modul instrumen yang paling "premium" untuk manajemen. |
| Angka KPI | **LCD seven-segment** | Font biasa | Identitas panel instrumen industri. |
| Tata letak | **Bento** | Bagian terpisah | Ringkasan dan KPI muat di layar pertama. |
| *Zoom* | **Z2 6%** | 3%, 10% | 10% menutupi *tile* tetangga; 3% kurang terasa. |
| Peredupan | Kecualikan `WARNING`/`CRITICAL` | Redupkan semua | Sinyal masalah tidak boleh hilang saat presentasi. |
| Navigasi | Pil *sticky* + *zoom* 8% saat *hover* | *Drawer* mobile (v1.0) | Konsisten dengan gaya baru; tautan tetap terlihat. |
