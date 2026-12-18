<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme-header-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/readme-header-light.svg" />
    <img alt="Mehan Design System — @alamehan 2.5D kinetic banner" src="./assets/readme-header-light.svg" width="100%" />
  </picture>

  <p>
    <a href="./README.md">← English</a> · <strong>Bahasa Indonesia</strong>
    &nbsp;&nbsp;·&nbsp;&nbsp;
    <a href="https://alamehan.github.io/mehan-design-system/"><strong>✨ Buka Live Studio</strong></a> ·
    <a href="./STUDIO.html">STUDIO.html Offline</a> ·
    <a href="https://alamehan.github.io/">Portfolio</a> ·
    <a href="./LICENSE">Lisensi MIT</a>
  </p>
</div>

> 🎨 Design system UI & UX aksesibel dan taktil di atas Meta Astryx — 12 tema hidup & ekspor 1-klik ke React, HTML, AI & Figma — crafted by @alamehan
>
> `design-system` `ui-components` `design-tokens` `react` `tailwindcss` `wcag` `figma` `ai-ready`

---

## Kenapa Mehan Design System Dibuat

Saat membangun aplikasi digital modern, banyak tim terjebak di antara dua pilihan sulit: menghabiskan berbulan-bulan merakit tombol, menu dropdown, dan jendela dialog dari nol — yang tampak cantik di gambar desain tetapi sering bermasalah saat dipakai lewat keyboard, layar HP, atau mode gelap — atau memakai komponen instan yang terasa kaku, dingin, dan seragam dengan produk lain.

