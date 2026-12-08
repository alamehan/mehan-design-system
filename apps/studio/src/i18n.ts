import {STUDIO_MINOR_VERSION, type StudioLang} from './studioState';

export const STUDIO_COPY = {
  id: {
    nav: {
      overview: 'Ringkasan',
      components: 'Komponen',
      templates: 'Pola & Templat',
      uxCopy: 'UX & Bahasa',
      maintain: 'Perawatan',
      customize: 'Theme Editor',
      info: 'Info & Pembuat',
      shortcuts: 'Pintasan keyboard (?)',
      light: 'Mode terang',
      dark: 'Mode gelap',
    },
    overview: {
      eyebrow: `Mehan Design System v${STUDIO_MINOR_VERSION}`,
      heroTitle:
        'Antarmuka taktil & aksesibel — dirancang siap rilis di Web, AI, dan Figma.',
      heroDesc:
        'Berdiri di atas fondasi Meta Astryx dengan kedalaman permukaan yang presisi, ragam suasana visual instan, dan paket 1-klik untuk Chat AI maupun proyek produksi.',
      ctaCustomize: 'Ubah Tampilan',
      ctaCopyAiKit: 'Unduh Kit AI & Web (.zip)',
      ctaExploreComponents: 'Jelajahi Komponen',
      installTitle: 'Mulai pakai dalam 30 detik di alur kerja mana pun',
      installSub:
        'Setiap tombol unduh & salin di bawah otomatis menyertakan tema yang sedang aktif di layar ini:',
      cssPlain: 'CSS standar',
      cssTailwind: 'Tailwind v4',
      cardAiTitle: '1. Chat AI (ChatGPT / Gemini / Claude)',
      cardAiDesc:
        'Lampirkan mehan-portable-kit.zip + tempel PROMPT-CHAT-AI.md di ChatGPT, Gemini, atau Claude (atau salin 1 prompt mandiri tanpa file). Prototipe HTML tunggal langsung tampil utuh di Canvas / Artifacts tanpa terblokir CSP.',
      cardAiStep1: '1. Unduh mehan-portable-kit.zip (otomatis membawa tema aktifmu).',
      cardAiStep2: '2. Lampirkan ZIP ke ChatGPT / Gemini / Claude & tempel isi PROMPT-CHAT-AI.md.',
      cardAiStep3: '3. Tulis ide aplikasimu — pratinjau hidup tampil 100% patuh Mehan!',
      cardAiZipBtn: 'Unduh ZIP + Prompt (.zip)',
      cardAiOfflineBtn: 'Salin prompt mandiri',
      cardAiRealBtn: 'Kit React browser (.md)',
      cardHtmlTitle: '2. Web Tanpa React (HTML, Vue, Svelte)',
      cardHtmlDesc:
        'Ekstrak mehan-portable-kit.zip ke folder web mana pun (HTML murni, Vue, Svelte, Astro, HTMX, Laravel / Go) atau jalankan 1 perintah npx tanpa perlu git clone.',
      cardHtmlZipBtn: 'Unduh mehan-portable-kit.zip',
      cardHtmlNpxBtn: 'Salin perintah npx',
      cardHtmlW3cBtn: 'Token Figma W3C',
      cardReactTitle: '3. React, Next.js & Vite',
      cardReactDesc:
        'Pasang langsung dari paket rilis GitHub lewat npx tanpa clone lokal, atau tempel prompt setup ke AI Coding IDE (Cursor, Claude Code, Antigravity, Windsurf, Codex).',
      cardReactAgentBtn: 'Salin prompt AI IDE',
      cardReactCmdBtn: 'Salin perintah CLI',
    },
    components: {
      title: 'Katalog komponen & utilitas interaktif',
      subtitle:
        'Seluruh komponen dasar Meta Astryx dan komponen ruang kerja tambahan Mehan dalam satu tempat — lengkap dengan pratinjau hidup dan kode siap salin.',
      searchPlaceholder:
        'Cari komponen atau utilitas (Button, Selector, WorkspaceLayout, DataChart, ColorPicker)...',
    },
    ux: {
      title: 'Panduan praktis UX & penulisan teks antarmuka',
      subtitle:
        'Panduan interaktif agar tata letak tidak sumpek, form nyaman diisi, serta teks tombol dan pesan error mudah dipahami semua orang.',
      doLabel: 'Anjuran Mehan (lakukan)',
      dontLabel: 'Hindari (anti-pola)',
    },
    templates: {
      title: 'Tata letak ruang kerja, etalase tema & contoh halaman',
      subtitle:
        'Lihat bagaimana satu kerangka fleksibel membentuk 5 jenis halaman aplikasi, lalu uji tema pilihanmu langsung di halaman toko, dashboard analitik, pengaturan, dan studio 3D.',
      tabTopologies: 'Workspace Topologies (5-in-1)',
      tabShowcase: 'Theme Showcase (resmi)',
      tabDashboard: 'SaaS Analytics Dashboard',
      tabSettings: 'Governance & Settings',
      tabCanvas: '3D Product Studio',
    },
    maintain: {
      title: 'Penyimpanan tema, pembaruan & ekspor token',
      subtitle:
        'Simpan tema kustommu secara permanen ke repositori, uji versi terbaru Meta Astryx dengan aman, atau unduh token warna untuk Figma.',
    },
  },
  en: {
    nav: {
      overview: 'Overview',
      components: 'Components',
      templates: 'Patterns & Templates',
      uxCopy: 'UX & Copy',
      maintain: 'Maintain',
      customize: 'Theme Editor',
      info: 'About & Guide',
      shortcuts: 'Keyboard shortcuts (?)',
      light: 'Light mode',
      dark: 'Dark mode',
    },
    overview: {
      eyebrow: `Mehan Design System v${STUDIO_MINOR_VERSION}`,
      heroTitle:
        'Tactile, accessible UI — crafted to ship across Web, AI & Figma.',
      heroDesc:
        'Built on Meta Astryx with precision layered depth, instant visual moods, and 1-click export for Chat AI sandboxes and production apps.',
      ctaCustomize: 'Customize Theme',
      ctaCopyAiKit: 'Download AI & Web Kit (.zip)',
      ctaExploreComponents: 'Explore Components',
      installTitle: 'Start in 30 seconds across any workflow',
      installSub:
        'Every download and copy button below automatically embeds the theme currently active on your screen:',
      cssPlain: 'Plain CSS',
      cssTailwind: 'Tailwind v4',
      cardAiTitle: '1. Chat AI (ChatGPT / Gemini / Claude)',
      cardAiDesc:
        'Attach mehan-portable-kit.zip + paste PROMPT-CHAT-AI.md in ChatGPT, Gemini, or Claude (or copy the zero-file self-contained prompt). Single-file HTML outputs render natively in Canvas / Artifacts with zero CSP blocks.',
      cardAiStep1: '1. Download mehan-portable-kit.zip (pre-baked with your active theme).',
      cardAiStep2: '2. Attach the ZIP in ChatGPT / Gemini / Claude & paste PROMPT-CHAT-AI.md.',
      cardAiStep3: '3. Describe your product — live preview renders 100% Mehan-compliant!',
      cardAiZipBtn: 'Download ZIP + Prompt (.zip)',
      cardAiOfflineBtn: 'Copy self-contained prompt',
      cardAiRealBtn: 'Browser React kit (.md)',
      cardHtmlTitle: '2. Portable Web (HTML, Vue, Svelte)',
      cardHtmlDesc:
        'Extract mehan-portable-kit.zip into any framework-free or multi-framework web folder (HTML, Vue, Svelte, Astro, HTMX, Rails / Go) or run one npx command with zero git clone.',
      cardHtmlZipBtn: 'Download mehan-portable-kit.zip',
      cardHtmlNpxBtn: 'Copy npx command',
      cardHtmlW3cBtn: 'Figma W3C tokens',
      cardReactTitle: '3. React, Next.js & Vite',
      cardReactDesc:
        'Scaffold directly from the GitHub release tarball via npx with zero local clone, or paste the setup prompt into your AI coding IDE (Cursor, Claude Code, Antigravity, Windsurf, Codex).',
      cardReactAgentBtn: 'Copy AI IDE prompt',
      cardReactCmdBtn: 'Copy CLI commands',
    },
    components: {
      title: 'Interactive component & utility catalog',
      subtitle:
        'Every Meta Astryx core component and Mehan workspace addition in one place — complete with live interactive previews and copy-ready code.',
      searchPlaceholder:
        'Search components or utilities (Button, Selector, WorkspaceLayout, DataChart, ColorPicker)...',
    },
    ux: {
      title: 'Practical UX & interface writing guide',
      subtitle:
        'Interactive chapters keeping screens uncluttered, forms forgiving to fill out, and button or error copy clear to everyone.',
      doLabel: 'Mehan standard (do)',
      dontLabel: "Anti-pattern (don't)",
    },
    templates: {
      title: 'Workspace layouts, Theme Showcase & page templates',
      subtitle:
        'See how one flexible workspace frame adapts into 5 common app layouts, then test your active theme across a storefront, analytics dashboard, settings page, and 3D studio.',
      tabTopologies: 'Workspace Topologies (5-in-1)',
      tabShowcase: 'Theme Showcase (official)',
      tabDashboard: 'SaaS Analytics Dashboard',
      tabSettings: 'Governance & Settings',
      tabCanvas: '3D Product Studio',
    },
    maintain: {
      title: 'Save themes, safe updates & token export',
      subtitle:
        'Save your custom theme permanently to the repository, test new Meta Astryx releases safely, or export design tokens for Figma.',
    },
  },
} as const;

export type StudioCopy = (typeof STUDIO_COPY)[StudioLang];
