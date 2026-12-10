# Product Requirements Document (PRD)
## Maintenance Plant 5 Team — Operational Portal & Landing Page

| Metadata | Detail |
| :--- | :--- |
| **Project Name** | Maintenance Plant 5 Team |
| **Document Version** | `v1.0` |
| **Document Status** | Approved for Development |
| **Document Owner** | Manager Maintenance Plant 5 |
| **Stakeholders** | Maintenance Plant 5 Team, Dept of Maintenance 2, Engineering & Infrastructure Division |
| **Target Scope** | Frontend-Only Web Portal (React + Tailwind CSS + HTML/CSS) |
| **Last Updated** | 10 Desember 2026 |

> **Catatan untuk AI Coding Agent:** Tag `[Assumption]` menandakan keputusan default yang telah disetujui oleh *Document Owner* untuk rilis `v1.0`. Seluruh data dinamis/konfigurasi (nama 3 aplikasi, KPI *mock*, daftar *campaign*, direktori tim, dan kontak) **wajib** dipisahkan ke dalam berkas konfigurasi JSON di folder `src/config/` agar mudah diperbarui tanpa mengubah kode komponen React.

---

## Bagian A: Overview, Context & Technical Target

### A.1 Latar Belakang & Masalah Utama (*Problem Statement*)
Tim *Maintenance Plant 5* telah mengoperasikan **3 aplikasi *fullstack*** yang aktif digunakan dalam aktivitas pemeliharaan harian. Namun, saat ini belum tersedia satu titik masuk terpadu (*single entry point*) yang menyatukan akses ke ketiga aplikasi tersebut sekaligus menjadi media komunikasi resmi tim.

Portal berbasis *landing page/homepage* ini dibangun untuk menjawab tiga kebutuhan utama:
1. **Gerbang Akses Terpadu (*Application Gateway*):** Menyatukan tautan menuju 3 aplikasi *fullstack* eksisting di layar pertama agar mudah ditemukan dan diakses cepat.
2. **Media *Campaign* & Profil Tim:** Menampilkan program kerja pemeliharaan Plant 5, kapabilitas, serta struktur peran tim kepada *internal user* dan manajemen perusahaan.
3. **Transparansi Kinerja (*Performance Telemetry*):** Menyediakan *dashboard monitoring* pencapaian dan evaluasi KPI tim secara transparan melalui antarmuka *read-only*.

### A.2 Target Objektif
* Membangun portal informasi dan presentasi profil *Maintenance Plant 5 Team* yang mencerminkan presisi rekayasa (*engineering precision*).
* Meningkatkan transparansi dan kinerja tim melalui *dashboard monitoring* KPI yang dapat dipantau lintas fungsi.
* Mempermudah pekerjaan harian tim dengan memangkas waktu pencarian dan akses menuju 3 aplikasi operasional.
* Menambah *added value* dan visibilitas kontribusi tim di mata *internal user* (Tim Produksi/QA) dan manajemen perusahaan.

### A.3 Target Pengembangan & *Tech Stack*
* **Arsitektur:** Frontend-only *Single-Page Application* (SPA) / *Static Web Build* (`dist/`) yang bertindak sebagai *gateway* dan *read-only telemetry viewer* di atas 3 aplikasi *fullstack* eksisting.
* **Tech Stack:** React (Vite), Tailwind CSS, HTML5, CSS3.
* **Konfigurasi Aset:** *Self-hosted fonts* (`Oswald`, `Space Mono`, `Inter`) dan *relative asset paths* agar kompatibel dengan server intranet tanpa ketergantungan CDN eksternal.

---

## Bagian B: Users & Scope

### B.1 Target Audience (User Personas) `[Assumption]`

