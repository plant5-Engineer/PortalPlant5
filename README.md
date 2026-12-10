# PortalPlant5 — Maintenance Plant 5 Team Operational Portal

Portal *frontend-only* (React + Vite + TypeScript + Tailwind CSS) sebagai gerbang akses 3 aplikasi *fullstack*,
*dashboard* KPI *read-only*, *showcase campaign* program kerja, direktori tim, dan kanal kontak eskalasi.
Implementasi mengacu pada **PRD `v1.1`** ([`docs/PRD-v1.1.md`](docs/PRD-v1.1.md); arsip [`v1.0`](docs/PRD-v1.0.md)).

Tampilan v1.1 (`F3 · S2 · LCD · BENTO · Z2`): *bento grid* satu halaman, modul bersudut 22 px dengan *glow edge*,
angka KPI bergaya LCD *seven-segment*, *zoom* 6% pada kotak yang disorot (kotak lain meredup, kecuali Warning/Critical),
dan navigasi pintasan *sticky* yang membesar saat *hover*. Font: Sora, Inter, IBM Plex Mono, DSEG7 Classic (OFL, *self-hosted*).
Halaman perbandingan gaya yang menjadi dasar keputusan ada di [`design/style-lab/`](design/style-lab/).

## Menjalankan

```bash
npm install
npm run dev        # server pengembangan
npm run build      # type-check + build statis ke dist/
npm run preview    # menyajikan dist/ secara lokal
```

Butuh Node.js 20+ hanya untuk proses build. Hasil `dist/` adalah berkas statis murni (HTML/CSS/JS/font), tanpa CDN eksternal.

## Memperbarui konten (tanpa mengubah komponen React)

| Berkas | Isi |
| :--- | :--- |
| `src/config/apps.config.json` | 3 aplikasi: `name`, `url`, `status` (`ACTIVE` / `MAINTENANCE`) |
| `src/config/campaigns.config.json` | `lastReviewed` + daftar program kerja (`status`: `ON_TRACK` / `COMPLETED` / `PLANNED`) |
| `src/config/team.config.json` | Misi, kapabilitas, anggota (`photoUrl` kosong → avatar inisial) |
| `src/config/contact.config.json` | Lokasi, shift, kontak, alur eskalasi, `reportAppId` |
| `src/config/kpi.mock.json` | Data contoh KPI untuk MODE SIMULASI |

> **Penting:** berkas JSON di `src/config/` di-*bundle* saat build. Setiap perubahan konten **wajib** diikuti
> `npm run build` dan penyalinan ulang `dist/` ke server. JSON yang tidak valid akan menggagalkan build
> (bukan merusak halaman produksi).

Seluruh isi konfigurasi saat ini adalah **placeholder/contoh** (URL, nama personel, ekstensi, deskripsi *campaign*)
dan harus diganti data asli pada Fase 3.

## Endpoint KPI (opsional)

Salin `.env.example` menjadi `.env` lalu isi:

```
VITE_KPI_API_URL=https://host-internal/api/plant5/kpi-summary
```

Portal memanggil `GET {VITE_KPI_API_URL}?period=monthly|quarterly|ytd` dan mengharapkan kontrak:

```json
{
  "lastUpdated": "2026-12-10T08:00:00+07:00",
  "period": "monthly",
  "metrics": [
    { "id": "availability", "label": "Equipment Availability", "value": 96.4, "unit": "%",
      "target": 95.0, "trend": "+1.2%", "status": "ON_TARGET" }
  ],
  "history": [ { "label": "Jul", "availability": 94.8, "pmCompliance": 91.0 } ]
}
```

- `status`: `ON_TARGET` | `WARNING` | `CRITICAL` (dihitung oleh sumber data, bukan oleh portal).
- Kunci di `history` harus sama dengan `metrics[].id` agar tampil di grafik tren.
- `sourceMode` pada payload **diabaikan**; portal menentukan `LIVE` / `CACHED` / `MOCK` sendiri berdasarkan cara data diperoleh.
- Endpoint harus mengizinkan CORS dari origin portal (kecuali disajikan dari origin yang sama).
- Jangan pernah menaruh token/API key di variabel `VITE_*` — nilainya tertanam di bundle publik.

Urutan *fallback*: LIVE → cache terakhir per periode (`localStorage`) → MOCK (selalu berlabel `MODE SIMULASI`).
*Auto-refresh* 5 menit hanya aktif bila endpoint diatur, dan dijeda saat tab tidak terlihat.

## Deploy ke GitHub Pages (pratinjau publik)

Workflow `.github/workflows/deploy-pages.yml` membangun dan menerbitkan portal setiap ada push ke `main`.

1. **Sekali saja:** buka repo → *Settings* → *Pages* → *Build and deployment* → *Source* pilih **GitHub Actions**.
2. Gabungkan (*merge*) perubahan ke branch `main`. Workflow berjalan otomatis (lihat tab *Actions*, ±1–2 menit).
3. Buka **https://plant5-engineer.github.io/PortalPlant5/**

Untuk menjalankan ulang tanpa push: tab *Actions* → *Deploy to GitHub Pages* → *Run workflow*.

> **Peringatan:** situs GitHub Pages dari repo public dapat dibuka **siapa pun di internet**. Jangan isi
> `src/config/` dengan nama personel, nomor ekstensi, atau URL internal asli selama portal di-hosting di sini.
> Tautan ke aplikasi intranet juga tidak akan terbuka dari luar jaringan kantor.

## Deploy ke intranet

Build memakai *relative asset path* (`base: './'`), sehingga `dist/` dapat diletakkan di subpath
(mis. `http://intranet/plant5/`) atau subdomain tanpa build ulang. Navigasi memakai anchor (`#kpi`),
jadi tidak perlu aturan *rewrite* SPA.

Contoh Nginx:

```nginx
location /plant5/ {
    alias /var/www/plant5/dist/;
    location ~* \.(js|css|woff2?)$ { expires 1y; add_header Cache-Control "public, immutable"; }
    location = /plant5/index.html { add_header Cache-Control "no-cache"; }
}
```

> Tombol salin (*copy-to-clipboard*) memakai Clipboard API bila halaman disajikan via HTTPS, dan otomatis
> beralih ke metode lama (`execCommand`) di HTTP biasa.

## Struktur

```
src/
├── config/          # konten & data (JSON)
├── services/        # kpiService.ts — adapter fetch, validasi kontrak, cache, mock
├── hooks/           # useKpiFeed.ts (state machine KPI + polling), KpiFeedContext.tsx, useReveal.ts
├── components/      # Navbar, AppGateway (+Snapshot), KpiDashboard (KpiCluster), TrendChart (TrendTile),
│                    # CampaignSection, TeamSection, ContactSection, Modal, Footer, ErrorBoundary, Toast, StatusBadge
├── lib/             # format, clipboard, loader konfigurasi
└── styles/tokens.css  # token desain Precision Telemetry v1.1
```

> Angka KPI bergaya LCD memakai titik sebagai pemisah desimal (`96.4`) karena font *seven-segment* tidak memiliki koma.
