#!/usr/bin/env node
/**
 * Dynamic 1200x630 Porcelain SaaS 2.5D Open Graph Cover Generator (`apps/studio/public/og-cover.png`).
 * Engineered for instant WhatsApp mobile thumbnail legibility (~300x157 px) paired with a
 * SceneForge-style 2.5D orbital constellation of 8 vibrant OKLCH mood & tactile-component keycaps
 * orbiting the centerpiece 3D Mehan Royal-Blueberry Hardware Keycap.
 */
import fs from 'node:fs';
import path from 'node:path';
import {launchChromium} from './showcase/browser.mjs';

const rootDir = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(rootDir, 'apps', 'studio', 'public');
const fontsDir = path.join(rootDir, 'packages', 'astryx', 'fonts');
fs.mkdirSync(publicDir, {recursive: true});

function readFontDataUri(filename) {
  const full = path.join(fontsDir, filename);
  return `data:font/woff2;base64,${fs.readFileSync(full).toString('base64')}`;
}

const bricolageUri = readFontDataUri('bricolage-grotesque-latin-opsz-normal.woff2');
const figtreeUri = readFontDataUri('figtree-latin-wght-normal.woff2');
const geistMonoUri = readFontDataUri('geist-mono-latin-600-normal.woff2');

function sparkle4(cx, cy, r, fill, opacity = 1) {
  const inner = (r * 0.28).toFixed(2);
  const outer = r.toFixed(2);
  return `<g transform="translate(${cx.toFixed(1)}, ${cy.toFixed(1)})" opacity="${opacity}">
    <path d="M0 -${outer} L${inner} -${inner} L${outer} 0 L${inner} ${inner} L0 ${outer} L-${inner} ${inner} L-${outer} 0 L-${inner} -${inner} Z" fill="${fill}"/>
  </g>`;
}

/**
 * Renders an 80x80 glossy 2.5D hardware keycap tile centered at (0,0) with lip,
 * recessed glass well, top specular edge, and bespoke tactile artwork inside.
 */
function buildOrbitKeycap({id, topColor, midColor, botColor, lipColor, strokeColor, artwork}) {
  return `
  <g>
    <defs>
      <linearGradient id="kc-${id}-face" x1="-38" y1="-40" x2="38" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${topColor}"/>
        <stop offset="0.52" stop-color="${midColor}"/>
        <stop offset="1" stop-color="${botColor}"/>
      </linearGradient>
    </defs>
    <!-- 3D Hardware Lip -->
    <rect x="-39" y="-34" width="78" height="77" rx="20" fill="${lipColor}"/>
    <!-- Glossy Keycap Body -->
    <rect x="-39" y="-39" width="78" height="76" rx="20" fill="url(#kc-${id}-face)" stroke="${strokeColor}" stroke-width="1.4"/>
    <!-- Inner Recessed Well -->
    <rect x="-33" y="-33" width="66" height="64" rx="15" fill="#090d16" fill-opacity="0.14"/>
    <!-- Top Specular Rim -->
    <path d="M-23 -37.2H23" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
    ${artwork}
  </g>`;
}