| Persona | Peran & Profil | Kebutuhan Utama di Portal | Frekuensi Akses |
| :--- | :--- | :--- | :--- |
| **1. Tim Operasional Pemeliharaan** | Teknisi, *Engineer*, dan Koordinator di *Maintenance Plant 5 Team*. | Akses cepat (*one-click*) ke 3 aplikasi kerja harian, melihat progres target KPI tim, dan merujuk jadwal/program kerja aktif. | Harian (Desktop & Tablet/Mobile lapangan) |
| **2. *Internal User* / Mitra Area** | Tim Produksi, QA/QC, atau unit lain yang beroperasi di Plant 5. | Memahami cakupan layanan pemeliharaan, melihat *campaign* program kerja, dan mengetahui jalur kontak/eskalasi. | Mingguan / Insidental |
| **3. Manajemen & *Stakeholders*** | Manager Maintenance Plant 5, pimpinan *Dept of Maintenance 2*, dan *Engineering & Infrastructure Division*. | Memantau pencapaian KPI kinerja secara transparan, melihat profil kapabilitas tim, dan mengevaluasi inisiatif strategis Plant 5. | Mingguan / Bulanan (Desktop & Monitor *Control Room*) |

### B.2 Pemetaan Gerbang 3 Aplikasi *Fullstack* `[Assumption]`
Dikelola melalui `src/config/apps.config.json` menggunakan indeks `01`–`03`:
* **App 01 — `[Placeholder: CMMS / Work Order Management]`:** Pengelolaan tiket gangguan, penjadwalan *Preventive Maintenance*, dan riwayat perbaikan aset Plant 5.
* **App 02 — `[Placeholder: Asset & Utility Monitoring / Sparepart]`:** Pemantauan status peralatan/utilitas atau kontrol stok suku cadang kritis Plant 5.
* **App 03 — `[Placeholder: Digital CLIT / TPM / Audit Checklist]`:** Dokumentasi inspeksi rutin, *standard operating checklist*, atau evaluasi keandalan lini.
* **Mekanisme Akses:** Tautan eksternal langsung (`target="_blank" rel="noopener noreferrer"`), **bukan** *iframe embed*.

