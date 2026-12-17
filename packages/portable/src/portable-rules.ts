export const SELECT_CHEVRON_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export const CORE_PORTABLE_RULES = `
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
:root{scrollbar-color:var(--mh-line-strong) transparent}
*{scrollbar-width:thin}
:root[data-density="compact"]{--mh-ctrl-sm:28px;--mh-ctrl-md:32px;--mh-ctrl-lg:40px}
:root[data-density="comfortable"]{--mh-ctrl-sm:38px;--mh-ctrl-md:42px;--mh-ctrl-lg:50px}
:root[data-motion="calm"]{--mh-ease:cubic-bezier(0.22,1,0.36,1)}
:root[data-lip="subtle"]{--mh-lip-pad:2px}
:root[data-lip="flat"]{--mh-lip-pad:0px}
:root[data-well="bordered"]{--mh-shadow-well:inset 0 0 0 1px var(--mh-line-strong);--mh-shadow-tray:inset 0 0 0 1px var(--mh-line)}
html,body{margin:0;min-height:100%;background:var(--mh-paper);color:var(--mh-ink);font:400 var(--mh-font-base,14px)/1.5 var(--mh-font-body,"Figtree"),ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4,p{margin:0}
p,li,dd,figcaption{text-wrap:pretty}
button,input,select,textarea{font:inherit;color:inherit}
button>svg,a>svg{flex-shrink:0}
.mh-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.mh-display,.mh-h1,.mh-h2,.mh-h3{font-family:var(--mh-font-display,"Bricolage Grotesque"),var(--mh-font-body,"Figtree"),ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.025em;text-wrap:balance}
.mh-display{font-size:clamp(28px,4vw,42px);line-height:1.12;font-weight:700;letter-spacing:-0.03em}
.mh-h1{font-size:26px;line-height:1.22;font-weight:700}
.mh-h2{font-size:19px;line-height:1.26;font-weight:600}
.mh-h3{font-size:15px;line-height:1.34;font-weight:600}
.mh-muted{color:var(--mh-ink-3);font-size:13px}
.mh-mono{font-family:var(--mh-font-mono,"Geist Mono"),ui-monospace,"SFMono-Regular",Menlo,monospace;font-variant-numeric:tabular-nums;font-size:12px}
.mh-code{font:500 0.88em/1.25 var(--mh-font-mono,"Geist Mono"),monospace;padding:1px 5px;border-radius:5px;background:var(--mh-well);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink)}
.mh-blockquote{margin:0;padding:12px 14px 12px 16px;border-left:3.5px solid var(--mh-accent);border-radius:4px var(--mh-r-md) var(--mh-r-md) 4px;background:var(--mh-tray);color:var(--mh-ink)}
details.mh-disclosure{border-radius:var(--mh-r-md);border:0;background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);padding:10px 14px}
details.mh-disclosure>summary{cursor:pointer;font-family:var(--mh-font-display,"Bricolage Grotesque"),sans-serif;font-weight:600;list-style:none}
details.mh-disclosure>summary::-webkit-details-marker{display:none}
.mh-kbd{display:inline-flex;align-items:center;padding:3px 7px;border-radius:6px;background:var(--mh-raised-grad);box-shadow:var(--mh-shadow-raised);border:0;font:600 11px/1 var(--mh-font-mono,"Geist Mono"),monospace;color:var(--mh-ink-2)}

/* Layout & Zero-Outer-Scroll Studio Shell */
.mh-app-frame{min-height:100dvh;display:flex;flex-direction:column}
.mh-container{max-width:1160px;width:100%;margin:0 auto;padding:24px}
.mh-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:8px 20px;background:var(--mh-surface);box-shadow:0 1px 0 var(--mh-card-hairline);position:sticky;top:0;z-index:20}
.mh-shell{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:236px minmax(0,1fr)}
.mh-sidebar{background:var(--mh-tray);box-shadow:inset -1px 0 0 var(--mh-card-hairline);padding:14px;display:flex;flex-direction:column;gap:4px;min-height:0;overflow-y:auto}
.mh-main{padding:24px;min-width:0;min-height:0}
.mh-studio-shell{height:100dvh;display:flex;flex-direction:column;width:100%;min-width:0;background:var(--mh-paper);overflow:hidden}
.mh-studio-topbar{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;max-height:52px;padding:6px 14px;background:var(--mh-surface);box-shadow:0 1px 0 var(--mh-card-hairline);z-index:20}
.mh-studio-body{flex:1 1 auto;min-height:0;min-width:0;display:flex;align-items:stretch}
.mh-studio-rail{flex:none;width:272px;min-height:0;display:flex;flex-direction:column;background:var(--mh-tray);box-shadow:inset -1px 0 0 var(--mh-card-hairline)}
.mh-studio-rail.is-end{width:308px;box-shadow:inset 1px 0 0 var(--mh-card-hairline)}
.mh-studio-rail[hidden]{display:none!important}
.mh-studio-stage{flex:1 1 auto;min-width:0;min-height:0;padding:18px;box-sizing:border-box;overflow:auto;background:var(--mh-paper)}
.mh-studio-stage[data-stage-padding="flush"],.mh-studio-stage:has(>.mh-canvas-stage:only-child){padding:0}
.mh-studio-statusbar{flex:none;min-height:30px;padding:4px 14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 10px;font-size:12px;color:var(--mh-ink-2);background:var(--mh-tray);box-shadow:inset 0 1px 0 var(--mh-card-hairline)}
.mh-scroll-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;border-radius:0}
.mh-panel-toggle{width:var(--mh-ctrl-sm,32px);height:var(--mh-ctrl-sm,32px);padding:0;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink-2);display:inline-grid;place-items:center;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}
.mh-panel-toggle:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}
.mh-stack{display:flex;flex-direction:column;gap:14px}
.mh-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.mh-between{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;min-width:0}
.mh-row>*,.mh-between>*{min-width:0;max-width:100%}
.mh-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.mh-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.mh-grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.mh-divider{height:1px;background:var(--mh-line);border:0;margin:8px 0}

/* 7-Role Tactile Surfaces (Borderless Tone Steps + Feathered Elevation) */
.mh-card{min-width:0;max-width:100%;background:var(--mh-surface);border:0;border-radius:var(--mh-r-lg);box-shadow:var(--mh-shadow-card);padding:18px}
.mh-card .mh-card,.mh-tray{background:var(--mh-tray);border:0;border-radius:var(--mh-r-md);padding:12px;box-shadow:var(--mh-shadow-tray)}
.mh-well{background:var(--mh-well);border:0;box-shadow:var(--mh-shadow-well);border-radius:var(--mh-r-md);padding:12px}
.mh-swatch-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:6px 6px 8px}

/* Silky-Smooth Tactile Push Buttons */
.mh-btn{height:var(--mh-ctrl-md,36px);max-width:100%;min-width:0;padding:0 15px;border:0;border-radius:var(--mh-r-md);display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:var(--mh-ctrl-font-md,14px);line-height:1.2;font-weight:600;white-space:nowrap;cursor:pointer;text-decoration:none;transition:transform 150ms var(--mh-ease),box-shadow 150ms ease,background-image 150ms ease,background-color 150ms ease}
.mh-btn-sm{height:var(--mh-ctrl-sm,32px);padding:0 12px;font-size:var(--mh-ctrl-font-sm,12.5px)}
.mh-btn-lg{height:var(--mh-ctrl-lg,44px);padding:0 19px;font-size:var(--mh-ctrl-font-lg,15px);border-radius:calc(var(--mh-r-md) + 2px)}
.mh-btn-primary{color:var(--mh-on-primary,#fff);background-color:var(--mh-accent);background-image:var(--mh-primary-grad);box-shadow:var(--mh-shadow-primary);padding-bottom:var(--mh-lip-pad,3px)}
.mh-btn-primary:hover:not(:disabled){background-image:var(--mh-primary-grad-hover);box-shadow:var(--mh-shadow-primary-hover)}
.mh-btn-primary:active:not(:disabled){transform:translateY(1.5px);padding-bottom:min(var(--mh-lip-pad,1px),1px);box-shadow:var(--mh-shadow-primary-pressed);transition-duration:80ms}
.mh-btn-secondary{color:var(--mh-ink);background-color:var(--mh-surface);background-image:var(--mh-raised-grad);box-shadow:var(--mh-shadow-raised);padding-bottom:min(var(--mh-lip-pad,2px),2px)}
.mh-btn-secondary:hover:not(:disabled){box-shadow:var(--mh-shadow-raised-hover)}
.mh-btn-secondary:active:not(:disabled){transform:translateY(1px);padding-bottom:0;box-shadow:var(--mh-shadow-pressed);transition-duration:80ms}
.mh-btn-ghost{background:transparent;color:var(--mh-ink-2)}
.mh-btn-ghost:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}
.mh-btn-danger{color:var(--mh-danger);background:var(--mh-danger-soft-solid);box-shadow:var(--mh-shadow-danger);padding-bottom:min(var(--mh-lip-pad,2px),2px)}
.mh-btn-danger:active:not(:disabled){transform:translateY(1px);padding-bottom:0;box-shadow:var(--mh-shadow-danger-pressed);transition-duration:80ms}
@media (hover:hover) and (prefers-reduced-motion:no-preference){.mh-btn-primary:hover:not(:disabled),.mh-btn-secondary:hover:not(:disabled),.mh-btn-danger:hover:not(:disabled){transform:translateY(-1px)}}
.mh-btn:disabled{opacity:.48;cursor:default;transform:none}
.mh-icon-btn{width:var(--mh-ctrl-md,36px);height:var(--mh-ctrl-md,36px);padding:0;padding-bottom:2px;border-radius:var(--mh-r-md);display:inline-grid;place-items:center;border:0;background:var(--mh-raised-grad);box-shadow:var(--mh-shadow-raised);color:var(--mh-ink);cursor:pointer}
.mh-icon-btn.is-ghost{background:transparent;box-shadow:none;padding-bottom:0;color:var(--mh-ink-2)}
.mh-icon-btn.is-ghost:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}

/* Focus != Selection: Neutral High-Contrast Ink Focus Ring, Brand Accent Selection Ring */
.mh-btn:focus-visible,.mh-icon-btn:focus-visible,.mh-panel-toggle:focus-visible,.mh-select-option:focus-visible,.mh-seg button:focus-visible,.mh-choice:focus-visible,.mh-chip:focus-visible,.mh-switch:focus-visible,.mh-check:focus-visible,.mh-radio:focus-visible,.mh-range:focus-visible,.mh-tab:focus-visible,.mh-swatch:focus-visible,.mh-swatch-choice:focus-visible,.mh-nav-item:focus-visible,.mh-anchor-grid button:focus-visible,.mh-cv-item:focus-visible,.mh-split-item:focus-visible,details.mh-disclosure>summary:focus-visible{outline:2px solid var(--mh-ink);outline-offset:2px}

/* Borderless Recessed-Well Form Controls + Custom Select Chevron + Socket Check/Radio/Range */
.mh-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.mh-label{font-size:var(--mh-ctrl-font-sm,12.5px);font-weight:600;color:var(--mh-ink-2);display:flex;align-items:center;justify-content:space-between;gap:8px}
.mh-field-help{font-size:12px;line-height:1.4;color:var(--mh-ink-3)}
.mh-field-error{font-size:12px;line-height:1.4;font-weight:500;color:var(--mh-danger)}
.mh-input,.mh-select,.mh-textarea{width:100%;min-width:0;border:0;outline:none;border-radius:var(--mh-r-md);background-color:var(--mh-well);box-shadow:var(--mh-shadow-well);color:var(--mh-ink);font-size:var(--mh-ctrl-font-md,14px);transition:box-shadow 140ms ease}
.mh-input{height:var(--mh-ctrl-md,36px);padding:0 12px}
.mh-select{height:var(--mh-ctrl-md,36px);padding:0 36px 0 12px;appearance:none;-webkit-appearance:none;background-image:${SELECT_CHEVRON_URI};background-repeat:no-repeat;background-position:right 11px center;background-size:15px 15px;cursor:pointer}
.mh-select option{background-color:var(--mh-float);color:var(--mh-ink)}
.mh-select-wrap{position:relative;display:block;width:100%;min-width:0}
.mh-select-native{display:none!important}
.mh-select-trigger{width:100%;min-width:0;max-width:100%;height:var(--mh-ctrl-md,36px);padding:0 12px;border:0;outline:none;border-radius:var(--mh-r-md);background-color:var(--mh-well);box-shadow:var(--mh-shadow-well);color:var(--mh-ink);font-size:var(--mh-ctrl-font-md,14px);font-weight:500;display:inline-flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;cursor:pointer;transition:box-shadow 140ms ease,background-color 140ms ease}
.mh-select-trigger:hover:not(:disabled){background-color:var(--mh-well-hover)}
.mh-select-trigger:focus-visible{box-shadow:var(--mh-shadow-well),0 0 0 2px var(--mh-ink)}
.mh-select-trigger[aria-invalid="true"]{box-shadow:var(--mh-shadow-well),0 0 0 1.5px var(--mh-danger)}
.mh-select-trigger:disabled{opacity:.48;cursor:default}
.mh-select-value{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mh-select-chevron{flex:none;width:15px;height:15px;color:var(--mh-ink-2);transition:transform 150ms var(--mh-ease)}
.mh-select-trigger[aria-expanded="true"] .mh-select-chevron{transform:rotate(180deg)}
.mh-select-listbox{position:fixed;z-index:95;min-width:168px;max-width:calc(100vw - 24px);max-height:min(268px,calc(100dvh - 24px));overflow-y:auto;overscroll-behavior:contain;padding:5px;border-radius:var(--mh-r-md);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-float);display:flex;flex-direction:column;gap:2px}
.mh-select-listbox[hidden]{display:none!important}
.mh-select-group{padding:6px 10px 3px;font-size:11px;font-weight:700;letter-spacing:.02em;color:var(--mh-ink-3)}
.mh-select-option{width:100%;min-height:34px;padding:6px 10px;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink);font-size:13.5px;font-weight:500;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left;cursor:pointer;transition:background-color 110ms ease}
.mh-select-option:hover:not([aria-disabled="true"]),.mh-select-option.is-focused{background:var(--mh-well)}
.mh-select-option[aria-selected="true"]{background:var(--mh-accent-soft);color:var(--mh-accent-text);font-weight:600}
.mh-select-option[aria-disabled="true"]{opacity:.45;cursor:default}
.mh-select-check{flex:none;width:14px;height:14px;opacity:0;color:var(--mh-accent-text)}
.mh-select-option[aria-selected="true"] .mh-select-check{opacity:1}
.mh-textarea{min-height:84px;padding:9px 12px;resize:vertical;overscroll-behavior-y:auto}
.mh-input::placeholder,.mh-textarea::placeholder{color:var(--mh-ink-3)}
.mh-input:focus-visible,.mh-select:focus-visible,.mh-textarea:focus-visible{box-shadow:var(--mh-shadow-well),0 0 0 2px var(--mh-ink)}
.mh-input[aria-invalid="true"],.mh-select[aria-invalid="true"],.mh-textarea[aria-invalid="true"]{box-shadow:var(--mh-shadow-well),0 0 0 1.5px var(--mh-danger)}
.mh-check-row{display:inline-flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer}
input[type="checkbox"].mh-check,input[type="radio"].mh-radio{appearance:none;-webkit-appearance:none;width:18px;height:18px;margin:0;flex:none;border:0;background-color:var(--mh-socket);box-shadow:var(--mh-shadow-socket);display:inline-grid;place-items:center;cursor:pointer;transition:background-color 140ms ease,box-shadow 140ms ease}
input[type="checkbox"].mh-check{border-radius:5px}
input[type="radio"].mh-radio{border-radius:999px}
input[type="checkbox"].mh-check:checked,input[type="radio"].mh-radio:checked{background-color:var(--mh-accent);background-image:var(--mh-primary-grad);box-shadow:inset 0 1px 0 rgba(255,255,255,.36),inset 0 -2px 0 var(--mh-primary-lip)}
input[type="checkbox"].mh-check:checked::after{content:"";width:5px;height:9px;border:solid var(--mh-on-primary,#fff);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-0.5px,-1px)}
input[type="radio"].mh-radio:checked::after{content:"";width:7px;height:7px;border-radius:999px;background:var(--mh-on-primary,#fff)}
input[type="range"].mh-range{appearance:none;-webkit-appearance:none;width:100%;height:7px;margin:8px 0;border-radius:999px;background:var(--mh-socket);box-shadow:var(--mh-shadow-socket);cursor:pointer}
input[type="range"].mh-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:20px;height:20px;border-radius:999px;border:0;background:var(--mh-knob-grad);box-shadow:var(--mh-shadow-knob);transition:transform 120ms var(--mh-ease)}
input[type="range"].mh-range::-moz-range-thumb{width:20px;height:20px;border-radius:999px;border:0;background:var(--mh-knob-grad);box-shadow:var(--mh-shadow-knob)}
input[type="range"].mh-range:hover::-webkit-slider-thumb{transform:scale(1.07)}

/* Single-Row Segmented Control (role="radiogroup" + role="radio" aria-checked), Switch, Chip & Swatch */
.mh-seg{display:inline-flex;flex-wrap:nowrap;align-items:center;gap:2px;padding:3px;max-width:100%;overflow-x:auto;scrollbar-width:none;border-radius:var(--mh-r-md);background:var(--mh-well);box-shadow:var(--mh-shadow-well)}
.mh-seg::-webkit-scrollbar{display:none}
.mh-seg button{flex:none;height:calc(var(--mh-ctrl-md,36px) - 6px);padding:0 12px;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink-2);font-size:var(--mh-ctrl-font-md,14px);font-weight:600;white-space:nowrap;cursor:pointer}
.mh-seg button[aria-checked="true"],.mh-seg button.is-active{background:var(--mh-seg-active-bg,var(--mh-raised-grad));color:var(--mh-seg-active-ink,var(--mh-ink));box-shadow:var(--mh-shadow-raised)}
.mh-chip-row-scroll{display:flex;flex-wrap:nowrap;align-items:center;gap:7px;width:100%;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px 0}
.mh-chip-row-scroll::-webkit-scrollbar{display:none}
.mh-chip{flex:none;height:var(--mh-ctrl-sm,32px);max-width:100%;min-width:0;padding:0 12px;border:0;border-radius:999px;background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink-2);font-size:12.5px;font-weight:600;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:background-color 140ms ease,box-shadow 140ms ease,color 140ms ease}
.mh-chip:hover:not(:disabled){background:var(--mh-well);color:var(--mh-ink)}
.mh-chip[aria-pressed="true"],.mh-chip.is-active{background:var(--mh-accent-soft);color:var(--mh-accent-text);box-shadow:inset 0 0 0 1.5px var(--mh-accent)}
.mh-switch{width:38px;height:22px;padding:0;border:0;border-radius:999px;background:var(--mh-socket);box-shadow:var(--mh-shadow-socket);position:relative;cursor:pointer;transition:background 180ms ease}
.mh-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--mh-knob-grad);box-shadow:var(--mh-shadow-knob);transition:transform 180ms var(--mh-ease)}
.mh-switch[aria-checked="true"],.mh-switch.is-on{background:var(--mh-primary-grad)}
.mh-switch[aria-checked="true"]::after,.mh-switch.is-on::after{transform:translateX(16px)}
.mh-swatch{width:30px;height:30px;border:0;border-radius:50%;position:relative;flex:none;cursor:pointer;box-shadow:inset 0 -2px 0 rgba(0,0,0,.16),inset 0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.15);transition:transform 140ms var(--mh-ease)}
.mh-swatch::after{content:"";position:absolute;left:21%;top:15%;width:34%;height:22%;border-radius:999px;background:rgba(255,255,255,.52);transform:rotate(-28deg);pointer-events:none}
.mh-swatch:hover{transform:scale(1.08)}
.mh-swatch.is-selected,.mh-swatch[aria-pressed="true"]{box-shadow:var(--mh-selected-ring)}
.mh-swatch-choice{display:inline-flex;align-items:center;gap:8px;padding:5px 10px 5px 6px;border:0;border-radius:var(--mh-r-md);background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink);font-size:12.5px;font-weight:600;cursor:pointer}
.mh-swatch-choice[aria-pressed="true"],.mh-swatch-choice.is-selected{background:var(--mh-accent-soft);box-shadow:inset 0 0 0 2px var(--mh-accent)}

/* Calm Monochrome-to-Primary Visual Forms (.mh-choice-tiles, .mh-visual-tile, .mh-material-gem) */
.mh-choice-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;min-width:0}
.mh-choice-tiles[data-cols="1"]{grid-template-columns:minmax(0,1fr)}
.mh-choice-tiles[data-cols="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}
.mh-choice-tiles[data-cols="4"]{grid-template-columns:repeat(4,minmax(0,1fr))}
.mh-choice-tiles[data-cols="auto"]{grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}
.mh-choice{display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:100%;min-width:0;padding:11px 12px;border:0;border-radius:var(--mh-r-lg);background:var(--mh-tray);box-shadow:var(--mh-shadow-tray);color:var(--mh-ink);text-align:left;cursor:pointer;transition:background-color 140ms ease,box-shadow 140ms ease}
.mh-choice:hover:not(:disabled):not([aria-checked="true"]){background:var(--mh-well)}
.mh-choice[aria-checked="true"],.mh-choice.is-active{background:var(--mh-accent-soft);box-shadow:inset 0 0 0 2px var(--mh-accent)}
.mh-choice-visual{display:inline-flex;color:var(--mh-ink-2);transition:color 140ms ease}
.mh-choice[aria-checked="true"] .mh-choice-visual,.mh-choice.is-active .mh-choice-visual{color:var(--mh-accent-text)}
.mh-choice-title{font-size:13px;font-weight:600;line-height:1.3;color:var(--mh-ink)}
.mh-choice-desc{font-size:12px;line-height:1.38;color:var(--mh-ink-2)}
.mh-visual-tile{display:block;width:88px;height:44px;max-width:100%}
.mh-material-gem{position:relative;display:inline-block;width:22px;height:22px;border-radius:999px;background:var(--mh-gem,var(--mh-accent));box-shadow:inset 0 -2px 3px rgba(0,0,0,.24),inset 0 0 0 1px rgba(0,0,0,.10),0 2px 4px rgba(0,0,0,.14)}
.mh-material-gem::after{content:"";position:absolute;left:20%;top:14%;width:36%;height:24%;border-radius:999px;background:rgba(255,255,255,.58);transform:rotate(-26deg)}

/* KPI Metric Card, Badges, Status Alerts, 2.5D Empty States, Dropzone, IconTile, Tabs, Table & Modals */
.mh-metric{min-width:0;max-width:100%;background:var(--mh-surface);border:0;border-radius:var(--mh-r-lg);box-shadow:var(--mh-shadow-card);padding:16px 18px;display:flex;flex-direction:column;gap:6px}
.mh-metric-value{font:700 28px/1.15 var(--mh-font-display,"Bricolage Grotesque"),sans-serif;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}
.mh-badge{display:inline-flex;align-items:center;gap:5px;min-height:22px;max-width:100%;min-width:0;padding:3px 9px;border-radius:999px;font-size:11.5px;line-height:1.35;font-weight:600;white-space:normal;overflow-wrap:break-word;background:var(--mh-well);color:var(--mh-ink-2)}
.mh-badge-accent{background:var(--mh-accent-soft);color:var(--mh-accent-text)}
.mh-badge-info{background:var(--mh-info-soft);color:var(--mh-info)}
.mh-badge-success{background:var(--mh-success-soft);color:var(--mh-success)}
.mh-badge-warning{background:var(--mh-warning-soft);color:var(--mh-warning)}
.mh-badge-danger{background:var(--mh-danger-soft);color:var(--mh-danger)}
.mh-avatar{width:34px;height:34px;border-radius:999px;display:inline-grid;place-items:center;flex:none;font:700 12.5px/1 var(--mh-font-display,"Bricolage Grotesque"),sans-serif;background:var(--mh-accent-soft);color:var(--mh-accent-text);box-shadow:var(--mh-shadow-tray)}
.mh-icon-tile{width:40px;height:40px;border-radius:12px;display:inline-grid;place-items:center;flex:none;background-color:var(--mh-accent);background-image:var(--mh-primary-grad);color:var(--mh-on-primary,#fff);box-shadow:var(--mh-shadow-primary);overflow:hidden;transition:transform 150ms var(--mh-ease)}
.mh-icon-tile[data-size="sm"]{width:32px;height:32px;border-radius:9px}
.mh-icon-tile[data-size="lg"]{width:52px;height:52px;border-radius:15px}
.mh-icon-tile[data-tone="surface"]{background:var(--mh-raised-grad);color:var(--mh-accent-text);box-shadow:var(--mh-shadow-raised)}
.mh-icon-tile[data-motion="still"] svg *,.mh-icon-tile[data-motion="hover"] svg *{animation-play-state:paused}
.mh-icon-tile[data-motion="hover"]:hover,*:hover>.mh-icon-tile[data-motion="hover"]{transform:translateY(-1px) scale(1.03)}
.mh-icon-tile[data-motion="hover"]:hover svg *,*:hover>.mh-icon-tile[data-motion="hover"] svg *{animation-play-state:running}
.mh-progress{height:8px;width:100%;border-radius:999px;background:var(--mh-socket);box-shadow:var(--mh-shadow-socket);overflow:hidden}
.mh-progress-fill{height:100%;border-radius:999px;background:var(--mh-primary-grad);transition:width 220ms var(--mh-ease)}
.mh-stepper{display:flex;align-items:center;gap:10px;flex-wrap:wrap;list-style:none;margin:0;padding:0}
.mh-step{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--mh-ink-3)}
.mh-step::before{content:attr(data-step);width:22px;height:22px;border-radius:999px;display:inline-grid;place-items:center;font:700 11px/1 var(--mh-font-mono,"Geist Mono"),monospace;background:var(--mh-well);color:var(--mh-ink-2)}
.mh-step.is-active{color:var(--mh-ink)}
.mh-step.is-active::before{background:var(--mh-accent);color:var(--mh-on-accent,#fff)}
.mh-step.is-done{color:var(--mh-success)}
.mh-step.is-done::before{content:"✓";background:var(--mh-success-soft);color:var(--mh-success)}
.mh-empty,.mh-empty-hero{padding:28px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:var(--mh-r-lg);border:0;background:transparent}
.mh-empty-compact{padding:14px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;border-radius:var(--mh-r-md);border:0;background:var(--mh-tray);box-shadow:var(--mh-shadow-tray)}
.mh-empty-scene,[data-mh-empty-scene]{display:flex;align-items:center;justify-content:center;width:100%;max-width:224px;margin:0 auto}
.mh-empty-scene svg,[data-mh-empty-scene] svg{display:block;width:100%;height:auto;overflow:visible}
.mh-empty-actions{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:2px}
.mh-dropzone{padding:22px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:var(--mh-r-lg);border:1.5px dashed var(--mh-line-strong);background:var(--mh-well);cursor:pointer;transition:border-color 140ms ease,background-color 140ms ease}
.mh-dropzone:hover,.mh-dropzone[data-dragover="true"]{border-color:var(--mh-accent);background:var(--mh-accent-soft)}
.mh-alert{padding:11px 14px;border-radius:var(--mh-r-md);background:var(--mh-info-soft);color:var(--mh-ink);font-size:13px;display:flex;gap:10px;align-items:flex-start}
.mh-alert-info{background:var(--mh-info-soft);color:var(--mh-ink)}
.mh-alert-success{background:var(--mh-success-soft);color:var(--mh-ink)}
.mh-alert-warning{background:var(--mh-warning-soft);color:var(--mh-ink)}
.mh-alert-danger{background:var(--mh-danger-soft);color:var(--mh-ink)}
.mh-tabs{display:flex;gap:18px;border-bottom:1px solid var(--mh-line);overflow-x:auto;scrollbar-width:none}
.mh-tabs::-webkit-scrollbar{display:none}
.mh-tab{height:var(--mh-ctrl-md,36px);padding:0 2px;border:0;background:transparent;color:var(--mh-ink-2);font-size:13px;font-weight:600;white-space:nowrap;position:relative;cursor:pointer}
.mh-tab[aria-selected="true"],.mh-tab.is-active{color:var(--mh-ink)}
.mh-tab[aria-selected="true"]::after,.mh-tab.is-active::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2.5px;border-radius:999px;background:var(--mh-accent)}
.mh-table-scroll{width:100%;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;overscroll-behavior-y:auto}
.mh-table-wrap{overflow-x:auto;overscroll-behavior-x:contain;overscroll-behavior-y:auto;border-radius:var(--mh-r-lg);border:0;background:var(--mh-surface);box-shadow:var(--mh-shadow-card)}
.mh-table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
.mh-table th,.mh-table td{padding:10px 14px;text-align:left;border-bottom:1px solid var(--mh-line)}
.mh-table th{font-size:12px;font-weight:600;letter-spacing:-0.005em;color:var(--mh-ink-2);background:var(--mh-tray);border-bottom:1px solid var(--mh-line-strong);white-space:nowrap}
.mh-table tr:last-child td{border-bottom:0}
.mh-nav-item{height:var(--mh-ctrl-md,36px);padding:0 10px;border-radius:var(--mh-r-sm);display:flex;align-items:center;gap:9px;border:0;background:transparent;color:var(--mh-ink-2);font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;width:100%;text-align:left}
.mh-nav-item:hover{background:var(--mh-well);color:var(--mh-ink)}
.mh-nav-item.is-active,.mh-nav-item[aria-current="page"]{background:var(--mh-accent-soft);color:var(--mh-accent-text)}
dialog.mh-modal{border:0;overscroll-behavior:contain;border-radius:var(--mh-r-xl);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-modal);padding:22px;max-width:460px;width:calc(100% - 32px)}
dialog.mh-modal[open]:has(.mh-scroll-body){padding:0;overflow:hidden;display:flex;flex-direction:column;max-height:min(86dvh,720px)}
dialog.mh-modal::backdrop{background:rgba(15,12,10,.46);backdrop-filter:blur(3px)}
dialog.mh-drawer{border:0;margin:0 0 0 auto;max-height:100dvh;height:100dvh;max-width:440px;width:calc(100% - 40px);padding:20px;border-radius:var(--mh-r-xl) 0 0 var(--mh-r-xl);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-modal);overscroll-behavior:contain}
dialog.mh-drawer[open]:has(.mh-scroll-body){padding:0;overflow:hidden;display:flex;flex-direction:column}
dialog.mh-drawer::backdrop{background:rgba(15,12,10,.36);backdrop-filter:blur(2px)}
.mh-modal-header{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 22px 12px;border-bottom:1px solid var(--mh-line)}
.mh-modal-body{padding:18px 22px}
.mh-modal-footer{flex:none;display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding:12px 22px 16px;background:var(--mh-tray);border-top:1px solid var(--mh-line)}
dialog.mh-cmd-palette{border:0;padding:0;overflow:hidden;border-radius:var(--mh-r-xl);background:var(--mh-float);color:var(--mh-ink);box-shadow:var(--mh-shadow-modal);max-width:540px;width:calc(100% - 32px)}
dialog.mh-cmd-palette::backdrop{background:rgba(15,12,10,.42);backdrop-filter:blur(3px)}
.mh-cmd-input-row{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--mh-line);color:var(--mh-ink-2)}
.mh-cmd-input{flex:1;min-width:0;border:0;outline:none;box-shadow:none;background:transparent;font:500 14.5px/1.4 var(--mh-font-body,"Figtree"),sans-serif;color:var(--mh-ink)}
.mh-cmd-list{padding:8px;display:flex;flex-direction:column;gap:2px;max-height:320px;overflow-y:auto;overscroll-behavior:contain}
.mh-cmd-group{font-size:11.5px;font-weight:600;letter-spacing:-0.005em;color:var(--mh-ink-2);padding:6px 10px 4px}
.mh-cmd-item{width:100%;min-height:40px;padding:8px 12px;border:0;border-radius:var(--mh-r-md);background:transparent;color:var(--mh-ink);display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;font-weight:500;cursor:pointer;text-align:left}
.mh-cmd-item:hover,.mh-cmd-item.is-active,.mh-cmd-item[aria-selected="true"]{background:var(--mh-accent-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mh-accent) 24%,transparent)}
.mh-cmd-footer{display:flex;align-items:center;gap:16px;padding:9px 14px;font-size:12px;color:var(--mh-ink-2);background:var(--mh-tray);border-top:1px solid var(--mh-line)}
.mh-modal-vignette,[data-mh-vignette]{display:flex;align-items:center;justify-content:center;width:100%;padding:10px 16px 0;background:var(--mh-tray)}
.mh-modal-vignette svg,[data-mh-vignette] svg{display:block;width:100%;max-width:256px;height:auto;overflow:visible}
body:has(dialog[open]) :is(.mh-empty-scene svg *,[data-mh-empty-scene] svg *,.mh-icon-tile svg *){animation-play-state:paused!important}
.mh-toast-stack{position:fixed;right:18px;bottom:18px;z-index:99;display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:min(380px,calc(100vw - 32px))}
.mh-toast{pointer-events:auto;padding:10px 14px;border-radius:var(--mh-r-md);background:var(--mh-inverted);color:var(--mh-on-inverted);box-shadow:var(--mh-shadow-float);font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:space-between;gap:12px}
.mh-split{display:inline-flex;align-items:stretch;position:relative}
.mh-split>.mh-btn:first-child{border-top-right-radius:0;border-bottom-right-radius:0}
.mh-split>.mh-btn:nth-child(2){border-top-left-radius:0;border-bottom-left-radius:0;padding-inline:9px;border-left:1px solid rgba(255,255,255,.24)}
.mh-split>.mh-btn-secondary:nth-child(2){border-left-color:var(--mh-line)}
.mh-split-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:60;min-width:196px;max-width:calc(100vw - 24px);padding:5px;border-radius:var(--mh-r-md);background:var(--mh-float);box-shadow:var(--mh-shadow-float);display:flex;flex-direction:column;gap:2px;overscroll-behavior:contain}
.mh-split-menu[hidden]{display:none!important}
.mh-split-item{width:100%;min-height:34px;padding:6px 10px;border:0;border-radius:var(--mh-r-sm);background:transparent;color:var(--mh-ink);font-size:13px;font-weight:500;text-align:left;display:flex;flex-direction:column;gap:1px;cursor:pointer}
.mh-split-item:hover{background:var(--mh-well)}
.mh-copy-btn[data-copied="true"]{color:var(--mh-success)}
.mh-mid-trunc{display:inline-flex;align-items:baseline;max-width:100%;min-width:0;overflow:hidden}
.mh-mid-head{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mh-mid-tail{flex:0 0 auto;white-space:nowrap}
.mh-anchor-grid{display:inline-grid;grid-template-columns:repeat(3,22px);grid-template-rows:repeat(3,22px);gap:3px;padding:4px;border-radius:var(--mh-r-sm);background:var(--mh-well);box-shadow:var(--mh-shadow-well)}
.mh-anchor-grid button{border:0;border-radius:5px;background:transparent;display:grid;place-items:center;cursor:pointer;padding:0}
.mh-anchor-grid button::after{content:"";width:5px;height:5px;border-radius:999px;background:var(--mh-ink-3)}
.mh-anchor-grid button[aria-checked="true"]{background:var(--mh-surface);box-shadow:var(--mh-shadow-raised)}
.mh-anchor-grid button[aria-checked="true"]::after{width:8px;height:8px;background:var(--mh-accent)}
.mh-otp{display:inline-flex;gap:6px;align-items:center}
.mh-otp input{width:38px;height:42px;border:1.5px solid transparent;border-radius:var(--mh-r-sm);background:var(--mh-well);box-shadow:var(--mh-shadow-well);text-align:center;font:700 16px/1 var(--mh-font-mono,"Geist Mono"),monospace;color:var(--mh-ink);outline:none}
.mh-otp input:focus,.mh-otp input:focus-visible{border-color:var(--mh-ink);box-shadow:var(--mh-shadow-well),0 0 0 2px var(--mh-ink)}
.mh-error-summary{padding:12px 14px;border-radius:var(--mh-r-md);background:var(--mh-danger-soft);color:var(--mh-ink);display:flex;flex-direction:column;gap:6px}
.mh-inline-msg{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:500;color:var(--mh-info)}
.mh-inline-msg.is-error{color:var(--mh-danger)}
.mh-inline-msg.is-success{color:var(--mh-success)}
.mh-timeline{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.mh-timeline li{position:relative;padding-left:20px;font-size:13px}
.mh-timeline li::before{content:"";position:absolute;left:0;top:5px;width:9px;height:9px;border-radius:999px;background:var(--mh-accent)}
.mh-zoom-bar{display:inline-flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:var(--mh-float);box-shadow:var(--mh-shadow-card)}
.mh-workspace{display:grid;grid-template-columns:256px minmax(0,1fr) 292px;border-radius:var(--mh-r-lg);border:0;background:var(--mh-surface);box-shadow:var(--mh-shadow-card);overflow:hidden}
.mh-workspace.is-2col{grid-template-columns:264px minmax(0,1fr)}
.mh-ws-pane{padding:14px;background:var(--mh-tray);box-shadow:inset -1px 0 0 var(--mh-card-hairline);display:flex;flex-direction:column;gap:10px}
.mh-ws-pane.is-end{box-shadow:inset 1px 0 0 var(--mh-card-hairline)}
.mh-ws-main{padding:18px;min-width:0;display:flex;flex-direction:column;gap:14px}
.mh-canvas-stage{position:relative;min-height:260px;padding:20px;display:grid;place-items:center;border-radius:var(--mh-r-lg);border:0;background-color:var(--mh-well);background-image:radial-gradient(color-mix(in srgb,var(--mh-ink-3) 26%,transparent) 1.1px,transparent 1.1px);background-size:18px 18px;box-shadow:var(--mh-shadow-well);overflow:hidden}
.mh-cs-hud{position:absolute;right:12px;bottom:12px;display:inline-flex;gap:6px;z-index:2}
.mh-property-row{display:grid;grid-template-columns:108px minmax(0,1fr);align-items:center;gap:8px;min-height:32px}
.mh-property-row>.mh-label{margin:0}
.mh-chart{background:var(--mh-surface);border:0;border-radius:var(--mh-r-lg);box-shadow:var(--mh-shadow-card);padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.mh-hbar{display:grid;grid-template-columns:minmax(100px,150px) minmax(0,1fr) auto;align-items:center;gap:10px;font-size:12.5px}
.mh-hbar-track{height:9px;border-radius:999px;background:var(--mh-socket);overflow:hidden}
.mh-hbar-fill{height:100%;border-radius:999px;background:var(--mh-accent)}
.mh-column-view{display:flex;align-items:stretch;border-radius:var(--mh-r-lg);border:0;background:var(--mh-surface);box-shadow:var(--mh-shadow-card);overflow-x:auto}
.mh-cv-col{list-style:none;margin:0;padding:6px;min-width:180px;flex:1 1 180px;border-right:1px solid var(--mh-line);display:flex;flex-direction:column;gap:2px}
.mh-cv-col:last-child{border-right:0}
.mh-cv-item{width:100%;min-height:32px;padding:5px 9px;border:0;border-radius:var(--mh-r-sm);background:transparent;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:500;cursor:pointer;text-align:left}
.mh-cv-item:hover{background:var(--mh-well)}
.mh-cv-item[aria-selected="true"],.mh-cv-item.is-active{background:var(--mh-accent-soft);color:var(--mh-accent-text);font-weight:600}
@media (max-width:860px),(max-height:559px){.mh-shell{grid-template-columns:1fr;min-height:auto}.mh-sidebar{display:none}.mh-studio-shell{height:auto!important;overflow:visible}.mh-studio-body{flex-direction:column}.mh-studio-rail,.mh-studio-rail.is-end{width:100%;box-shadow:inset 0 -1px 0 var(--mh-card-hairline)}.mh-workspace,.mh-workspace.is-2col{grid-template-columns:1fr}.mh-ws-pane,.mh-ws-pane.is-end{box-shadow:inset 0 -1px 0 var(--mh-card-hairline)}.mh-grid-2,.mh-grid-3,.mh-grid-4{grid-template-columns:1fr}.mh-choice-tiles[data-cols="3"],.mh-choice-tiles[data-cols="4"]{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:767px){.mh-topbar,.mh-studio-topbar{max-height:240px;flex-wrap:wrap}}
@media (max-width:640px){.mh-container,.mh-main,.mh-ws-main,.mh-card{padding:14px}}
@media (max-width:480px){.mh-btn:not(.mh-split>.mh-btn){height:auto;min-height:var(--mh-ctrl-md,36px);white-space:normal;text-align:center;padding-top:7px;padding-bottom:7px}.mh-btn-sm:not(.mh-split>.mh-btn){min-height:var(--mh-ctrl-sm,32px);padding-top:5px;padding-bottom:5px}.mh-btn-lg:not(.mh-split>.mh-btn){min-height:var(--mh-ctrl-lg,44px);padding-top:9px;padding-bottom:9px}.mh-btn-primary:not(.mh-split>.mh-btn){padding-bottom:calc(7px + var(--mh-lip-pad,3px))}.mh-btn-secondary:not(.mh-split>.mh-btn),.mh-btn-danger:not(.mh-split>.mh-btn){padding-bottom:calc(7px + min(var(--mh-lip-pad,2px),2px))}.mh-btn-primary:not(.mh-split>.mh-btn):active:not(:disabled){padding-bottom:calc(7px + min(var(--mh-lip-pad,1px),1px))}.mh-btn-secondary:not(.mh-split>.mh-btn):active:not(:disabled),.mh-btn-danger:not(.mh-split>.mh-btn):active:not(:disabled){padding-bottom:7px}.mh-chip:not(.mh-chip-row-scroll>.mh-chip){height:auto;min-height:var(--mh-ctrl-sm,32px);white-space:normal;padding-block:5px}}
@media (max-width:420px){.mh-choice-tiles:has(.mh-choice-desc){grid-template-columns:minmax(0,1fr)}.mh-property-row{grid-template-columns:minmax(0,1fr);gap:4px}.mh-hbar{grid-template-columns:minmax(76px,112px) minmax(0,1fr) auto}.mh-otp{flex-wrap:wrap}.mh-otp input{width:34px;height:40px}}
@media (pointer:coarse){.mh-btn,.mh-icon-btn,.mh-panel-toggle,.mh-input,.mh-select,.mh-select-trigger,.mh-select-option,.mh-nav-item,.mh-chip,.mh-choice,.mh-split-item{min-height:44px}.mh-panel-toggle{width:44px;height:44px}.mh-input,.mh-select,.mh-select-trigger,.mh-textarea{font-size:16px}input[type="checkbox"].mh-check,input[type="radio"].mh-radio{width:24px;height:24px}}
@media (prefers-contrast:more){.mh-card,.mh-tray,.mh-metric,.mh-table-wrap,.mh-input,.mh-select,.mh-select-trigger,.mh-select-listbox,.mh-textarea,.mh-btn-secondary,.mh-choice,.mh-chip,details.mh-disclosure,.mh-column-view,.mh-studio-shell{outline:1px solid var(--mh-line-strong)}}
@media (forced-colors:active){.mh-btn,.mh-card,.mh-tray,.mh-metric,.mh-table-wrap,.mh-input,.mh-select,.mh-select-trigger,.mh-select-listbox,.mh-textarea,.mh-switch,.mh-choice,.mh-chip,details.mh-disclosure{border:1px solid CanvasText}.mh-seg button[aria-checked="true"],.mh-choice[aria-checked="true"],.mh-tab[aria-selected="true"],.mh-select-option[aria-selected="true"],.mh-swatch.is-selected{outline:2px solid Highlight}.mh-swatch,.mh-material-gem{forced-color-adjust:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01ms!important}.mh-btn-primary:hover,.mh-btn-secondary:hover,.mh-btn-danger:hover,.mh-swatch:hover,.mh-icon-tile:hover{transform:none!important}.mh-empty-scene svg *,[data-mh-empty-scene] svg *,.mh-modal-vignette svg *,[data-mh-vignette] svg *,.mh-icon-tile svg *{animation:none!important}}
@media print{.mh-topbar,.mh-studio-topbar,.mh-studio-statusbar,.mh-sidebar,[data-mh-theme-toggle],dialog.mh-modal,dialog.mh-drawer,.mh-select-listbox,.mh-toast-stack{display:none!important}.mh-shell,.mh-studio-shell{display:block!important;height:auto!important;min-height:auto!important;overflow:visible!important}body{background:#fff!important;color:#000!important}.mh-card,.mh-metric,.mh-table-wrap,tr,pre{break-inside:avoid;box-shadow:none!important}}
`.trim();