const ORBIT_KEYCAPS = [
  {
    // 12:00 — Tactile Emerald Toggle Switch
    id: 'switch',
    topColor: '#34d399',
    midColor: '#10b981',
    botColor: '#047857',
    lipColor: '#065f46',
    strokeColor: '#6ee7b7',
    artwork: `
      <rect x="-25" y="-11" width="50" height="24" rx="12" fill="#064e3b" opacity="0.52"/>
      <rect x="-25" y="-13" width="50" height="24" rx="12" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.2"/>
      <rect x="-21" y="-9" width="42" height="16" rx="8" fill="#10b981" opacity="0.34"/>
      <circle cx="11" cy="0.5" r="9.8" fill="#065f46" opacity="0.34"/>
      <circle cx="11" cy="-1" r="9.8" fill="#ffffff"/>
      <circle cx="8.5" cy="-3.5" r="2.8" fill="#d1fae5" opacity="0.85"/>
      <circle cx="-11" cy="-1" r="3.4" fill="#059669"/>`,
  },
  {
    // 1:30 — Warm Amber Dieng Sunrise Showcase Scene
    id: 'showcase',
    topColor: '#fbbf24',
    midColor: '#f59e0b',
    botColor: '#c2410c',
    lipColor: '#9a3412',
    strokeColor: '#fde68a',
    artwork: `
      <rect x="-26" y="-21" width="52" height="44" rx="11" fill="#7c2d12" opacity="0.35"/>
      <rect x="-26" y="-23" width="52" height="44" rx="11" fill="#fffbeb" stroke="#fde68a" stroke-width="1.2"/>
      <clipPath id="kc-sc-clip"><rect x="-22" y="-19" width="44" height="36" rx="7.5"/></clipPath>
      <g clip-path="url(#kc-sc-clip)">
        <rect x="-22" y="-19" width="44" height="36" fill="#fef3c7"/>
        <circle cx="11" cy="-8" r="6.8" fill="#f59e0b"/>
        <path d="M-24 11 Q -4 1 12 8 T 26 5 L 26 20 L -24 20 Z" fill="#60a5fa"/>
        <path d="M-24 15 Q 2 7 26 13 L 26 20 L -24 20 Z" fill="#2563eb"/>
        <ellipse cx="-9" cy="-8.5" rx="5.4" ry="6.8" fill="#ea580c"/>
        <path d="M-9 -15.3 Q-6.5 -8.5 -9 -1.7 Q-11.5 -8.5 -9 -15.3 Z" fill="#fb923c"/>
        <rect x="-11" y="0.5" width="4" height="3" rx="1" fill="#7c2d12"/>
      </g>`,
  },
  {
    // 3:00 — Sakura Rose OKLCH Swatch Fan
    id: 'moods',
    topColor: '#f472b6',
    midColor: '#ec4899',
    botColor: '#be185d',
    lipColor: '#831843',
    strokeColor: '#fbcfe8',
    artwork: `
      <g transform="rotate(-18 0 14)">
        <rect x="-10" y="-23" width="20" height="42" rx="6" fill="#fde047" stroke="#ffffff" stroke-width="1.5"/>
      </g>
      <g transform="rotate(18 0 14)">
        <rect x="-10" y="-23" width="20" height="42" rx="6" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
      </g>
      <rect x="-10" y="-25" width="20" height="44" rx="6.5" fill="#ffffff"/>
      <rect x="-7" y="-22" width="14" height="16" rx="4" fill="#ec4899"/>
      <rect x="-7" y="-3" width="14" height="9" rx="3" fill="#fbcfe8"/>
      <circle cx="0" cy="12" r="3" fill="#9d174d"/>`,
  },
  {
    // 4:30 — Violet AI Kit Spark & Code
    id: 'aikit',
    topColor: '#a78bfa',
    midColor: '#7c3aed',
    botColor: '#5b21b6',
    lipColor: '#3b0764',
    strokeColor: '#ddd6fe',
    artwork: `
      <path d="M-21 -1 L-12 -10 L-12 -4.5 L-16.5 -1 L-12 2.5 L-12 8 Z" fill="#ffffff" opacity="0.92"/>
      <path d="M21 -1 L12 -10 L12 -4.5 L16.5 -1 L12 2.5 L12 8 Z" fill="#ffffff" opacity="0.92"/>
      <path d="M0 -18 L4 -5.5 L16.5 -1.5 L4 2.5 L0 15 L-4 2.5 L-16.5 -1.5 L-4 -5.5 Z" fill="#fde047"/>
      <circle cx="0" cy="-1.5" r="3.2" fill="#ffffff"/>
      <circle cx="15" cy="-16" r="2.8" fill="#ede9fe"/>`,
  },
  {
    // 6:00 — Obsidian Dark Mode & AA Contrast
    id: 'darkmode',
    topColor: '#334155',
    midColor: '#1e293b',
    botColor: '#090d16',
    lipColor: '#020617',
    strokeColor: '#64748b',
    artwork: `
      <circle cx="-6" cy="-5" r="17" fill="#3b82f6" opacity="0.24"/>
      <path d="M2 -20 A14.5 14.5 0 1 0 13 0 A11.5 11.5 0 1 1 2 -20 Z" fill="#f8fafc"/>
      <rect x="-1" y="7" width="26" height="16" rx="8" fill="#10b981"/>
      <text x="12" y="19" text-anchor="middle" fill="#ffffff" font-family="'MehanMono', monospace" font-size="10.5" font-weight="700">AA</text>
      <circle cx="14" cy="-15" r="2.4" fill="#60a5fa"/>`,
  },
  {
    // 7:30 — Teal Tactile Slider Control
    id: 'slider',
    topColor: '#2dd4bf',
    midColor: '#0d9488',
    botColor: '#115e59',
    lipColor: '#134e4a',
    strokeColor: '#99f6e4',
    artwork: `
      <rect x="-25" y="-13" width="50" height="8" rx="4" fill="#042f2e" opacity="0.35"/>
      <rect x="-25" y="-13" width="32" height="8" rx="4" fill="#ffffff"/>
      <circle cx="7" cy="-9" r="7.5" fill="#134e4a" opacity="0.35"/>
      <circle cx="7" cy="-9" r="6.8" fill="#ffffff" stroke="#0d9488" stroke-width="2.2"/>
      <rect x="-25" y="7" width="50" height="8" rx="4" fill="#042f2e" opacity="0.35"/>
      <rect x="-25" y="7" width="18" height="8" rx="4" fill="#ccfbf1"/>
      <circle cx="-7" cy="11" r="6.8" fill="#ffffff" stroke="#0d9488" stroke-width="2.2"/>`,
  },
  {
    // 9:00 — Coral 2.5D Surface Elevation Stack
    id: 'layers',
    topColor: '#fb923c',
    midColor: '#ea580c',
    botColor: '#c2410c',
    lipColor: '#7c2d12',
    strokeColor: '#fed7aa',
    artwork: `
      <path d="M0 2 L24 12 L0 22 L-24 12 Z" fill="#7c2d12" opacity="0.45"/>
      <path d="M0 -4 L24 6 L0 16 L-24 6 Z" fill="#fed7aa"/>
      <path d="M0 -13 L24 -3 L0 7 L-24 -3 Z" fill="#ffedd5"/>
      <path d="M0 -22 L24 -12 L0 -2 L-24 -12 Z" fill="#ffffff"/>
      <circle cx="0" cy="-12" r="3.5" fill="#ea580c"/>`,
  },
  {
    // 10:30 — Cobalt Designer Typography Specimen
    id: 'type',
    topColor: '#60a5fa',
    midColor: '#2563eb',
    botColor: '#1e40af',
    lipColor: '#1e3a8a',
    strokeColor: '#bfdbfe',
    artwork: `
      <text x="0" y="13" text-anchor="middle" fill="#1e3a8a" opacity="0.45" font-family="'MehanDisplay', sans-serif" font-size="38" font-weight="800" letter-spacing="-0.03em">Aa</text>
      <text x="0" y="10" text-anchor="middle" fill="#ffffff" font-family="'MehanDisplay', sans-serif" font-size="38" font-weight="800" letter-spacing="-0.03em">Aa</text>
      <rect x="-18" y="18" width="36" height="4.5" rx="2.25" fill="#93c5fd"/>`,
  },
];