### B.3 In-Scope (Rilis v1.0)
* **Sticky Top Navigation** Hamburger dengan tautan jangkar ke seluruh seksi utama.
* **Compact Hero & 3-Card *Quick-Launch Application Gateway*** yang tampil langsung di *above-the-fold* desktop.
* **Dashboard Monitoring Pencapaian & Evaluasi Kinerja (*Read-Only*):** 4 kartu metrik utama + grafik tren 6 bulan, filter periode, tombol *manual refresh*, *auto-refresh* 5 menit, dan *JSON/REST API adapter* dengan *fallback mock data* berlabel jelas.
* **Showcase *Campaign* Program Kerja Plant 5:** Daftar terindeks (`01`–`06`), filter status, *progress bar*, dan *Detail Modal/Drawer*.
* **Profil & Direktori Tim (*Maintenance Plant 5 Team*):** Pernyataan misi/kapabilitas dan *grid* peran inti tim dengan *fallback* avatar inisial geometris.
* **Kanal Kontak & Informasi Eskalasi:** Lokasi Plant 5, jam layanan/*shift*, kontak klik-untuk-salin (*copy-to-clipboard*), dan tombol langsung ke aplikasi pelaporan gangguan (*App 01*).
* **Adaptasi Sistem Desain *Atelier Vessa* dengan Palet *Precision Telemetry*** (bebas tabrakan warna status industri, WCAG AA/AAA, tanpa animasi *film grain* berat dan tanpa *sticky 100svh*).

### B.4 Out-of-Scope (Dikecualikan pada v1.0) `[Assumption]`
* Autentikasi, *Login/SSO*, dan *Role-Based Access Control* (RBAC) di sisi portal (tetap ditangani oleh masing-masing 3 aplikasi *fullstack*).
* Pengembangan *backend* baru, *database* transaksional, atau fungsi CRUD operasional.
* *Admin Panel* / CMS berbasis UI (pembaruan konten dilakukan lewat berkas konfigurasi JSON).
* Penanaman antarmuka 3 aplikasi menggunakan *iframe*.
* *Contact form* / formulir pelaporan tiket baru di *landing page* (mencegah duplikasi tiket).

---

## Bagian C: Product Specifications & Requirements

### C.1 User Stories `[Assumption]`
* **US-01 (Akses Cepat Aplikasi):** Sebagai **Teknisi/Engineer Plant 5**, saya ingin membuka salah satu dari 3 aplikasi *fullstack* langsung dari layar pertama portal sehingga saya tidak perlu mencari banyak *bookmark* terpisah.
* **US-02 (Transparansi Kinerja):** Sebagai **Manajemen Divisi/Departemen**, saya ingin memantau ringkasan KPI pemeliharaan Plant 5 berdasarkan periode waktu (*Bulanan, Kuartalan, YTD*) lengkap dengan status kesegaran data sehingga saya dapat mengevaluasi pencapaian tim secara akurat.
* **US-03 (Pemantauan Program Kerja):** Sebagai ***Internal User* (Tim Produksi/QA)**, saya ingin menelusuri *campaign* program kerja pemeliharaan beserta progres dan detail tujuannya sehingga saya mengetahui inisiatif perbaikan yang berdampak pada area operasi saya.
* **US-04 (Identifikasi Tim & Eskalasi):** Sebagai ***Internal User* / Mitra Area**, saya ingin melihat struktur peran tim pemeliharaan Plant 5 dan menyalin kontak eskalasi layanan dengan satu klik sehingga komunikasi lintas fungsi berjalan cepat.
* **US-05 (Tampilan *Control Room*):** Sebagai **Manager Maintenance Plant 5**, saya ingin menampilkan portal pada layar monitor ruangan secara otomatis terbarui sehingga seluruh tim memiliki visibilitas target kinerja secara *real-time*.

### C.2 Functional Requirements `[Assumption]`

#### FR-01 — Navigasi Global & Struktur Halaman
* *Sticky top navigation bar* (`height: 64px`) dengan latar solid/semi-transparan berbatas *hairline* (tanpa `mix-blend-difference`).
* Memuat identitas `MAINTENANCE PLANT 5` dan 5 tautan jangkar: `Gateway`, `KPI`, `Campaign`, `Team`, `Contact`.
* Pada layar `< 768px`, navigasi terlipat ke dalam *mobile drawer*.
* **Acceptance Criteria:**
  * *Given* pengguna mengklik tautan navigasi, *then* halaman menggulir mulus (*native CSS smooth scroll*) dengan `scroll-margin-top` sesuai tinggi header agar judul seksi tidak tertutup.
  * *Given* lebar layar `< 768px`, *when* tombol menu diklik, *then* *drawer* terbuka dan otomatis tertutup setelah tautan dipilih.

#### FR-02 — Hero & *Quick-Launch Application Gateway*
* Membaca konfigurasi dari `src/config/apps.config.json`.
* Skema per item aplikasi:
  ```json
  {
    "id": "app-01",
    "index": "01",
    "name": "CMMS & Work Order System",
    "category": "OPERATIONS",
    "description": "Pengelolaan tiket gangguan, penjadwalan Preventive Maintenance, dan riwayat aset Plant 5.",
    "url": "https://intranet.company.local/plant5-cmms",
    "status": "ACTIVE"
  }
  ```
* **Acceptance Criteria:**
  * *Given* viewport desktop `>= 1280x720`, *when* halaman dimuat, *then* seluruh 3 kartu aplikasi terlihat tanpa perlu menggulir (*above the fold*).
  * *Given* `status === "ACTIVE"`, *when* tombol utama diklik, *then* URL terbuka di tab baru (`target="_blank" rel="noopener noreferrer"`).
  * *Given* `status === "MAINTENANCE"`, *then* tombol utama dinonaktifkan (*disabled*) dengan label `DALAM PEMELIHARAAN`.
  * *Given* tombol *Copy URL* diklik, *then* URL disalin ke *clipboard* dan muncul *toast notification* selama 3 detik.

#### FR-03 — Dashboard Monitoring Pencapaian & Evaluasi Kinerja
* Menampilkan 4 kartu KPI utama (`Equipment Availability`, `PM Compliance`, `WO Completion Rate`, `MTTR`) dengan angka *counter* besar (`tabular-nums`), target, *delta*, dan status warna semantik, ditambah grafik tren SVG responsif 6 bulan terakhir.
* Dilengkapi filter periode (`monthly` / `quarterly` / `ytd`), tombol `[ REFRESH ]` manual, dan *auto-refresh* setiap 5 menit yang **dijeda otomatis** saat tab tidak aktif menggunakan `Page Visibility API`.
* **Kontrak Data (*Read-Only JSON/API Adapter*):**
  ```json
  {
    "lastUpdated": "2026-12-10T08:00:00+07:00",
    "period": "monthly",
    "sourceMode": "LIVE",
    "metrics": [
      {
        "id": "availability",
        "label": "Equipment Availability",
        "value": 96.4,
        "unit": "%",
        "target": 95.0,
        "trend": "+1.2%",
        "status": "ON_TARGET"
      }
    ],
    "history": [
      { "label": "Jul", "availability": 94.8, "pmCompliance": 91.0 },
      { "label": "Agu", "availability": 95.2, "pmCompliance": 92.5 }
    ]
  }
  ```
  *Nilai `status` metrik:* `ON_TARGET` | `WARNING` | `CRITICAL`.
  *Nilai `sourceMode`:* `LIVE` | `MOCK` | `CACHED`.
* **UI States Wajib:**
  1. **Loading:** *Skeleton placeholder* proporsional pada 4 kartu KPI dan area grafik (CLS `< 0.1`).
  2. **Success (`LIVE`):** Menampilkan metrik, grafik, *timestamp*, dan *badge* `LIVE DATA` (`#34D399`).
  3. **Fallback (`MOCK` / `CACHED`):** Jika `VITE_KPI_API_URL` belum diatur atau *fetch* gagal saat inisialisasi, tampilkan data *mock/cache* **wajib** disertai *banner/badge* mencolok `MODE SIMULASI / DATA TERAKHIR` (`#F59E0B`).
  4. **Error:** Jika *manual refresh* gagal dan tidak ada *cache*, tampilkan pesan galat yang jelas serta tombol `[ COBA LAGI ]`.
  5. **Empty:** Jika periode terpilih kosong, tampilkan pesan `Data KPI belum tersedia untuk periode ini`.

#### FR-04 — Showcase *Campaign* Program Kerja Plant 5
* Membaca dari `src/config/campaigns.config.json` (`id`, `code`, `title`, `summary`, `status`: `ON_TRACK | COMPLETED | PLANNED`, `progressPercent`, `owner`, `targetDate`, `details`, `referenceUrl`).
* Filter status sisi klien: `SEMUA`, `ON TRACK`, `COMPLETED`, `PLANNED`.
* **Acceptance Criteria:**
  * *Given* pengguna memilih filter status, *then* daftar tersaring instan tanpa *reload*; jika 0 hasil, tampilkan *empty state* + tombol reset filter.
  * *Given* baris *campaign* diklik, *then* *Detail Modal/Drawer* terbuka menampilkan deskripsi lengkap, progres, PIC, target tanggal, dan tautan dokumen (jika ada). Modal dapat ditutup lewat tombol `ESC`, tombol tutup, atau klik *backdrop*.

#### FR-05 — Profil & Direktori Tim (*Maintenance Plant 5 Team*)
* Membaca dari `src/config/team.config.json` (`id`, `name`, `role`, `areaScope`, `photoUrl`).
* **Acceptance Criteria:**
  * *Given* `photoUrl` kosong atau gagal dimuat (`onError`), *then* komponen merender *fallback* blok geometris berinisial nama di atas latar `#171F26` dengan aksen `#2DD4BF` tanpa menampilkan ikon gambar rusak.

#### FR-06 — Kanal Kontak & Informasi Eskalasi
* Membaca dari `src/config/contact.config.json` (lokasi Plant 5, jadwal *shift*, nomor ekstensi/darurat, email tim, tautan cepat ke *App 01*).
* **Acceptance Criteria:**
  * *Given* pengguna mengklik nomor kontak atau email, *then* nilai tersalin ke *clipboard* dan muncul *toast* konfirmasi.

#### FR-07 — Isolasi Kesalahan (*Module Error Boundary*)
* Setiap modul utama (terutama Dashboard KPI dan Campaign) dibungkus *React Error Boundary* independen.
* **Acceptance Criteria:**
  * *Given* terjadi *runtime/parsing error* di modul Dashboard KPI, *then* hanya modul KPI yang menampilkan kartu galat + tombol muat ulang, sementara *Gateway* 3 aplikasi tetap berfungsi penuh.

### C.3 Non-Functional Requirements `[Assumption]`
* **NFR-01 — Performa & Aset Lokal:** LCP `<= 2.0s` pada jaringan intranet/4G; CLS `< 0.1`. *Font* (`Oswald`, `Space Mono`, `Inter`) wajib *self-hosted* (`@fontsource` atau `/public/fonts`). Efek animasi *film grain* (`.vessa-grain`) dan *Lenis smooth scroll* dari referensi **dihapus**.
* **NFR-02 — Keamanan Sisi Klien:** Dilarang menyimpan *API key*, *token*, atau kredensial di *client bundle*. Endpoint KPI dikonfigurasi via *environment variable* (`VITE_KPI_API_URL`) dan hanya mengonsumsi data ringkasan *read-only* non-sensitif. Semua tautan eksternal wajib menggunakan `rel="noopener noreferrer"`.
* **NFR-03 — Aksesibilitas:** Memenuhi kontras **WCAG 2.1 Level AA** (teks sekunder mencapai kontras 7.2:1 / AAA). Mendukung navigasi *keyboard* penuh (`Tab`, `Enter`, `Esc`) dengan indikator *focus ring* yang jelas (`outline: 2px solid #2DD4BF`), serta menghormati `prefers-reduced-motion`.
* **NFR-04 — Kompatibilitas & *Breakpoints*:** Mendukung 2 versi terakhir Chrome, Edge, Safari, dan Firefox pada 4 *breakpoints*:
  * Mobile (Lapangan): `360px–767px` (1 kolom, target sentuh minimal `44x44px`).
  * Tablet: `768px–1023px` (2 kolom).
  * Desktop: `1024px–1919px` (3–4 kolom, `max-w-7xl`).
  * Monitor *Control Room* / TV: `>= 1920px` (skala tipografi & *padding* proporsional).
* **NFR-05 — *Maintainability*:** Pemisahan ketat antara komponen UI (`src/components/`) dan data konfigurasi (`src/config/*.json`).

---

## Bagian D: Design & User Experience

### D.1 User Flow (UX Flow)

```mermaid
flowchart TD
    Start([Pengguna Membuka Portal Plant 5]) --> LoadConfig[Muat Konfigurasi JSON & Render Hero + App Gateway]
    LoadConfig --> FetchKPI{Fetch Data KPI API}

    FetchKPI -- Berhasil --> RenderLive[Tampilkan KPI + Badge LIVE DATA]
    FetchKPI -- Gagal / Offline --> RenderFallback[Tampilkan Data Cache/Mock + Banner Peringatan]

    LoadConfig --> Branch{Pilih Tujuan Pengguna}

    Branch -->|1. Akses Aplikasi| CheckStatus{Status Aplikasi?}
    CheckStatus -- ACTIVE --> OpenApp[Buka URL Aplikasi di Tab Baru]
    CheckStatus -- MAINTENANCE --> DisabledState[Tombol Nonaktif + Label Pemeliharaan]

    Branch -->|2. Evaluasi KPI| FilterKPI[Pilih Periode: Bulanan / Kuartalan / YTD]
    FilterKPI --> ManualRefresh[Refresh Manual / Auto-Refresh 5 Menit]
    ManualRefresh --> FetchKPI

    Branch -->|3. Campaign Program Kerja| FilterCamp[Filter Status Program Kerja]
    FilterCamp --> OpenModal[Klik Item -> Buka Modal Detail Progres & PIC]
    OpenModal --> CloseModal[Tutup Modal via ESC / Backdrop]

    Branch -->|4. Tim & Kontak Eskalasi| ViewTeam[Lihat Direktori Peran & Area Plant 5]
    ViewTeam --> CopyContact[Klik Kontak -> Salin ke Clipboard + Toast]
```

### D.2 Design System Tokens — *Precision Telemetry* (Adaptasi *Atelier Vessa*)

Mempertahankan DNA geometris *Atelier Vessa* (*hairline grid*, sudut tajam `0px`, tipografi `Oswald` + `Space Mono` + `Inter`, penomoran indeks `01 / 03`, kurung `[ ]`), dengan palet warna **Precision Telemetry** agar bebas tabrakan warna status industri:

```css
:root {
  /* Core Surfaces & Text */
  --bg-canvas: #0F1419;                       /* Deep Slate */
  --bg-surface: #171F26;                      /* Elevated Slate (Cards, Modals) */
  --text-primary: #EDF2F7;                    /* High-contrast Off-White (16.5:1) */
  --text-secondary: #94A3B8;                  /* Muted Slate (7.2:1 - AAA) */
  --border-hairline: rgba(237, 242, 247, 0.12);

  /* Brand Accent */
  --accent-primary: #2DD4BF;                  /* Clean Teal (Indices, Brackets, Active Focus) */

  /* Semantic Status Layer (Industrial Telemetry) */
  --status-ok: #34D399;                       /* Muted Emerald (ACTIVE, ON_TARGET, LIVE) */
  --status-warn: #F59E0B;                     /* Industrial Amber (MAINTENANCE, MOCK/CACHED, WARNING) */
  --status-err: #EF4444;                      /* Signal Red (CRITICAL, FETCH_ERROR) */

  /* Geometry & Typography */
  --radius-base: 0px;                         /* Sharp brutalist corners */
  --font-display: 'Oswald', 'Arial Narrow', sans-serif;
  --font-mono: 'Space Mono', monospace;
  --font-sans: 'Inter', system-ui, sans-serif;
}
```

### D.3 Blueprint Struktur Layar (*Single-Page Vertical Architecture*)
1. **Section 00 — Sticky Top Navigation (`64px`):** Kiri: `MAINTENANCE PLANT 5` (`Oswald`) + sub-label `ENGINEERING & INFRASTRUCTURE DIV.` (`Space Mono`). Kanan: 5 tautan jangkar bergaya kurung `[ GATEWAY ]`, `[ KPI ]`, `[ CAMPAIGN ]`, `[ TEAM ]`, `[ CONTACT ]`.
2. **Section 01 — Compact Hero & 3-Card Application Gateway (*Above the Fold*):** Kicker mono (`◆ PLANT 05 — OPERATIONAL PORTAL`), judul ringkas (`RELIABILITY & MAINTENANCE HUB`), diikuti *grid* 3 kolom sejajar berbatas *hairline* untuk `App 01`–`App 03` lengkap dengan *badge* status, tombol `[ BUKA APLIKASI ↗ ]`, dan tombol salin URL.
3. **Section 02 — KPI Monitoring & Performance Evaluation Dashboard:** Header `PERFORMANCE TELEMETRY` + filter periode + *badge* status sumber data + *timestamp* + tombol `[ REFRESH ]`. Baris 1: 4 kartu angka besar (`Oswald`, `tabular-nums`). Baris 2: Grafik tren SVG 6 bulan dengan *corner ticks* aksen `#2DD4BF`.
4. **Section 03 — Campaign Program Kerja Plant 5:** Tab filter status + daftar baris terindeks (`01`–`06`) dipisah `hairline-t`, lengkap dengan *progress bar* tajam (`0px` radius), *badge* status, dan trigger `[ DETAIL ]` menuju *Modal Drawer*.
5. **Section 04 — Profil & Direktori Tim:** Pernyataan misi/kapabilitas dalam tipografi `Oswald font-light`, diikuti *grid* 3–4 kolom anggota inti (rasio `4:5`, *grayscale-to-color* saat *hover*, atau *fallback* inisial geometris).
6. **Section 05 — Kanal Kontak Eskalasi & Footer:** Grid 2 kolom (lokasi Plant 5, jadwal *shift*, kontak klik-untuk-salin, dan tombol cepat menuju *App 01*) + *footer watermark* `PLANT 05` (`opacity: 0.05`).