**Mehan Design System** mengambil langkah yang jauh lebih cerdas dan penuh dedikasi. Di balik layar, Mehan berdiri di atas **[Meta Astryx](https://astryx.atmeta.com)** — mesin komponen open-source milik Meta yang sudah teruji — sehingga keandalan fungsi dan aksesibilitasnya langsung beres sejak hari pertama. Di atas fondasi kokoh itu, **100% sentuhan Product Design dan Engineering** dicurahkan pada *bagaimana produk terasa saat disentuh manusia*: permukaan porselen yang jernih dan taktil, tombol 3D yang mantap ditekan, ukuran yang selaras di semua komponen, 12 suasana warna siap pakai, serta panduan penulisan UX dua bahasa (Indonesia dan Inggris) yang membumi.

---

## Langsung Coba Sekarang

| Apa yang ingin kamu lakukan | Buka bagian ini |
|---|---|
| **Menjelajahi 12 tema visual, komponen interaktif & contoh halaman utuh** | Kunjungi **[alamehan.github.io/mehan-design-system](https://alamehan.github.io/mehan-design-system/)** |
| **Membuka aplikasi Studio secara penuh tanpa koneksi internet** | Unduh lalu klik dua kali **[STUDIO.html](./STUDIO.html)** |
| **Mengubah ide aplikasi menjadi prototipe jadi lewat chat ChatGPT, Gemini, atau Claude** | Unduh **[mehan-portable-kit.zip](./release/mehan-portable-kit.zip)**, lampirkan langsung ke chat, lalu klik **2. Salin Prompt Chat AI** di Live Studio *(atau tempel `PROMPT-CHAT-AI.md` / [MEHAN-PORTABLE-AI-KIT.md](./release/MEHAN-PORTABLE-AI-KIT.md))* |
| **Memadukan sistem UI ini dengan playbook AI siap pakai atau mereplikasi arsitekturnya** | Kunjungi **[Mehan Skills Studio](https://alamehan.github.io/mehan-skills/)** ([GitHub](https://github.com/alamehan/mehan-skills)) · **[Replication Playbook](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** |

---

## Keunggulan Utama

- **12 Suasana Visual Siap Pakai & Nyaman Dibaca:** Dimulai dari *Porcelain SaaS* yang jernih (Bricolage Grotesque, Figtree, dan Geist Mono), serta bisa berpindah satu klik ke *Confectionery* yang hangat, *Kyoto Matcha* yang teduh, hingga *Obsidian Linear* — otomatis terjaga kontrasnya di mode Terang maupun Gelap.
- **Proporsi Rapi, Dropdown Taktil & Ergonomi Layar HP Menyeluruh:** Tombol, kolom input (`16px` bebas auto-zoom), pilihan dropdown mengambang kustom (termasuk di HTML tanpa React), tab segmen, menu ter-clamp, hingga tata letak adaptif menjaga tampilan tetap tenang dan bebas overflow dari `360px` hingga layar lebar.
- **Komponen Ruang Kerja & Alat Kreatif Siap Pakai:** Selain komponen dasar, tersedia tata letak aplikasi multi-panel, kanvas kerja interaktif, grafik data, pemilih warna & gradasi, editor kode/markdown, serta penyimpan draf formulir otomatis.
- **Racik Langsung, Pakai di Mana Saja:** Sesuaikan warna merek, koleksi font open-source bawaan, dan kelengkungan sudut langsung di **Theme Editor**, lalu ekspor dalam satu klik ke **React / Tailwind**, **HTML Murni**, **Chat AI**, maupun **Figma**.
- **Panduan UX & Bahasa Antarmuka yang Manusiawi:** Dilengkapi 12 bab panduan praktis dua bahasa untuk merancang alur halaman yang tidak membingungkan, pesan error yang membantu, dan kalimat tombol yang jelas.

---

## Detail Teknis & Panduan Developer

<details>
<summary><strong>🛠️ Quickstart 30 Detik (Chat AI, Web Tanpa React &amp; React / Next.js)</strong></summary>

### 1. Prototipe Chat AI (ChatGPT, Gemini, Claude — Bebas Blokir CSP)
1. Unduh **[`mehan-portable-kit.zip`](./release/mehan-portable-kit.zip)** (atau klik **1. Unduh Paket (.zip)** di Live Studio untuk membawa tema kustommu).
2. Lampirkan file `.zip` langsung ke ChatGPT, Gemini, atau Claude (tanpa perlu diekstrak), klik **2. Salin Prompt Chat AI** di Live Studio (atau tempel isi `PROMPT-CHAT-AI.md` dari dalam ZIP), lalu tulis aplikasi yang ingin dibuat.
3. AI membaca langsung contoh referensi emas `examples/reference-single-file.html`, `mehan/mehan-theme.css`, dan `mehan/mehan-portable.min.js` dari lampiran dan menghasilkan 1 file `.html` mandiri yang tampil utuh di ChatGPT Canvas, Gemini Canvas, maupun Claude Artifacts. *(Butuh alternatif mandiri pengganti Langkah 1 & 2 tanpa file ZIP? Buka menu panah `▾` di sebelah tombol Salin Prompt Chat AI untuk menyalin [`MEHAN-PORTABLE-AI-KIT.md`](./release/MEHAN-PORTABLE-AI-KIT.md) atau [`MEHAN-AI-PROTOTYPE-KIT.md`](./release/MEHAN-AI-PROTOTYPE-KIT.md) dan tempel sendiri dengan ide aplikasimu di baris paling bawah.)*

### 2. Proyek Web Tanpa React (HTML, Vue, Svelte, Astro, HTMX, Backend — Tanpa Bundler)
Ekstrak **[`mehan-portable-kit.zip`](./release/mehan-portable-kit.zip)** ke folder proyekmu (tanpa perlu Node.js), atau pasang dan audit langsung lewat `npx` (`Node.js >= 22.13`) tanpa `git clone`:

```bash
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --portable
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan doctor .
```

- **Aset Mandiri di [`release/`](./release):** [`mehan-fonts.css`](./release/mehan-fonts.css) + [`mehan-portable.css`](./release/mehan-portable.css) + [`mehan-portable.min.js`](./release/mehan-portable.min.js) + [`mehan-tokens.w3c.json`](./release/mehan-tokens.w3c.json) (token W3C Figma).

### 3. Aplikasi React 19, Next.js, atau Vite (`@mehan/astryx` + `@astryxdesign/core`)
Buat otomatis `MehanProvider.tsx`, `mehan.css`, dan aturan kepatuhan multi-agent (`.agents/rules/mehan-design-system.md`, `AGENTS.md`, `CLAUDE.md`) di proyek **React 19 (`>= 19.0.0`)** mana pun (`Node.js >= 22.13`) tanpa clone lokal, lalu pasang dari paket rilis GitHub:

```bash
npx -y -p "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-portable.tgz" mehan init . --github
pnpm add @astryxdesign/core@~0.7.17 @stylexjs/stylex@^0.19.0 lucide-react "https://github.com/alamehan/mehan-design-system/raw/main/release/mehan-astryx.tgz"
pnpm add -D @astryxdesign/cli@~0.7.17
pnpm exec astryx init --features agents
```

*(Tips: Ganti `/raw/main/` menjadi `/raw/<commit-atau-tag>/` di `package.json` jika ingin mengunci versi tarball secara permanen.)*

</details>

<details>
<summary><strong>🎨 Daftar 12 Tema, Peta Arsitektur &amp; Struktur Folder</strong></summary>

### Daftar Tema Siap Pakai

| Tema | Karakter | Atmosfer | Font Judul / Isi | Nuansa Visual |
|---|---|---|---|---|
| **Porcelain SaaS** *(Bawaan)* | Identitas Utama | `porcelain` | `Bricolage Grotesque` / `Figtree` | Putih porselen jernih & tombol 3D biru tegas |
| **Confectionery** | Kreatif Hangat | `confectionery` | `Bricolage Grotesque` / `Figtree` | Kertas krem hangat & tombol 3D merah beri yang ramah |
| **Espresso Berry** | Taktil Ringkas | `confectionery` | `Bricolage Grotesque` / `Figtree` | Ukuran padat `32px` & penanda tab espresso tegas |
| **Sunlit Butter** | Cerah & Hangat | `butter` | `Outfit` / `Outfit` | Kanvas kuning mentega lembut & aksen biru kobalt tajam |
| **Kyoto Matcha** | Tenang & Organik | `matcha` | `Bricolage Grotesque` / `Figtree` | Permukaan hijau teh lembut & mode gelap lumut teduh |
| **Artisanal Cacao** | Editorial Serif | `cacao` | `Fraunces` / `Albert Sans` | Nuansa oat hangat, cokelat sangrai & tipografi serif |
| **Cloud Y2K Pop** | Ekspresif & Lembut | `periwinkle` | `Poppins` / `Poppins` | Ungu pastel sejuk dengan sudut membulat yang ceria |
| **Obsidian Linear** | Presisi Teknis | `obsidian` | `Albert Sans` / `JetBrains Mono` | Abu titanium & hitam karbon dengan sudut tegas |
| **Stone Editorial** | Ruang Baca Tenang | `stone` | `Fraunces` / `Figtree` | Batu pasir hangat & hijau toska teduh untuk alat AI/tulis |
| **Solar Citrus** | Studio Kreatif | `butter` | `Bricolage Grotesque` / `Outfit` | Kanvas keemasan berpadu aksen jeruk mandarin segar |
| **Nordic Fjord** | Analitik Tajam | `porcelain` | `Montserrat` / `Figtree` | Kejernihan tinggi berpadu biru kehijauan fjord |
| **Velvet Crimson** | Berani & Klasik | `stone` | `Fraunces` / `Figtree` | Permukaan batu lembut dengan kontras merah rubi pekat |

### Arsitektur Monorepo

```mermaid
flowchart LR
  dna["@mehan/dna<br/>Matematika Warna · Kontras · W3C"] --> ast["@mehan/astryx<br/>Tema Astryx · Komponen · Font"]
  dna --> prt["@mehan/portable<br/>CSS/JS Mandiri · AI Kit"]
  ast --> stu["apps/studio<br/>Studio Interaktif 2 Bahasa"]
  prt --> stu
  stu --> web["GitHub Pages + STUDIO.html Offline"]
  ast --> rel["release/*.tgz + W3C JSON<br/>(via scripts/pack-release.mjs)"]
  prt --> rel
```

| Jalur | Peran |
|---|---|
| [`packages/dna`](./packages/dna) | `@mehan/dna` — Mesin warna perseptual OKLCH, atmosfer, aksen, penguji kontras WCAG 2.2 AA, riwayat undo/redo, pemformat `Intl`, dan pengekspor token W3C. |
| [`packages/astryx`](./packages/astryx) | `@mehan/astryx` — Penyedia tema resmi Meta Astryx (`createMehanTheme`), tema siap pakai, komponen ruang kerja & kreatif, runtime hooks, font offline WOFF2, dan dokumentasi AI agent. |
| [`packages/portable`](./packages/portable) | `@mehan/portable` — Generator CSS mandiri `.mh-*`, runtime JS ringan, pembuat AI Prototype Kit, dan starter HTML tanpa bundler. |
| [`apps/studio`](./apps/studio) | `@mehan/studio` — Aplikasi Studio interaktif (`ID`/`EN`) yang tertata dalam `components/`, `views/`, `catalog/`, `templates/`, `theme-editor/`, dan `gallery/` (Showcase berisi contoh layar hidup di halaman Ringkasan). |
| [`bin/mehan.mjs`](./bin/mehan.mjs) | CLI lintas sistem operasi untuk inisialisasi proyek, pemeriksaan kepatuhan & ekspor token (`init`, `doctor`, `tokens`, `ai-kit`, `set-scope`). |
| [`scripts/`](./scripts) | Orkestrator rilis [`pack-release.mjs`](./scripts/pack-release.mjs) serta skrip jalan pintas satu klik untuk Windows (`.cmd`) dan macOS/Linux (`.command`). |
| [`release/`](./release) | Paket siap pasang evergreen (`mehan-dna.tgz`, `mehan-astryx.tgz`, `mehan-portable.tgz`), bundel 1-klik `mehan-portable-kit.zip`, CSS/Font/JS Portable, AI Kits, HTML CDN, dan token W3C. |
| [`docs/`](./docs) | **[`DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md`](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** — Cetak biru lengkap membangun Design System saudara. |
| [`tests/`](./tests) | [`tests/unit/`](./tests/unit) (tes matematika warna, CLI & kerapian repo via Vitest) dan [`tests/e2e/`](./tests/e2e) (tes visual browser & aksesibilitas `axe` via Playwright). |

Jalankan `pnpm install && pnpm verify` *(membutuhkan `Node.js >= 22.13.0` dan `pnpm >= 10`; atau klik dua kali [`scripts/verify-windows.cmd`](./scripts/verify-windows.cmd) / [`scripts/verify-mac-linux.command`](./scripts/verify-mac-linux.command))* untuk menjalankan rangkaian verifikasi otomatis (`build`, `typecheck`, `mehan doctor`, `test:unit`, `verify:astryx`, dan `test:e2e`).

</details>

<details>
<summary><strong>🧭 Batasan Desain, Stabilitas Versi &amp; Panduan Replikasi</strong></summary>

- **Versi Mesin Dikunci Aman (`@astryxdesign/core ~0.7.17`):** Versi dikunci sengaja agar pembaruan luar tidak pernah mengubah perilaku fokus keyboard atau tampilan secara diam-diam; pembaruan diuji terukur lewat `pnpm verify`.
- **Komponen Inti Tetap Murni:** Komponen dasar (`Button`, `Dialog`, `Selector`, `Table`, `Tabs`) tetap menggunakan komponen asli Meta Astryx yang diatur lewat jalur tema resmi (`createMehanTheme.ts`).
- **Pisahkan Repo untuk Karakter Industri yang Berbeda:** Mehan dirancang untuk aplikasi SaaS modern, studio kreatif, dan ruang kerja AI. Untuk sistem perusahaan padat data seperti **HRIS**, **Project Management**, atau **ERP**, ikuti panduan langkah demi langkah di **[`docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md`](./docs/DESIGN-SYSTEM-REPLICATION-PLAYBOOK.md)** bersama [`AGENTS.md`](./AGENTS.md) dan [`CLAUDE.md`](./CLAUDE.md).
- **Playbook Agen AI Pendamping:** Padukan Mehan Design System dengan **[Mehan Skills](https://github.com/alamehan/mehan-skills)** ([Live Studio](https://alamehan.github.io/mehan-skills/)) — kumpulan playbook `SKILL.md` satu-file yang dibangun di atas fondasi Porcelain SaaS yang sama.

</details>

---

Dirancang dan dibangun sepenuh hati oleh **[M. Raihan Rafiiful Allaam (@alamehan)](https://alamehan.github.io)** — *Product Designer & Product Engineer*. Dirilis di bawah [Lisensi MIT](./LICENSE) (lihat [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)).