// Orbit geometry on the right stage (center 916, 315) for balanced 1200x630 visual weight
const stageCx = 916;
const stageCy = 315;
const orbitRx = 194;
const orbitRy = 186;
const backingR = 45;

const spokesMarkup = [];
const orbitNodesMarkup = [];

ORBIT_KEYCAPS.forEach((item, idx) => {
  const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / ORBIT_KEYCAPS.length;
  const nx = stageCx + Math.cos(angle) * orbitRx;
  const ny = stageCy + Math.sin(angle) * orbitRy;
  const ix = stageCx + Math.cos(angle) * (orbitRx * 0.44);
  const iy = stageCy + Math.sin(angle) * (orbitRy * 0.44);
  const tilt = idx % 2 === 0 ? -3.5 : 3.5;

  spokesMarkup.push(
    `<line x1="${ix.toFixed(1)}" y1="${iy.toFixed(1)}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="url(#og-spoke-grad)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" opacity="0.72"/>`,
  );

  orbitNodesMarkup.push(`
    <g transform="translate(${nx.toFixed(1)}, ${ny.toFixed(1)})">
      <ellipse cx="0" cy="${backingR + 6}" rx="34" ry="8.5" fill="#1e3a8a" opacity="0.15"/>
      <g transform="rotate(${tilt})">
        <rect x="${-backingR}" y="${-backingR + 3}" width="${backingR * 2}" height="${backingR * 2}" rx="25" fill="#cbd5e1" opacity="0.9"/>
        <rect x="${-backingR}" y="${-backingR}" width="${backingR * 2}" height="${backingR * 2}" rx="25" fill="#ffffff" stroke="#dbeafe" stroke-width="1.5"/>
        ${buildOrbitKeycap(item)}
      </g>
    </g>`);
});

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" fill="none" role="img" aria-label="Mehan Design System (@alamehan) — Tactile UI &amp; UX System · 12 Live Moods">
  <defs>
    <style>
      @font-face { font-family: 'MehanDisplay'; src: url('${bricolageUri}') format('woff2'); font-weight: 200 800; font-style: normal; }
      @font-face { font-family: 'MehanBody'; src: url('${figtreeUri}') format('woff2'); font-weight: 300 900; font-style: normal; }
      @font-face { font-family: 'MehanMono'; src: url('${geistMonoUri}') format('woff2'); font-weight: 600; font-style: normal; }
      .og-display { font-family: 'MehanDisplay', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      .og-body { font-family: 'MehanBody', -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      .og-mono { font-family: 'MehanMono', ui-monospace, SFMono-Regular, Consolas, monospace; }
    </style>
    <linearGradient id="og-stage-bg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#eef5ff"/>
      <stop offset="0.52" stop-color="#e4eefc"/>
      <stop offset="1" stop-color="#d8e6fa"/>
    </linearGradient>
    <linearGradient id="og-card-face" x1="24" y1="20" x2="1176" y2="606" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.62" stop-color="#f9fbff"/>
      <stop offset="1" stop-color="#eff5fe"/>
    </linearGradient>
    <radialGradient id="og-left-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(240 220) scale(390 290)">
      <stop offset="0" stop-color="#dbeafe" stop-opacity="0.68"/>
      <stop offset="1" stop-color="#dbeafe" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="og-orbit-aura" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${stageCx} ${stageCy}) scale(275 260)">
      <stop offset="0" stop-color="#60a5fa" stop-opacity="0.34"/>
      <stop offset="0.55" stop-color="#93c5fd" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#bfdbfe" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="og-ring-grad" x1="${stageCx - orbitRx}" y1="${stageCy - orbitRy}" x2="${stageCx + orbitRx}" y2="${stageCy + orbitRy}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#3b82f6"/>
      <stop offset="0.5" stop-color="#93c5fd"/>
      <stop offset="1" stop-color="#2563eb"/>
    </linearGradient>
    <linearGradient id="og-spoke-grad" x1="${stageCx - 160}" y1="${stageCy - 160}" x2="${stageCx + 160}" y2="${stageCy + 160}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#60a5fa"/>
      <stop offset="1" stop-color="#93c5fd"/>
    </linearGradient>
    <linearGradient id="og-plinth-face" x1="-80" y1="-80" x2="80" y2="80" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#e8f1fd"/>
    </linearGradient>
    <linearGradient id="og-cmd-face" x1="0" y1="0" x2="508" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#1e293b"/>
      <stop offset="0.55" stop-color="#0f172a"/>
      <stop offset="1" stop-color="#090f1d"/>
    </linearGradient>
    <pattern id="og-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#cbd5e1" stroke-width="0.75" stroke-opacity="0.38"/>
    </pattern>

    <!-- Centerpiece Mehan 2.5D Royal-Blueberry Hardware Keycap Gradients -->
    <linearGradient id="mh-og-face" x1="8" y1="4" x2="88" y2="88" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#60a5fa"/>
      <stop offset="0.45" stop-color="#2563eb"/>
      <stop offset="1" stop-color="#1d4ed8"/>
    </linearGradient>
    <linearGradient id="mh-og-well" x1="12" y1="12" x2="84" y2="84" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#1e3a8a" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#090d16" stop-opacity="0.32"/>
    </linearGradient>
    <radialGradient id="mh-og-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(48 44) scale(36)">
      <stop offset="0" stop-color="#93c5fd" stop-opacity="0.48"/>
      <stop offset="1" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mh-og-mtop" x1="20" y1="22" x2="76" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#e0f2fe"/>
    </linearGradient>
    <linearGradient id="mh-og-gold" x1="62" y1="62" x2="76" y2="76" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fef08a"/>
      <stop offset="0.48" stop-color="#fbbf24"/>
      <stop offset="1" stop-color="#d97706"/>
    </linearGradient>
  </defs>

  <!-- Outer Porcelain Backdrop -->
  <rect width="1200" height="630" fill="url(#og-stage-bg)"/>

  <!-- 2.5D Main Porcelain Studio Slab -->
  <rect x="24" y="28" width="1152" height="582" rx="32" fill="#bdcfe6"/>
  <rect x="24" y="20" width="1152" height="582" rx="32" fill="url(#og-card-face)" stroke="#d3e0f0" stroke-width="1.5"/>
  <rect x="26" y="22" width="1148" height="578" rx="30" fill="url(#og-grid)" opacity="0.52"/>
  <rect x="24" y="20" width="1152" height="582" rx="32" fill="url(#og-left-glow)"/>
  <path d="M64 21.5H1136" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>

  <!-- ================= LEFT HIGH-CONTRAST IDENTITY STAGE ================= -->
  <!-- Tactile Sapphire Eyebrow Badge -->
  <g transform="translate(80, 126)">
    <rect x="0" y="3" width="298" height="40" rx="20" fill="#bfdbfe"/>
    <rect x="0" y="0" width="298" height="40" rx="20" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.4"/>
    <circle cx="22" cy="20" r="5.5" fill="#2563eb"/>
    <circle cx="22" cy="20" r="9.5" stroke="#60a5fa" stroke-width="1.4" opacity="0.45"/>
    <text x="41" y="25.5" class="og-mono" font-size="15" font-weight="700" letter-spacing="0.04em" fill="#1d4ed8">@alamehan · DESIGN SYSTEM</text>
  </g>

  <!-- Oversized Two-Tone Display Brand (Crisp at 300x157 WhatsApp Mobile Preview) -->
  <text x="78" y="248" class="og-display" font-size="72" font-weight="800" letter-spacing="-0.038em" fill="#0f172a">Mehan</text>
  <text x="78" y="314" class="og-display" font-size="56" font-weight="800" letter-spacing="-0.032em" fill="#2563eb">Design System</text>

  <!-- Bold Concise Value Hook -->
  <text x="80" y="364" class="og-body" font-size="26" font-weight="700" letter-spacing="-0.012em" fill="#334155">Tactile UI · 12 Moods · React, AI &amp; Figma</text>

  <!-- Sculpted 2.5D Sapphire Kinetic Accent Bar -->
  <rect x="80" y="396" width="96" height="6" rx="3" fill="#2563eb"/>
  <rect x="186" y="396" width="28" height="6" rx="3" fill="#60a5fa"/>
  <rect x="224" y="396" width="12" height="6" rx="3" fill="#bfdbfe"/>

  <!-- High-Contrast 2.5D Obsidian Domain Keycap Pill -->
  <g transform="translate(80, 436)">
    <rect x="0" y="5" width="512" height="60" rx="18" fill="#050811" opacity="0.92"/>
    <rect x="0" y="0" width="512" height="60" rx="18" fill="url(#og-cmd-face)" stroke="#334155" stroke-width="1.5"/>
    <path d="M22 2H490" stroke="#94a3b8" stroke-width="1.3" stroke-linecap="round" opacity="0.42"/>
    <rect x="16" y="13" width="42" height="34" rx="10" fill="#172554" stroke="#2563eb" stroke-width="1.2"/>
    <text x="37" y="36" text-anchor="middle" class="og-mono" font-size="18" font-weight="700" fill="#60a5fa">&gt;_</text>
    <text x="72" y="37.5" class="og-mono" font-size="18.2" font-weight="700" letter-spacing="-0.015em" fill="#f8fafc">alamehan.github.io/mehan-design-system</text>
  </g>

  <!-- ================= RIGHT SCENEFORGE 2.5D ORBITAL CONSTELLATION ================= -->
  <circle cx="${stageCx}" cy="${stageCy}" r="268" fill="url(#og-orbit-aura)"/>

  <!-- Outer & Inner Kinetic Orbital Tracks -->
  <ellipse cx="${stageCx}" cy="${stageCy}" rx="${orbitRx + 28}" ry="${orbitRy + 28}" stroke="#dbeafe" stroke-width="1.4"/>
  <ellipse cx="${stageCx}" cy="${stageCy}" rx="${orbitRx}" ry="${orbitRy}" stroke="url(#og-ring-grad)" stroke-width="2.4" stroke-dasharray="10 8" opacity="0.82"/>
  <ellipse cx="${stageCx}" cy="${stageCy}" rx="116" ry="110" fill="#eff6ff" fill-opacity="0.65" stroke="#93c5fd" stroke-width="1.8"/>

  <!-- Directional Kinetic Orbit Sweep Arcs -->
  <path d="M ${stageCx - 146} ${stageCy - 142} A 206 196 0 0 1 ${stageCx + 148} ${stageCy - 140}" stroke="#3b82f6" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
  <path d="M ${stageCx + 146} ${stageCy + 142} A 206 196 0 0 1 ${stageCx - 148} ${stageCy + 140}" stroke="#60a5fa" stroke-width="3" stroke-linecap="round" opacity="0.32"/>

  <!-- Radial Converging Spokes -->
  ${spokesMarkup.join('\n  ')}

  <!-- Ambient 4-Point SceneForge Sparkles -->
  ${sparkle4(662, 106, 11, '#3b82f6', 0.85)}
  ${sparkle4(1144, 116, 9.5, '#60a5fa', 0.8)}
  ${sparkle4(658, 514, 9, '#60a5fa', 0.75)}
  ${sparkle4(1142, 508, 11.5, '#2563eb', 0.85)}
  <circle cx="834" cy="96" r="4" fill="#3b82f6" opacity="0.55"/>
  <circle cx="1002" cy="534" r="4.5" fill="#3b82f6" opacity="0.5"/>

  <!-- Centerpiece 2.5D Porcelain Pedestal & Mehan Royal-Blueberry Hardware Keycap -->
  <g transform="translate(${stageCx}, ${stageCy})">
    <ellipse cx="0" cy="84" rx="74" ry="14" fill="#1e3a8a" opacity="0.2"/>
    <rect x="-82" y="-76" width="164" height="164" rx="40" fill="#93c5fd" opacity="0.68"/>
    <rect x="-82" y="-82" width="164" height="164" rx="40" fill="url(#og-plinth-face)" stroke="#93c5fd" stroke-width="2"/>
    <g transform="translate(-69, -69) scale(1.44)">
      <rect x="4" y="9" width="88" height="84" rx="22" fill="#1e3a8a"/>
      <rect x="4" y="4" width="88" height="83" rx="22" fill="url(#mh-og-face)" stroke="#93c5fd" stroke-width="1.3"/>
      <rect x="10" y="10" width="76" height="71" rx="16.5" fill="url(#mh-og-well)"/>
      <path d="M20 5.5H76" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.68"/>
      <circle cx="48" cy="46" r="34" fill="url(#mh-og-glow)"/>
      <!-- Extruded 3D M Shadow Wall -->
      <rect x="21.5" y="27.5" width="11.2" height="44.5" rx="5.6" fill="#1e3a8a" opacity="0.52"/>
      <rect x="63.3" y="27.5" width="11.2" height="31.5" rx="5.6" fill="#1e3a8a" opacity="0.52"/>
      <path d="M27.1 30.5L48 53.3L68.9 30.5" fill="none" stroke="#1e3a8a" stroke-opacity="0.52" stroke-width="10.8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Sculpted White Porcelain M Face -->
      <rect x="21.5" y="24.5" width="11.2" height="44.5" rx="5.6" fill="url(#mh-og-mtop)"/>
      <rect x="63.3" y="24.5" width="11.2" height="31.5" rx="5.6" fill="url(#mh-og-mtop)"/>
      <path d="M27.1 27.5L48 50.3L68.9 27.5" fill="none" stroke="url(#mh-og-mtop)" stroke-width="10.8" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Gold Tactile Jewel Orb -->
      <circle cx="68.9" cy="68.8" r="9.4" stroke="#fde047" stroke-width="1.6" opacity="0.52"/>
      <circle cx="68.9" cy="70.8" r="5.8" fill="#92400e" opacity="0.6"/>
      <circle cx="68.9" cy="68.5" r="5.8" fill="url(#mh-og-gold)"/>
      <circle cx="67.1" cy="66.7" r="1.8" fill="#ffffff" opacity="0.92"/>
    </g>
  </g>

  <!-- Orbiting 2.5D Tactile Mood & Component Keycaps -->
  ${orbitNodesMarkup.join('\n  ')}
</svg>
`;

const pngPath = path.join(publicDir, 'og-cover.png');
const browser = await launchChromium();
try {
  const context = await browser.newContext({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1});
  const page = await context.newPage();
  await page.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;width:1200px;height:630px;overflow:hidden;background:#eef5ff}svg{display:block;width:1200px;height:630px}</style></head><body>${ogSvg}</body></html>`,
    {waitUntil: 'load'},
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: pngPath, type: 'png', clip: {x: 0, y: 0, width: 1200, height: 630}});
} finally {
  await browser.close();
}

const kb = (fs.statSync(pngPath).size / 1024).toFixed(1);
console.log(`Built apps/studio/public/og-cover.png (${kb} KB).`);