### D.4 Rekomendasi Struktur Folder Proyek
```text
src/
├── config/
│   ├── apps.config.json         # Data 3 aplikasi fullstack (URL, status, deskripsi)
│   ├── campaigns.config.json    # Daftar program kerja Plant 5
│   ├── team.config.json         # Direktori peran & anggota inti
│   ├── contact.config.json      # Informasi kontak & eskalasi
│   └── kpi.mock.json            # Fallback structured mock data KPI
├── services/
│   └── kpiService.ts            # Fetch adapter + Page Visibility polling + cache fallback
├── components/
│   ├── ErrorBoundary.tsx        # Isolasi kesalahan per modul (FR-07)
│   ├── Navbar.tsx               # Sticky nav + mobile drawer (FR-01)
│   ├── AppGateway.tsx           # Hero + 3-card gateway (FR-02)
│   ├── KpiDashboard.tsx         # 4 KPI cards + SVG trend chart + UI states (FR-03)
│   ├── CampaignSection.tsx      # Index list + filter + Detail Modal (FR-04)
│   ├── TeamSection.tsx          # Profile + team grid + avatar fallback (FR-05)
│   ├── ContactSection.tsx       # Escalation info + copy-to-clipboard (FR-06)
│   └── Toast.tsx                # Notifikasi salin URL/kontak
├── styles/
│   └── tokens.css               # CSS custom properties Precision Telemetry
└── App.tsx
```

