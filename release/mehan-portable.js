/* Mehan Portable Progressive Runtime v1.2.0 (Zero Dependencies) */
(function () {
  var SCENES = {"workbench":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"204\" rx=\"108\" ry=\"13\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"132\" y=\"64\" width=\"156\" height=\"106\" rx=\"16\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"150\" y=\"84\" width=\"64\" height=\"9\" rx=\"4.5\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" /><rect x=\"150\" y=\"102\" width=\"112\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" opacity=\"0.65\" /></g><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"168\" y=\"82\" width=\"176\" height=\"110\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"186\" y=\"101\" width=\"42\" height=\"28\" rx=\"8\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.25\" /><rect x=\"238\" y=\"104\" width=\"84\" height=\"9\" rx=\"4.5\" fill=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" opacity=\"0.78\" /><rect x=\"238\" y=\"120\" width=\"58\" height=\"7\" rx=\"3.5\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" /><rect x=\"186\" y=\"144\" width=\"138\" height=\"30\" rx=\"9\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" /></g><g class=\"mhs-__MHS__-s-pulse\"><rect x=\"296\" y=\"54\" width=\"60\" height=\"34\" rx=\"12\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><path d=\"M319 71h14M326 64v14\" stroke=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke-width=\"2.4\" stroke-linecap=\"round\" /></g></svg>","canvas":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"204\" rx=\"104\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"148\" y=\"58\" width=\"184\" height=\"122\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"164\" y=\"74\" width=\"152\" height=\"90\" rx=\"11\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" /><path d=\"M182 142 C 206 94, 258 94, 296 122\" fill=\"none\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.5\" stroke-linecap=\"round\" /><line x1=\"206\" y1=\"94\" x2=\"182\" y2=\"142\" stroke=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" stroke-width=\"1.2\" opacity=\"0.45\" /><circle cx=\"182\" cy=\"142\" r=\"5\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.2\" /><circle cx=\"206\" cy=\"94\" r=\"4.5\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><circle cx=\"296\" cy=\"122\" r=\"5\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.2\" /></g><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"288\" y=\"140\" width=\"64\" height=\"44\" rx=\"13\" fill=\"var(--mehan-scene-glass-fill, var(--mh-scene-glass-fill))\" stroke=\"var(--mehan-scene-glass-edge, var(--mh-scene-glass-edge))\" stroke-width=\"1.5\" /><circle cx=\"310\" cy=\"162\" r=\"9\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><circle cx=\"332\" cy=\"162\" r=\"9\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.4\" /></g></svg>","document":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"205\" rx=\"94\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"152\" y=\"56\" width=\"136\" height=\"128\" rx=\"16\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /></g><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"174\" y=\"48\" width=\"144\" height=\"140\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"196\" y=\"72\" width=\"52\" height=\"10\" rx=\"5\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" /><rect x=\"196\" y=\"94\" width=\"98\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" opacity=\"0.72\" /><rect x=\"196\" y=\"111\" width=\"84\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" /><rect x=\"196\" y=\"128\" width=\"92\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" opacity=\"0.8\" /><rect x=\"196\" y=\"152\" width=\"64\" height=\"16\" rx=\"8\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" /></g><g class=\"mhs-__MHS__-s-pulse\"><circle cx=\"318\" cy=\"84\" r=\"21\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><path d=\"M311 84l5 5 10-10\" fill=\"none\" stroke=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /></g></svg>","atlas":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"204\" rx=\"102\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"138\" y=\"84\" width=\"128\" height=\"84\" rx=\"16\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"156\" y=\"104\" width=\"76\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" /><rect x=\"156\" y=\"120\" width=\"54\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" opacity=\"0.7\" /></g><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"192\" y=\"64\" width=\"148\" height=\"106\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><circle cx=\"256\" cy=\"112\" r=\"28\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.4\" /><circle cx=\"256\" cy=\"112\" r=\"11\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.8\" /><line x1=\"276\" y1=\"132\" x2=\"294\" y2=\"150\" stroke=\"var(--mehan-scene-accent-lip, var(--mh-scene-accent-lip))\" stroke-width=\"4.5\" stroke-linecap=\"round\" /></g><g class=\"mhs-__MHS__-s-pulse\"><circle cx=\"176\" cy=\"68\" r=\"10\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><circle cx=\"348\" cy=\"142\" r=\"7\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.6\" /></g></svg>","media":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"204\" rx=\"104\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"148\" y=\"62\" width=\"184\" height=\"116\" rx=\"20\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"164\" y=\"78\" width=\"152\" height=\"84\" rx=\"13\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" /><circle cx=\"240\" cy=\"120\" r=\"24\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><polygon points=\"235,110 235,130 251,120\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" /></g><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"284\" y=\"48\" width=\"66\" height=\"34\" rx=\"11\" fill=\"var(--mehan-scene-glass-fill, var(--mh-scene-glass-fill))\" stroke=\"var(--mehan-scene-glass-edge, var(--mh-scene-glass-edge))\" stroke-width=\"1.5\" /><rect x=\"298\" y=\"60\" width=\"8\" height=\"11\" rx=\"4\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><rect x=\"312\" y=\"56\" width=\"8\" height=\"15\" rx=\"4\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" opacity=\"0.78\" /><rect x=\"326\" y=\"62\" width=\"8\" height=\"9\" rx=\"4\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" opacity=\"0.55\" /></g></svg>","vault":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 240\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"204\" rx=\"96\" ry=\"12\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"166\" y=\"66\" width=\"148\" height=\"116\" rx=\"20\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><path d=\"M218 96 V84 a22 22 0 0 1 44 0 v12\" fill=\"none\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"3.2\" stroke-linecap=\"round\" /><rect x=\"204\" y=\"96\" width=\"72\" height=\"58\" rx=\"14\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.8\" /><circle cx=\"240\" cy=\"121\" r=\"6\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><line x1=\"240\" y1=\"127\" x2=\"240\" y2=\"139\" stroke=\"var(--mehan-scene-accent-lip, var(--mh-scene-accent-lip))\" stroke-width=\"3\" stroke-linecap=\"round\" /></g><g class=\"mhs-__MHS__-s-pulse\"><rect x=\"286\" y=\"54\" width=\"46\" height=\"26\" rx=\"13\" fill=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" /><circle cx=\"309\" cy=\"67\" r=\"5\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" /></g></svg>"};
  var VIGNETTES = {"reset":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"144\" rx=\"84\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"172\" y=\"34\" width=\"136\" height=\"94\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><circle cx=\"240\" cy=\"81\" r=\"25\" fill=\"var(--color-warning-muted, var(--mh-warning-soft))\" /><path d=\"M224 77 a17 17 0 1 1 5 15\" fill=\"none\" stroke=\"var(--color-warning, var(--mh-warning))\" stroke-width=\"2.6\" stroke-linecap=\"round\" /><polygon points=\"219,70 219,82 230,78\" fill=\"var(--color-warning, var(--mh-warning))\" /></g></svg>","replace":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"144\" rx=\"90\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"156\" y=\"42\" width=\"114\" height=\"78\" rx=\"15\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" opacity=\"0.72\" /></g><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"202\" y=\"32\" width=\"122\" height=\"86\" rx=\"16\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--color-warning, var(--mh-warning))\" stroke-width=\"1.75\" /><rect x=\"220\" y=\"52\" width=\"54\" height=\"9\" rx=\"4.5\" fill=\"var(--color-warning-muted, var(--mh-warning-soft))\" /><rect x=\"220\" y=\"69\" width=\"84\" height=\"8\" rx=\"4\" fill=\"var(--mehan-scene-ink, var(--mh-scene-ink))\" opacity=\"0.7\" /><path d=\"M180 82h34m-8-7l8 7-8 7\" fill=\"none\" stroke=\"var(--color-warning, var(--mh-warning))\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /></g></svg>","restore":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"144\" rx=\"88\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-b\"><rect x=\"164\" y=\"88\" width=\"152\" height=\"38\" rx=\"12\" fill=\"var(--mehan-scene-card-sub, var(--mh-scene-card-sub))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /></g><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"182\" y=\"28\" width=\"116\" height=\"76\" rx=\"16\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"1.75\" /><circle cx=\"240\" cy=\"66\" r=\"19\" fill=\"var(--mehan-scene-accent-soft, var(--mh-scene-accent-soft))\" /><path d=\"M240 76V56m-8 8l8-8 8 8\" fill=\"none\" stroke=\"var(--mehan-scene-accent, var(--mh-scene-accent))\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /></g></svg>","delete":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 480 168\" role=\"img\" aria-hidden=\"true\"><style> .mhs-__MHS__-s-float-a { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-a 4.8s ease-in-out infinite; } .mhs-__MHS__-s-float-b { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-float-b 4.8s ease-in-out infinite; } .mhs-__MHS__-s-pulse { transform-box: fill-box; transform-origin: center; animation: mhs-__MHS__-kf-pulse 4.8s ease-in-out infinite; } @keyframes mhs-__MHS__-kf-float-a { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -5px, 0); } } @keyframes mhs-__MHS__-kf-float-b { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, 4px, 0); } } @keyframes mhs-__MHS__-kf-pulse { 0%, 100% { transform: scale(1); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } } @media (prefers-reduced-motion: reduce) { .mhs-__MHS__-s-float-a, .mhs-__MHS__-s-float-b, .mhs-__MHS__-s-pulse { animation: none !important; } } </style><ellipse cx=\"240\" cy=\"144\" rx=\"86\" ry=\"10\" fill=\"var(--mehan-scene-shadow, var(--mh-scene-shadow))\" /><g class=\"mhs-__MHS__-s-float-a\"><rect x=\"174\" y=\"32\" width=\"132\" height=\"96\" rx=\"18\" fill=\"var(--mehan-scene-card-bg, var(--mh-scene-card-bg))\" stroke=\"var(--mehan-scene-card-edge, var(--mh-scene-card-edge))\" stroke-width=\"1.5\" /><rect x=\"208\" y=\"54\" width=\"64\" height=\"56\" rx=\"12\" fill=\"var(--color-error-muted, var(--mh-danger-soft))\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"1.75\" /><line x1=\"201\" y1=\"54\" x2=\"279\" y2=\"54\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2.4\" stroke-linecap=\"round\" /><path d=\"M229 54v-6a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v6\" fill=\"none\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2\" /><line x1=\"232\" y1=\"69\" x2=\"232\" y2=\"95\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2.2\" stroke-linecap=\"round\" /><line x1=\"248\" y1=\"69\" x2=\"248\" y2=\"95\" stroke=\"var(--color-error, var(--mh-danger))\" stroke-width=\"2.2\" stroke-linecap=\"round\" /></g></svg>"};
  var KNOWN_CLASSES = ["mh-alert","mh-alert-danger","mh-alert-info","mh-alert-success","mh-alert-warning","mh-anchor-grid","mh-app-frame","mh-avatar","mh-badge","mh-badge-accent","mh-badge-danger","mh-badge-info","mh-badge-success","mh-badge-warning","mh-between","mh-blockquote","mh-btn","mh-btn-danger","mh-btn-ghost","mh-btn-lg","mh-btn-primary","mh-btn-secondary","mh-btn-sm","mh-canvas-stage","mh-card","mh-chart","mh-check","mh-check-row","mh-chip","mh-chip-row-scroll","mh-choice","mh-choice-desc","mh-choice-tiles","mh-choice-title","mh-choice-visual","mh-cmd-footer","mh-cmd-group","mh-cmd-input","mh-cmd-input-row","mh-cmd-item","mh-cmd-list","mh-cmd-palette","mh-code","mh-column-view","mh-container","mh-copy-btn","mh-cs-hud","mh-cv-col","mh-cv-item","mh-disclosure","mh-display","mh-divider","mh-drawer","mh-dropzone","mh-empty","mh-empty-actions","mh-empty-compact","mh-empty-hero","mh-empty-scene","mh-error-summary","mh-field","mh-grid-2","mh-grid-3","mh-grid-4","mh-h1","mh-h2","mh-h3","mh-hbar","mh-hbar-fill","mh-hbar-track","mh-icon-btn","mh-icon-tile","mh-inline-msg","mh-input","mh-kbd","mh-label","mh-main","mh-material-gem","mh-metric","mh-metric-value","mh-mid-head","mh-mid-tail","mh-mid-trunc","mh-modal","mh-modal-body","mh-modal-footer","mh-modal-header","mh-modal-vignette","mh-mono","mh-muted","mh-nav-item","mh-otp","mh-panel-toggle","mh-progress","mh-progress-fill","mh-property-row","mh-radio","mh-range","mh-row","mh-scroll-body","mh-seg","mh-select","mh-shell","mh-sidebar","mh-split","mh-split-item","mh-split-menu","mh-sr-only","mh-stack","mh-step","mh-stepper","mh-studio-body","mh-studio-rail","mh-studio-shell","mh-studio-stage","mh-studio-statusbar","mh-studio-topbar","mh-swatch","mh-swatch-choice","mh-swatch-row","mh-switch","mh-tab","mh-table","mh-table-scroll","mh-table-wrap","mh-tabs","mh-textarea","mh-theme-toggle","mh-timeline","mh-toast","mh-toast-stack","mh-topbar","mh-tray","mh-visual-tile","mh-well","mh-workspace","mh-ws-main","mh-ws-pane","mh-zoom-bar"];
  var KNOWN_SET = new Set(KNOWN_CLASSES);
  var dialogOpeners = new WeakMap();
  var hydrateSeq = 0;

  try {
    var saved = localStorage.getItem('mehan-mode');
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
      document.documentElement.style.colorScheme = saved;
    }
  } catch (e) {}

  function scopeSvgIds(svg, uid) {
    return String(svg).replace(/mhs-__MHS__-/g, 'mhs-' + uid + '-');
  }

  function hydrate(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll('[data-mh-empty-scene]').forEach(function (el) {
      var key = el.getAttribute('data-mh-empty-scene') || 'workbench';
      if (el.getAttribute('data-mh-hydrated') === key && el.querySelector('svg')) return;
      var raw = SCENES[key] || SCENES.workbench;
      hydrateSeq += 1;
      el.innerHTML = scopeSvgIds(raw, 'es' + hydrateSeq);
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-mh-hydrated', key);
    });
    scope.querySelectorAll('[data-mh-vignette]').forEach(function (el) {
      var key = el.getAttribute('data-mh-vignette') || 'reset';
      if (el.getAttribute('data-mh-hydrated') === key && el.querySelector('svg')) return;
      var raw = VIGNETTES[key] || VIGNETTES.reset;
      hydrateSeq += 1;
      el.innerHTML = scopeSvgIds(raw, 'vg' + hydrateSeq);
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-mh-hydrated', key);
    });
    scope.querySelectorAll('.mh-seg').forEach(function (seg) {
      if (!seg.getAttribute('role')) seg.setAttribute('role', 'radiogroup');
      var btns = Array.from(seg.querySelectorAll('button'));
      var activeIdx = btns.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-selected') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && btns.length > 0) activeIdx = 0;
      btns.forEach(function (b, idx) {
        var on = idx === activeIdx;
        if (b.hasAttribute('aria-selected')) {
          b.setAttribute('data-mh-illegal-aria-selected', 'true');
        }
        b.setAttribute('role', 'radio');
        b.removeAttribute('aria-selected');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-active', on);
      });
    });
    scope.querySelectorAll('.mh-choice-tiles').forEach(function (grp) {
      if (!grp.getAttribute('role')) grp.setAttribute('role', 'radiogroup');
      var tiles = Array.from(grp.querySelectorAll('.mh-choice'));
      var activeIdx = tiles.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && tiles.length > 0) activeIdx = 0;
      tiles.forEach(function (b, idx) {
        var on = idx === activeIdx;
        if (b.hasAttribute('aria-selected')) {
          b.setAttribute('data-mh-illegal-aria-selected', 'true');
        }
        b.setAttribute('role', 'radio');
        b.removeAttribute('aria-selected');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-active', on);
      });
    });
    scope.querySelectorAll('.mh-anchor-grid').forEach(function (grid) {
      if (!grid.getAttribute('role')) grid.setAttribute('role', 'radiogroup');
      var cells = Array.from(grid.querySelectorAll('button'));
      var activeIdx = cells.findIndex(function (b) {
        return b.getAttribute('aria-checked') === 'true' || b.classList.contains('is-active');
      });
      if (activeIdx === -1 && cells.length > 0) activeIdx = Math.floor(cells.length / 2);
      cells.forEach(function (b, idx) {
        var on = idx === activeIdx;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    });
    scope.querySelectorAll('.mh-tabs').forEach(function (bar) {
      if (!bar.getAttribute('role')) bar.setAttribute('role', 'tablist');
      var tabs = Array.from(bar.querySelectorAll('.mh-tab'));
      var activeIdx = tabs.findIndex(function (t) {
        return t.getAttribute('aria-selected') === 'true' || t.classList.contains('is-active');
      });
      if (activeIdx === -1 && tabs.length > 0) activeIdx = 0;
      tabs.forEach(function (t, idx) {
        var on = idx === activeIdx;
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-active', on);
      });
    });
  }

  window.mhToast = function (message, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var stack = document.querySelector('.mh-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'mh-toast-stack';
      stack.setAttribute('role', 'status');
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    while (stack.children.length >= 3) {
      stack.firstElementChild.remove();
    }
    var item = document.createElement('div');
    item.className = 'mh-toast';
    var span = document.createElement('span');
    span.textContent = String(message || '');
    item.appendChild(span);
    if (opts.undoLabel && typeof opts.onUndo === 'function') {
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'mh-btn mh-btn-sm mh-btn-secondary';
      undoBtn.textContent = String(opts.undoLabel);
      undoBtn.addEventListener('click', function () {
        opts.onUndo();
        item.remove();
      });
      item.appendChild(undoBtn);
    }
    stack.appendChild(item);
    var duration = typeof opts.duration === 'number'
      ? opts.duration
      : (opts.type === 'error' || opts.undoLabel ? 8000 : 4500);
    var remaining = duration;
    var startedAt = Date.now();
    var timer = setTimeout(function () { item.remove(); }, remaining);
    function pause() {
      clearTimeout(timer);
      remaining = Math.max(800, remaining - (Date.now() - startedAt));
    }
    function resume() {
      startedAt = Date.now();
      clearTimeout(timer);
      timer = setTimeout(function () { item.remove(); }, remaining);
    }
    item.addEventListener('mouseenter', pause);
    item.addEventListener('mouseleave', resume);
    item.addEventListener('focusin', pause);
    item.addEventListener('focusout', resume);
    return item;
  };

  function closeAllSplitMenus(except) {
    document.querySelectorAll('.mh-split-menu:not([hidden])').forEach(function (menu) {
      if (menu === except) return;
      menu.hidden = true;
      var trig = menu.parentElement && menu.parentElement.querySelector('[data-mh-split-trigger]');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  }

  function closeDialogAndRestore(dlg) {
    if (!dlg) return;
    var opener = dialogOpeners.get(dlg);
    dlg.close();
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
  }

  function selectRadioButton(group, chosen, selector) {
    var items = Array.from(group.querySelectorAll(selector));
    items.forEach(function (b) {
      var on = b === chosen;
      b.setAttribute('role', 'radio');
      b.removeAttribute('aria-selected');
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      b.classList.toggle('is-active', on);
    });
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!(target instanceof Element)) return;

    if (!target.closest('.mh-split')) {
      closeAllSplitMenus(null);
    }

    if (target instanceof HTMLDialogElement && (target.classList.contains('mh-modal') || target.classList.contains('mh-drawer'))) {
      if (target.getAttribute('role') === 'alertdialog' || target.hasAttribute('data-mh-alert')) {
        return;
      }
      var r = target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        closeDialogAndRestore(target);
        return;
      }
    }

    var splitTrigger = target.closest('[data-mh-split-trigger]');
    if (splitTrigger) {
      var wrap = splitTrigger.closest('.mh-split');
      var menu = wrap && wrap.querySelector('.mh-split-menu');
      if (menu) {
        var opening = menu.hidden;
        closeAllSplitMenus(menu);
        menu.hidden = !opening;
        splitTrigger.setAttribute('aria-expanded', String(opening));
        if (opening) {
          var firstItem = menu.querySelector('.mh-split-item, button');
          if (firstItem) firstItem.focus();
        }
      }
      return;
    }

    if (target.closest('.mh-split-item')) {
      closeAllSplitMenus(null);
    }

    var segBtn = target.closest('.mh-seg button');
    if (segBtn && segBtn.parentElement) {
      selectRadioButton(segBtn.parentElement, segBtn, 'button');
    }

    var choiceBtn = target.closest('.mh-choice-tiles .mh-choice');
    if (choiceBtn) {
      var cGroup = choiceBtn.closest('.mh-choice-tiles');
      if (cGroup) selectRadioButton(cGroup, choiceBtn, '.mh-choice');
    }

    var chip = target.closest('.mh-chip[aria-pressed]');
    if (chip) {
      var nextChip = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', String(nextChip));
      chip.classList.toggle('is-active', nextChip);
    }

    var sw = target.closest('.mh-switch');
    if (sw) {
      var next = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(next));
      sw.classList.toggle('is-on', next);
    }

    var tab = target.closest('.mh-tab[data-tab], .mh-tabs .mh-tab');
    if (tab && tab.parentElement) {
      var tabId = tab.getAttribute('data-tab');
      var siblingTabs = Array.from(tab.parentElement.querySelectorAll('.mh-tab'));
      var groupTabIds = new Set(
        siblingTabs
          .map(function (t) { return t.getAttribute('data-tab'); })
          .filter(Boolean)
      );
      siblingTabs.forEach(function (t) {
        var active = t === tab;
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        t.classList.toggle('is-active', active);
      });
      if (tabId && groupTabIds.size > 0) {
        document.querySelectorAll('[data-tab-panel]').forEach(function (p) {
          if (p instanceof HTMLElement) {
            var pid = p.getAttribute('data-tab-panel') || '';
            if (groupTabIds.has(pid)) {
              p.hidden = pid !== tabId;
            }
          }
        });
      }
    }

    var panelBtn = target.closest('[data-mh-panel-toggle]');
    if (panelBtn) {
      var railId = panelBtn.getAttribute('data-mh-panel-toggle');
      var rail = railId ? document.getElementById(railId) : document.querySelector('.mh-studio-rail');
      if (rail instanceof HTMLElement) {
        rail.hidden = !rail.hidden;
        panelBtn.setAttribute('aria-expanded', String(!rail.hidden));
      }
    }

    var openBtn = target.closest('[data-mh-modal-open],[data-mh-drawer-open]');
    if (openBtn instanceof HTMLElement) {
      var dlgId = openBtn.getAttribute('data-mh-modal-open') || openBtn.getAttribute('data-mh-drawer-open') || '';
      var dlg = document.getElementById(dlgId);
      if (dlg instanceof HTMLDialogElement && typeof dlg.showModal === 'function') {
        dialogOpeners.set(dlg, openBtn);
        hydrate(dlg);
        dlg.showModal();
        if (dlg.getAttribute('role') === 'alertdialog' || dlg.hasAttribute('data-mh-alert')) {
          var cancelBtn = dlg.querySelector('[data-mh-modal-close]');
          if (cancelBtn instanceof HTMLElement) cancelBtn.focus();
        }
      }
    }

    var closeBtn = target.closest('[data-mh-modal-close],[data-mh-drawer-close]');
    if (closeBtn) {
      var parentDlg = closeBtn.closest('dialog');
      if (parentDlg instanceof HTMLDialogElement) {
        closeDialogAndRestore(parentDlg);
      }
    }

    var themeBtn = target.closest('[data-mh-theme-toggle], .mh-theme-toggle');
    if (themeBtn) {
      var root = document.documentElement;
      var isDark = root.getAttribute('data-theme') === 'dark' ||
        (!root.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
      var nextMode = isDark ? 'light' : 'dark';
      root.setAttribute('data-theme', nextMode);
      root.style.colorScheme = nextMode;
      try { localStorage.setItem('mehan-mode', nextMode); } catch (err) {}
    }

    var copyBtn = target.closest('[data-mh-copy]');
    if (copyBtn) {
      var payload = copyBtn.getAttribute('data-mh-copy') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).catch(function () {});
      }
      copyBtn.setAttribute('data-copied', 'true');
      setTimeout(function () { copyBtn.removeAttribute('data-copied'); }, 1800);
    }

    var toastBtn = target.closest('[data-mh-toast]');
    if (toastBtn) {
      window.mhToast(toastBtn.getAttribute('data-mh-toast') || 'Action completed');
    }

    var anchorCell = target.closest('.mh-anchor-grid button');
    if (anchorCell && anchorCell.parentElement) {
      anchorCell.parentElement.querySelectorAll('button').forEach(function (b) {
        var on = b === anchorCell;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.isComposing || e.keyCode === 229) return;
    var target = e.target;

    if (e.key === 'Escape') {
      var openMenu = document.querySelector('.mh-split-menu:not([hidden])');
      if (openMenu) {
        e.preventDefault();
        var ownerTrigger = openMenu.parentElement
          ? openMenu.parentElement.querySelector('[data-mh-split-trigger]')
          : null;
        closeAllSplitMenus(null);
        if (ownerTrigger instanceof HTMLElement) ownerTrigger.focus();
        return;
      }
    }

    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key === '\\') {
      if (document.querySelector('dialog[open]')) return;
      var toggle = document.querySelector('[data-mh-panel-toggle]');
      if (toggle instanceof HTMLElement) {
        e.preventDefault();
        toggle.click();
        return;
      }
    }

    if (target instanceof HTMLElement) {
      var rovingGroup = target.closest('.mh-seg, .mh-choice-tiles, .mh-anchor-grid, .mh-tabs, .mh-split-menu');
      if (rovingGroup) {
        var isMenu = rovingGroup.classList.contains('mh-split-menu');
        var isTabs = rovingGroup.classList.contains('mh-tabs');
        var itemSel = isMenu
          ? '.mh-split-item, button'
          : isTabs
            ? '.mh-tab'
            : rovingGroup.classList.contains('mh-choice-tiles')
              ? '.mh-choice'
              : 'button';
        var items = Array.from(rovingGroup.querySelectorAll(itemSel)).filter(function (el) {
          return !el.hasAttribute('disabled');
        });
        var idx = items.indexOf(target);
        if (idx !== -1 && items.length > 0) {
          var nextIdx = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            nextIdx = (idx + 1) % items.length;
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            nextIdx = (idx - 1 + items.length) % items.length;
          } else if (e.key === 'Home') {
            nextIdx = 0;
          } else if (e.key === 'End') {
            nextIdx = items.length - 1;
          }
          if (nextIdx !== -1) {
            e.preventDefault();
            var nextEl = items[nextIdx];
            nextEl.focus();
            if (!isMenu) nextEl.click();
            return;
          }
        }
      }
    }

    if (target instanceof HTMLInputElement && target.closest('.mh-otp')) {
      if (e.key === 'Backspace' && !target.value && target.previousElementSibling instanceof HTMLInputElement) {
        target.previousElementSibling.focus();
      }
    }
  });

  document.addEventListener('close', function (e) {
    var dlg = e.target;
    if (dlg instanceof HTMLDialogElement) {
      var opener = dialogOpeners.get(dlg);
      if (opener && typeof opener.focus === 'function') opener.focus();
    }
  }, true);

  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    var t = e.target;
    if (!(t instanceof Element)) return;
    var box = t.closest('.mh-table-scroll, .mh-table-wrap, textarea.mh-textarea, pre');
    if (!(box instanceof HTMLElement)) return;
    var maxScroll = box.scrollHeight - box.clientHeight;
    if (maxScroll <= 1) return;
    var atTop = e.deltaY < 0 && box.scrollTop <= 0;
    var atBottom = e.deltaY > 0 && box.scrollTop >= maxScroll - 1;
    if (atTop || atBottom) {
      window.scrollBy({top: e.deltaY, behavior: 'auto'});
    }
  }, {passive: true});

  document.addEventListener('input', function (e) {
    var input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.closest('.mh-otp')) return;
    var digit = input.value.replace(/[^0-9a-zA-Z]/g, '').slice(-1);
    input.value = digit;
    if (digit && input.nextElementSibling instanceof HTMLInputElement) {
      input.nextElementSibling.focus();
    }
  });

  document.addEventListener('paste', function (e) {
    var input = e.target;
    if (!(input instanceof HTMLInputElement) || !input.closest('.mh-otp')) return;
    var text = (e.clipboardData ? e.clipboardData.getData('text') : '').replace(/[\s-]+/g, '');
    if (!text) return;
    e.preventDefault();
    var cells = Array.from(input.closest('.mh-otp').querySelectorAll('input'));
    var startIdx = Math.max(0, cells.indexOf(input));
    for (var i = 0; i < text.length && startIdx + i < cells.length; i++) {
      cells[startIdx + i].value = text[i];
    }
    var focusIdx = Math.min(cells.length - 1, startIdx + text.length);
    if (cells[focusIdx]) cells[focusIdx].focus();
  });

  function audit(root, options) {
    var scope = root && root.querySelectorAll ? root : document;
    var highlight = Boolean(options && options.highlight);
    var issues = [];

    function flag(el, msg) {
      issues.push(msg);
      if (highlight && el && el instanceof HTMLElement) {
        el.setAttribute('data-mh-doctor-issue', msg);
        el.style.outline = '2px solid #dc2626';
        el.style.outlineOffset = '2px';
      }
    }

    var classNodes = Array.from(scope.querySelectorAll('[class*="mh-"]'));
    if (scope instanceof Element && scope.className && String(scope.className).indexOf('mh-') !== -1) {
      classNodes.unshift(scope);
    }
    classNodes.forEach(function (el) {
      if (!el.classList) return;
      el.classList.forEach(function (cls) {
        if (cls.indexOf('mh-') === 0 && !KNOWN_SET.has(cls)) {
          flag(el, 'Unknown Mehan class ".' + cls + '" on <' + el.tagName.toLowerCase() + '> (use semantic .mh-* classes only, never utility classes).');
        }
      });
    });

    scope.querySelectorAll('button, input, select, textarea').forEach(function (el) {
      if (el.hasAttribute('hidden')) return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'hidden') return;
      if (el.tagName === 'INPUT' && el.getAttribute('type') === 'file') {
        if (el.closest('.mh-dropzone') || (typeof getComputedStyle === 'function' && getComputedStyle(el).display === 'none')) {
          return;
        }
      }
      if (el.tagName === 'BUTTON' && !el.getAttribute('type')) {
        flag(el, 'Button missing explicit type="button|submit": ' + (el.textContent || '').trim().slice(0, 32));
      }
      if (el.tagName === 'BUTTON' && (el.hasAttribute('aria-selected') || el.getAttribute('data-mh-illegal-aria-selected') === 'true')) {
        var role = el.getAttribute('role') || '';
        if (el.getAttribute('data-mh-illegal-aria-selected') === 'true' || !/^(tab|option|treeitem|gridcell|row|columnheader)$/.test(role)) {
          flag(el, 'Illegal aria-selected on button element without tab/option role.');
        }
      }
      if (el.closest('.mh-otp, .mh-seg, .mh-anchor-grid')) return;
      var cls = el.className || '';
      if (typeof cls === 'string' && !/\b(mh-|mehan-|astryx-)/.test(cls)) {
        flag(el, 'Raw unstyled <' + el.tagName.toLowerCase() + '> missing Mehan class.');
      }
    });

    scope.querySelectorAll('.mh-empty, .mh-empty-hero, .mh-empty-compact').forEach(function (el) {
      if (el.classList.contains('mh-dropzone')) return;
      if (typeof getComputedStyle === 'function' && getComputedStyle(el).borderTopStyle === 'dashed') {
        flag(el, 'Forbidden dashed border on empty state (.mh-empty); reserve dashed borders strictly for .mh-dropzone.');
      }
    });

    scope.querySelectorAll('dialog[role="alertdialog"], dialog[data-mh-alert]').forEach(function (dlg) {
      var badClose = dlg.querySelector('.mh-modal-header [data-mh-modal-close], .mh-icon-btn[data-mh-modal-close]');
      if (badClose) {
        flag(badClose, 'Consequence alertdialog must not render a header/icon close button.');
      }
    });

    var overflow = document.documentElement.scrollWidth - window.innerWidth;
    if (overflow > 2) {
      issues.push('Horizontal viewport overflow: +' + Math.round(overflow) + 'px');
    }
    return {ok: issues.length === 0, issues: issues};
  }

  function runDoctorIfRequested() {
    try {
      if (typeof location !== 'undefined' && /[?&]mh-doctor=1(?:&|$)/.test(location.search)) {
        var res = audit(document, {highlight: true});
        if (res.ok) {
          console.info('[Mehan Doctor] PASS — 0 compliance issues.');
        } else {
          console.warn('[Mehan Doctor] ' + res.issues.length + ' compliance issue(s):', res.issues);
        }
      }
    } catch (err) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      hydrate(document);
      runDoctorIfRequested();
    });
  } else {
    hydrate(document);
    runDoctorIfRequested();
  }

  window.MehanPortable = {
    version: '1.2.0',
    knownClasses: KNOWN_CLASSES,
    hydrate: hydrate,
    toast: window.mhToast,
    audit: audit,
  };
})();