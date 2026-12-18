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
      ctaCopyAiKit: 'Unduh Kit AI & Web (.zip)',
      ctaExploreComponents: 'Jelajahi Komponen',
      installTitle: 'Mulai pakai dalam 30 detik di alur kerja mana pun',
      installSub:
        'Semua unduhan, prompt, dan perintah di bawah otomatis membawa tema yang sedang aktif di layar ini.',
      qsDoorsLabel: 'Pilih alur kerja mulai cepat',
      cssLabel: 'Mode CSS',
      cssPlain: 'CSS standar',
      cssTailwind: 'Tailwind v4',
      doorAiTitle: 'Chat AI Web',
      doorAiBadge: 'Tanpa Setup',
      doorAiWhen:
        'Bikin prototipe aplikasi instan di ChatGPT, Gemini, atau Claude Web tanpa install apa pun.',
      cardAiStep1: 'Unduh mehan-portable-kit.zip (otomatis membawa tema aktifmu).',
      cardAiStep2:
        'Lampirkan file ZIP langsung ke chat AI (jangan diekstrak), lalu klik Salin Prompt Chat AI dan tempel.',
      cardAiStep3:
        'Ganti [DESKRIPSI APLIKASI] di baris akhir dengan idemu — pratinjau hidup langsung tampil patuh Mehan.',
      cardAiZipBtn: '1. Unduh Paket (.zip)',
      cardAiPromptBtn: '2. Salin Prompt Chat AI',
      cardAiMoreLabel: 'Alternatif tanpa ZIP',
      cardAiOfflineBtn: 'Salin prompt mandiri (tanpa ZIP)',
      cardAiOfflineDesc:
        'Pengganti penuh Langkah 1 & 2 — cukup tempel 1 prompt ini saja lalu tulis idemu di baris akhir.',
      cardAiRealBtn: 'Salin kit React browser (tanpa ZIP)',
      cardAiRealDesc:
        'Pengganti penuh Langkah 1 & 2 khusus sandbox yang mengizinkan impor React & CDN eksternal.',
      manifestTitle: 'Isi paket mehan-portable-kit.zip',
      manifestPromptDesc:
        'Salinan cadangan prompt siap tempel untuk ChatGPT, Gemini, atau Claude.',
      manifestRefDesc:
        'Contoh aplikasi 1-file emas yang lolos 0 isu audit kepatuhan.',
      manifestCssDesc:
        'Token tema aktifmu beserta seluruh komponen semantik .mh-*.',
      manifestJsDesc:
        'Adegan kosong 2.5D, dialog, dropdown taktil & pemeriksa audit().',
      manifestRulesDesc:
        'Aturan kepatuhan otomatis jika folder dibuka di AI Coding IDE.',
      doorHtmlTitle: 'HTML & Web Non-React',
      doorHtmlBadge: 'Tanpa Bundler',
      doorHtmlWhen:
        'Pakai CSS & JS mandiri di HTML murni, Vue, Svelte, Astro, HTMX, Laravel, atau Go.',
      cardHtmlStep1:
        'Unduh & ekstrak ZIP ke folder proyekmu — atau jalankan 1 perintah npx tanpa git clone.',
      cardHtmlStep2:
        'Muat mehan-theme.css dan mehan-portable.min.js di halaman HTML atau templat framework-mu.',
      cardHtmlStep3:
        'Jalankan mehan doctor kapan saja untuk memastikan 0 kebocoran komponen & kontras AA aman.',
      cardHtmlZipBtn: 'Unduh Paket Web (.zip)',
      cardHtmlNpxBtn: 'Salin perintah npx',
      cardHtmlMoreLabel: 'Opsi tambahan web',
      cardHtmlDoctorBtn: 'Salin perintah audit (mehan doctor)',
      cardHtmlDoctorDesc:
        'Periksa kepatuhan UI, dropdown & kontras proyek web kapan saja.',
      cardHtmlW3cBtn: 'Unduh token Figma W3C (.json)',
      cardHtmlW3cDesc:
        'Impor token warna, tipografi & sudut tema aktif ke Figma Variables.',
      htmlCodeTitle: 'Terminal (HTML / Vue / Svelte / Astro / HTMX / Backend)',
      htmlCodeCommentInit:
        '# Pasang otomatis tanpa git clone (Windows, macOS, Linux):',
      htmlCodeCommentDoctor:
        '# Audit kepatuhan UI, UX & aksesibilitas kapan saja:',
      doorReactTitle: 'React, Next.js & AI IDE',
      doorReactBadge: 'React 19',
      doorReactWhen:
        'Bangun aplikasi produksi dengan komponen penuh lewat CLI atau Cursor / Claude Code / Antigravity.',
      cardReactStep1:
        'Pilih tumpukan CSS proyekmu (CSS standar atau Tailwind v4).',
      cardReactStep2:
        'Klik Salin Prompt AI IDE untuk pasang otomatis lewat agen coding — atau salin perintah CLI ke terminal.',
      cardReactStep3:
        'Bungkus akar aplikasi dengan <MehanProvider> dan verifikasi kepatuhan lewat mehan doctor.',
      cardReactAgentBtn: 'Salin Prompt AI IDE',
      cardReactCmdBtn: 'Salin Perintah CLI',
      reactCodeTitlePlain: 'Setup Tanpa Clone + src/mehan.css',
      reactCodeTitleTailwind: 'Setup Tanpa Clone + src/mehan.css (Tailwind v4)',
      clipboardFallbackZip:
        'Clipboard dibatasi di origin ini — buka dan salin PROMPT-CHAT-AI.md langsung dari dalam ZIP.',
      clipboardFallbackCode:
        'Clipboard dibatasi di origin ini — sorot lalu salin perintah langsung dari blok kode di bawah.',
      clipboardFallbackManual:
        'Clipboard dibatasi browser di origin ini — izinkan akses clipboard atau buka Studio melalui HTTPS.',
    },
    gallery: {
      bandLabel: 'Galeri contoh layar yang dibangun dengan Mehan',
      carouselLabel: 'Contoh layar',
      dockLabel: 'Kontrol contoh layar',
      pagerLabel: 'Pindah demo',
      collection: 'Koleksi',
      all: 'Semua',
      previous: 'Contoh sebelumnya',
      next: 'Contoh berikutnya',
      pause: 'Jeda galeri',
      play: 'Putar galeri',
      mood: 'Suasana',
      moodCustom: 'Kustom',
      downloadKit: 'Unduh kit',
      interactiveDemo: 'Demo interaktif',
      componentsUsed: 'Komponen yang dipakai',
      openSpecimen: 'Buka di katalog komponen',
      reset: 'Ulang demo',
      buildWithAi: 'Coba buat dengan AI',
      aiTitle: 'Bikin versimu di chat AI',
      aiStep1: 'Unduh kit, lalu lampirkan ZIP-nya ke chat AI.',
      aiStep2: 'Salin prompt — ide aplikasi ini sudah terisi.',
      aiArtNote:
        'Komponen, warna, dan tata letak berasal dari Mehan DS. Ilustrasi di contoh ini tidak termasuk dalam kit: pakai gambarmu sendiri atau minta AI menggambarnya.',
      copyPrompt: 'Salin prompt',
      promptCopied: 'Prompt tersalin',
      kitReadyToast: 'Kit diunduh — lanjut salin prompt di langkah 2, lalu tempel bersama ZIP di chat AI.',
      settings: 'Pengaturan gerak',
      speed: 'Kecepatan',
      speedSlow: 'Pelan',
      speedNormal: 'Sedang',
      speedFast: 'Cepat',
      hover: 'Saat kursor di atas kartu',
      hoverPause: 'Berhenti',
      hoverSlow: 'Melambat',
      hoverContinue: 'Tetap jalan',
      direction: 'Arah geser',
      directionLeft: 'Ke kiri',
      directionRight: 'Ke kanan',
      cardMotion: 'Animasi di dalam kartu',
      cardMotionHelp: 'Gerakan kecil di tiap contoh, seperti hujan atau lampu berayun.',
      reducedMotionNote: 'Perangkatmu meminta gerak dikurangi, jadi galeri mulai dalam keadaan berhenti.',
      resetSettings: 'Kembalikan bawaan',
      components: 'Komponen',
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
      ctaCopyAiKit: 'Download AI & Web Kit (.zip)',
      ctaExploreComponents: 'Explore Components',
      installTitle: 'Start in 30 seconds across any workflow',
      installSub:
        'Every download, prompt, and command below automatically embeds the theme currently active on your screen.',
      qsDoorsLabel: 'Choose quickstart workflow',
      cssLabel: 'CSS stack',
      cssPlain: 'Plain CSS',
      cssTailwind: 'Tailwind v4',
      doorAiTitle: 'Chat AI Web',
      doorAiBadge: 'No Setup',
      doorAiWhen:
        'Generate a live single-file app in ChatGPT, Gemini, or Claude Web with zero local install.',
      cardAiStep1: 'Download mehan-portable-kit.zip (pre-baked with your active theme).',
      cardAiStep2:
        'Attach the ZIP directly in Chat AI (no extraction), then click Copy Chat AI Prompt and paste.',
      cardAiStep3:
        'Replace [DESCRIBE YOUR APP HERE] at the bottom — live preview renders 100% Mehan-compliant.',
      cardAiZipBtn: '1. Download Kit (.zip)',
      cardAiPromptBtn: '2. Copy Chat AI Prompt',
      cardAiMoreLabel: 'No-ZIP alternatives',
      cardAiOfflineBtn: 'Copy self-contained prompt (no ZIP)',
      cardAiOfflineDesc:
        'Replaces Steps 1 & 2 — paste this single prompt alone and describe your app at the bottom.',
      cardAiRealBtn: 'Copy Browser React kit (no ZIP)',
      cardAiRealDesc:
        'Replaces Steps 1 & 2 for sandboxes that permit external React & CDN ESM imports.',
      manifestTitle: 'Inside mehan-portable-kit.zip',
      manifestPromptDesc:
        'Backup copy of the paste-ready prompt for ChatGPT, Gemini, or Claude.',
      manifestRefDesc:
        'Golden single-file HTML reference passing 0 compliance issues.',
      manifestCssDesc:
        'Your active theme tokens & all semantic .mh-* component styles.',
      manifestJsDesc:
        '2.5D empty scenes, dialogs, tactile dropdowns & live audit().',
      manifestRulesDesc:
        'Auto-loaded compliance rules when opened inside AI Coding IDEs.',
      doorHtmlTitle: 'HTML & Portable Web',
      doorHtmlBadge: 'No Bundler',
      doorHtmlWhen:
        'Drop standalone CSS & JS into plain HTML, Vue, Svelte, Astro, HTMX, Rails, or Go.',
      cardHtmlStep1:
        'Download & extract the ZIP into your project folder — or run 1 zero-clone npx command.',
      cardHtmlStep2:
        'Include mehan-theme.css and mehan-portable.min.js in your HTML or framework template.',
      cardHtmlStep3:
        'Run mehan doctor anytime to verify zero component leakage & WCAG AA contrast.',
      cardHtmlZipBtn: 'Download Web Kit (.zip)',
      cardHtmlNpxBtn: 'Copy npx command',
      cardHtmlMoreLabel: 'More web options',
      cardHtmlDoctorBtn: 'Copy audit command (mehan doctor)',
      cardHtmlDoctorDesc:
        'Audit UI controls, contrast & accessibility across any web folder.',
      cardHtmlW3cBtn: 'Download Figma W3C tokens (.json)',
      cardHtmlW3cDesc:
        'Import active color, type & radius tokens into Figma Variables.',
      htmlCodeTitle: 'Terminal (HTML / Vue / Svelte / Astro / HTMX / Backend)',
      htmlCodeCommentInit:
        '# Zero-clone setup in any folder (Windows, macOS, Linux):',
      htmlCodeCommentDoctor:
        '# Verify 100% Mehan UI/UX & accessibility compliance anytime:',
      doorReactTitle: 'React, Next.js & AI IDE',
      doorReactBadge: 'React 19',
      doorReactWhen:
        'Build production React apps via CLI or Cursor, Claude Code, Antigravity, Windsurf, or Codex.',
      cardReactStep1: 'Choose your CSS stack (Plain CSS or Tailwind v4).',
      cardReactStep2:
        'Click Copy AI IDE Prompt for automated coding-agent setup — or copy the CLI commands.',
      cardReactStep3:
        'Wrap your root app in <MehanProvider> and verify compliance anytime via mehan doctor.',
      cardReactAgentBtn: 'Copy AI IDE Prompt',
      cardReactCmdBtn: 'Copy CLI Commands',
      reactCodeTitlePlain: 'Zero-Clone Setup + src/mehan.css',
      reactCodeTitleTailwind: 'Zero-Clone Setup + src/mehan.css (Tailwind v4)',
      clipboardFallbackZip:
        'Clipboard access is restricted on this origin — open and copy PROMPT-CHAT-AI.md from inside the ZIP.',
      clipboardFallbackCode:
        'Clipboard access is restricted on this origin — select and copy the command from the code block below.',
      clipboardFallbackManual:
        'Clipboard access is restricted by the browser on this origin — allow clipboard permission or open Studio over HTTPS.',
    },
    gallery: {
      bandLabel: 'Gallery of example screens built with Mehan',
      carouselLabel: 'Example screens',
      dockLabel: 'Example screen controls',
      pagerLabel: 'Move between demos',
      collection: 'Collection',
      all: 'All',
      previous: 'Previous example',
      next: 'Next example',
      pause: 'Pause gallery',
      play: 'Play gallery',
      mood: 'Mood',
      moodCustom: 'Custom',
      downloadKit: 'Download kit',
      interactiveDemo: 'Interactive demo',
      componentsUsed: 'Components used',
      openSpecimen: 'Open in the component catalog',
      reset: 'Reset demo',
      buildWithAi: 'Build it with AI',
      aiTitle: 'Make your own in an AI chat',
      aiStep1: 'Download the kit and attach the ZIP to your AI chat.',
      aiStep2: 'Copy the prompt — this app idea is already filled in.',
      aiArtNote:
        'Components, colors and layout come from Mehan DS. The illustrations in this example are not part of the kit: use your own pictures or ask the AI to draw them.',
      copyPrompt: 'Copy prompt',
      promptCopied: 'Prompt copied',
      kitReadyToast: 'Kit downloaded — next copy the prompt in step 2 and paste it with the ZIP into your AI chat.',
      settings: 'Motion settings',
      speed: 'Speed',
      speedSlow: 'Slow',
      speedNormal: 'Medium',
      speedFast: 'Fast',
      hover: 'When the pointer is on a card',
      hoverPause: 'Stop',
      hoverSlow: 'Slow down',
      hoverContinue: 'Keep going',
      direction: 'Direction',
      directionLeft: 'Leftward',
      directionRight: 'Rightward',
      cardMotion: 'Motion inside cards',
      cardMotionHelp: 'Small movements in each example, such as rain or a swaying lamp.',
      reducedMotionNote: 'Your device asks for reduced motion, so the gallery starts paused.',
      resetSettings: 'Restore defaults',
      components: 'Components',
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