---

## Bagian E: Evaluation, Risks & Release Plan

### E.1 Success Metrics (KPIs) `[Assumption]`

| Kategori | Metrik (KPI) | Cara Pengukuran | Target (30–90 Hari Pasca-Rilis) |
| :--- | :--- | :--- | :--- |
| **Efisiensi Operasional** | *Time-to-Access* Aplikasi | Uji waktu (*usability test*) dari buka portal hingga klik aplikasi tujuan | `<= 10 detik` (1 klik di *above-the-fold*) |
| **Adopsi Tim Inti** | Tingkat Penggunaan Portal | *Unique internal IP/user* mingguan pada *server access log* (mengecualikan IP monitor *control room*) | `>= 80%` personel *Maintenance Plant 5 Team* aktif mingguan |
| **Transparansi Kinerja** | Kesiapan *Live KPI Feed* | Persentase ketersediaan status `LIVE DATA` pada jam kerja | `100%` terhubung ke *read-only endpoint* pada Hari ke-30; *uptime* `>= 99%` |
| **Kesegaran Konten** | Kepatuhan Pembaruan *Campaign* | Audit pembaruan `campaigns.config.json` & `team.config.json` | `100%` diperbarui rutin minimal 1x/bulan |
| **Nilai Tambah (*Stakeholder*)** | Skor Persepsi & Kejelasan Informasi | Survei singkat (skala 1–5) ke Tim Produksi, *Dept of Maintenance 2*, & *Engineering & Infrastructure Div.* | Skor rata-rata `>= 4.2 / 5.0` |
| **Kinerja Teknis** | LCP & *JS Error Rate* | Audit *Lighthouse* lokal + uji perangkat lapangan | LCP `<= 2.0s`; `0` *blocking error* pada *Application Gateway* |

### E.2 Assumptions, Risks & Dependencies `[Assumption]`

| Tipe | Item | Dampak | Rencana Mitigasi |
| :--- | :--- | :--- | :--- |
| **Dependency** | Kesiapan *Read-Only KPI Endpoint* & CORS dari 3 aplikasi *fullstack* | **Tinggi** | Gunakan *adapter* dengan *fallback mock* + *badge* `MODE SIMULASI` di `v1.0` sambil mengoordinasikan pembukaan *endpoint* dan *whitelist* CORS. |
| **Dependency** | Penyediaan *Hosting* Intranet (*static web server* Nginx/IIS) dari unit TI | **Tinggi** | Ajukan permintaan *hosting* di Minggu 1; gunakan *relative asset path* agar portabel di *subpath* maupun *subdomain*. |
| **Risk** | Kebocoran data sensitif pada KPI tanpa *login* | **Tinggi** | Batasi *payload* hanya pada angka agregat non-finansial/non-sensitif dan batasi akses portal hanya di jaringan intranet. |
| **Risk** | Konten *stale* karena pembaruan manual via JSON | **Sedang** | Tunjuk 1 PIC Admin Plant 5 untuk pembaruan rutin tiap awal bulan (H+2 *closing*) dan tampilkan *timestamp* pembaruan terakhir. |
| **Risk** | Ketiadaan foto tim/area yang lolos aturan dokumentasi pabrik | **Sedang** | Gunakan *fallback* avatar inisial geometris (FR-05) dan visual berbasis tipografi/grafik. |

### E.3 Release Plan (Timeline & Milestones) `[Assumption]`

| Fase | Rentang Waktu | Target Deliverables & Milestones | Penanggung Jawab |
| :--- | :--- | :--- | :--- |
| **Fase 1: Foundation & Gateway** | Minggu 1 (14–18 Des 2026) | Setup React + Vite + Tailwind, *self-hosted fonts*, token *Precision Telemetry*, *Sticky Nav*, Hero, dan 3 Kartu *Application Gateway* berbasis `apps.config.json`. | Frontend Dev / AI Coding Agent |
| **Fase 2: Core Modules & Adapter** | Minggu 2 (21–25 Des 2026) | Implementasi *KPI Dashboard* + grafik tren SVG + seluruh *UI states*, *Campaign* + *Detail Modal*, Direktori Tim + *fallback*, Kontak Eskalasi, dan *Error Boundaries*. | Frontend Dev / AI Coding Agent |
| **Fase 3: QA, Aksesibilitas & Pilot** | Minggu 3 (28 Des 2026 – 1 Jan 2027) | Uji lintas *breakpoint* (`360px`–`1920px+`), audit WCAG AA, uji intranet/*offline*, pengisian data asli 3 aplikasi/KPI/*campaign*/tim, dan *Internal Pilot* tim Plant 5. | Manager Maintenance Plant 5 & Tim Inti |
| **Fase 4: Go-Live & Rollout** | Minggu 4 (4–8 Jan 2027) | Perbaikan temuan *pilot*, *deployment* ke server intranet, penyambungan *live KPI endpoint* (atau fase 1 *cached JSON*), dan sosialisasi ke *Dept of Maintenance 2* serta *Engineering & Infrastructure Division*. | Manager Maintenance Plant 5 & Unit TI |