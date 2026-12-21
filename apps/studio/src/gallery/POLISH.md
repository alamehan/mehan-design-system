# POLISH — Showcase (Studio Overview gallery)

Run with the `final-polish` skill. This file holds the Showcase's decisions; the skill holds the method. Scope: `apps/studio/src/gallery/**`, its tests (`tests/unit/gallery-*.test.ts`, `tests/e2e/gallery.spec.ts`) and [`GUIDE.md`](./GUIDE.md). The rest of the Studio is out of scope.

## Status

| Step | State | Evidence |
|---|---|---|
| 1 Inventory | done | § Inventory |
| 2 Rubric ⏸ | approved by the owner | § Words, § Rubric |
| 3 Audit ⏸ | done, findings approved by the owner | § Findings; `.showcase-audit/index.html`, `.showcase-audit/walk/` |
| 4 Fix | done | § Findings, column Status |
| 5 Guard | done | `tests/unit/gallery-polish.test.ts`; each assertion seen failing once with its rule broken |
| 6 Verify | done | `pnpm verify` passed; audit and walkthrough rerun clean |
| 7 Report ⏸ | approved by the owner; released as v1.4.0; tile and frame round (R18–R21) in v1.4.2; batch 7 (six demos, all rules unchanged) in v1.5.0; batch 8 (six demos, R22 round logged below) in v1.6.0; batch 9 (six demos, R22 round logged below) in v1.7.0 | `CLAUDE.md` › Showcase checks |

## Done when (per area)

- **Repo** — every demo file is registered and every built card has its demo; the audit and walkthrough tools live in the repository; no stray or unused art, CSS block or copy key.
- **UI** — every rule in § Rubric (UI) holds on every demo, in preview and live, light and dark, at 1366 px and 375 px, and on the band, dock and dialog.
- **UX** — every function in § Functions is reached from a fresh Overview load within its click limit; every demo's main interaction changes what it shows; nothing was removed.
- **Copy** — every string in Indonesian and English, in the words of § Words; the same spelling and number formats as the rest of the Studio.
- **Docs** — `GUIDE.md` and this file describe the Showcase as it is.
- **Handover** — not applicable: the Showcase ships inside the Studio with each release on `main`.

## How the audit is run

Both tools live in [`scripts/showcase/`](../../../../scripts/showcase) and read `STUDIO.html`, so run `pnpm studio` first. The main interaction each demo is walked with is in `scripts/showcase/steps.mjs`; the walk fails when a registered demo has none.

| Step | Command | What it does | Read |
|---|---|---|---|
| Audit | `pnpm showcase:audit` | Screenshots every surface × language × theme × size, runs the probes, writes a contact sheet | `.showcase-audit/index.html` (ignored) |
| Guard | `pnpm test:unit`, `pnpm exec playwright test tests/e2e/gallery.spec.ts` | Concept, registry, art gates; canvas fit, plate margins and full-tile edges, loops, axe | terminal |
| Walkthrough | `pnpm showcase:walk` | Walks every function and every demo's main interaction from a fresh load with real clicks; counts clicks; records video | `.showcase-audit/walk/` (ignored) |

## Inventory

### Surfaces

Sizes: desktop 1366 × 900 and phone 375 × 812. Languages: Indonesian, English. Themes: light, dark. Every surface below is audited in all eight combinations.

| # | Surface | Opened by |
|---|---|---|
| S1 | Showcase band (two moving rows of preview cards) | Overview page, fresh load |
| S2 | Dock: collection selector, previous / next, pause / play, mood selector, Download kit | below the band |
| S3 | Motion settings popover (speed, hover, direction, card motion, reset) | dock › settings button |
| S4 | Demo dialog: title, subtitle, live stage, reset, previous / next demo, close | a card |
| S5 | Components popover → catalog specimen hand-off | dialog › Components |
| S6 | Build it with AI popover (download kit, copy prompt, illustration note) | dialog › Build it with AI |
| S7 | Every demo preview (inert, looping) | S1 |
| S8 | Every live demo and its states (each state its main interaction reaches) | S4 |
| S9 | Non-UI: `GUIDE.md`, `POLISH.md`, `concepts.ts`, `registry.ts`, `art.tsx`, `gallery.css`, the gallery tests | repository |

The demo list is `GALLERY_DEMO_MODULES` in [`registry.ts`](./registry.ts); the registry gate already fails when a built card has no demo or a demo no card, so the inventory of S7 and S8 cannot drift.

### Functions

| # | Function | Its one place | Fresh path | Clicks |
|---|---|---|---|---|
| U1 | Watch example screens | S1 | load Overview | 0 |
| U2 | Pause or play the band | S2 | pause button | 1 |
| U3 | Step the band back or forward | S2 | previous / next | 1 |
| U4 | Show one collection | S2 | collection selector › collection | 2 |
| U5 | Change how the band moves | S3 | settings › a control | 2 |
| U6 | Reset motion settings | S3 | settings › change one › Restore defaults (off until something changed) | 3 |
| U7 | Apply a mood to the whole Studio | S2 | mood selector › mood | 2 |
| U8 | Download the kit | S2 | Download kit | 1 |
| U9 | Try a demo live | S4 | a card | 1 |
| U10 | Start a demo over | S4 | card › Reset demo | 2 |
| U11 | Go to the previous or next demo | S4 | card › previous / next | 2 |
| U12 | See a demo's components and open one in the catalog | S5 | card › Components › a component | 3 |
| U13 | Build a demo with AI | S6 | card › Build it with AI › Copy prompt | 3 |
| U14 | Close the demo | S4 | card › close (or Esc) | 2 |
| U15 | Move through the band by keyboard | S1 | Tab to a card, ← / → | 0 clicks |

## Words

The owner's terms. Retired words must not appear in the product, the code comments or the documents.

| Owner's term (EN) | Indonesian | Retired | Where it applies |
|---|---|---|---|
| Showcase | Showcase | showcase GPT, GPT gallery, draft gallery | the feature, in code and documents |
| example screen | contoh layar | sample, mockup | what a card shows, in the UI |
| demo | demo | widget, snippet | one interactive example |
| collection | koleksi | category, group | the ten themed sets |
| mood | suasana | preset, skin | a Studio-wide theme from the dock |
| kit | kit | bundle, package | the downloadable Mehan kit |
| color | warna | colour | US spelling, as everywhere else in the Studio |

## Rubric

| # | Area | Rule | Why | Guard | Exceptions |
|---|---|---|---|---|---|
| R1 | Repo | The audit and walkthrough tools live in the repository with package scripts; their output folder is ignored | The method's evidence is lost with scratch scripts | file + script exist; `.gitignore` | — |
| R2 | Repo | No unused art component, CSS block or copy key under `gallery/` | Dead parts drift and mislead | unit test: every `.mh-demo-*` class in `gallery.css` is used by a source file, every `art.tsx` export is imported | shared helpers named in the test |
| R3 | UI | Every demo title is `<Heading level={2} accessibilityLevel={3} weight="bold">` | The same thing looks the same; `GUIDE.md` already says so | unit test over `demos/*.tsx` | a display-size price or figure that is not the title (named in the test) |
| R4 | UI | A slider that shows its value uses the Slider's own `valueDisplay="text"` with `formatValue`; a hand-made value next to it is not allowed | One value pattern; the kit's own display stays accessible | unit test: a `valueDisplay="none"` slider is listed as an exception | sliders whose value is drawn by the scene (named in the test) |
| R5 | UI | Every control is a kit component in its own variant; interface colors, radii and shadows are tokens; literal colors only inside illustration | The Showcase must not pretend | Doctor + art gate + manual read of the contact sheet | illustrations (`GUIDE.md` › Illustrations) |
| R6 | UI | A status means the same badge everywhere: success = done, connected, or a positive change or reading; info = waiting or scheduled; warning = needs attention; neutral = a plain label or a count | Color must carry meaning | audit probe over every live state | — |
| R7 | UI | Each demo fits the 440 × 300 canvas and the 375 px dialog; nothing cut, nothing overlapping a control | Broken previews are the first thing visitors see | e2e `previewOverflow` (existing) + contact sheet | — |
| R8 | UI | Loops animate HTML elements only, with `transform` and `opacity`, seamless | Smooth, cheap motion | unit loop gate + e2e `nonHtmlTargets` (existing) | — |
| R9 | Copy | Every visible string exists in Indonesian and English, in § Words | Both languages are first-class | audit probe: no English-only text in the Indonesian pass | brand-free proper nouns (people, places, `Crewline`) |
| R10 | Copy | US English spelling, as in the rest of the Studio (`color`, not `colour`) | One voice per language | unit test denylist over `gallery/**` | — |
| R11 | Copy | Fictional names and data only; no real brand or company | Honest examples, no implied endorsement | unit test denylist of well-known brands | real places used as scenery |
| R12 | Copy | Numbers, money, dates and times follow the language: Indonesian `id-ID` (Rp, decimal comma, `13.00`), English `en-US` ($, decimal point, `13:00`) | Same format as the Studio | audit probe on every live state | — |
| R13 | Copy | Titles of one to four words; buttons are a verb, or verb + object when space allows | Short, scannable cards | contact sheet read | — |
| R14 | UX | Every demo's main interaction changes what it shows, and Reset demo returns it to its first state | One clear interaction is the point of a demo | walkthrough over every demo | — |
| R15 | UX | Every function in § Functions is reached from a fresh load within its click limit | A function a new user cannot find does not exist | walkthrough | — |
| R16 | UX | Sound and timers run only in the live dialog and stop when it closes or resets | The band must stay quiet and cheap | walkthrough asserts no running audio or timer after close | — |
| R17 | Docs | `GUIDE.md` states every rule above that a demo author must follow, and the audit commands | The guide is how the next demo is built right | manual, at each report | — |
| R18 | UI | A tile is a flat backdrop at the page radius with no outline or lip; only the card on it is raised, and the tile's corner is larger than the card's | A tile styled as a control reads as a box in a box, with clashing corners | one rule in `gallery.css` for every tile; manual, at each report | a soft shadow on hover |
| R19 | UI | Every approved or built demo declares `frame`: `plate` (one component, card on the backdrop) or `full` (a whole screen or its own background, edge to edge); never in between. In both, no text or control sits within 24 canvas units of a tile edge | A card or a label almost touching the tile edge looks cramped and unfinished | unit test: `frame` required from `approved` on; e2e over every demo at 1366 and 1024 px: plate margin ≥ 24 units on every side, text and controls ≥ 24 units from every edge, full screens reach every edge with no empty strip | pictures, photos and scenery reach the edge |
| R20 | UI | Full-tile screens are 20–35 percent of built demos and never sit side by side in a row | Variety without losing the calm backdrops | unit test: share bounds; `arrangeDemos` hard rule and `arrangementViolations` | — |
| R21 | UI | The hover label never covers a plate card's content; on a full screen it sits on a soft scrim | The label names the demo; it must not hide it | e2e: label top below the lowest drawn content of every plate card at 1366 and 1024 px | full screens (scrim) |
| R22 | UI | Every new batch gets at least one polish round before the owner sees it: each demo photographed at 2x in light and dark, before and after its main interaction (`pnpm showcase:shot`), judged against the reference demos, its shortfalls listed and fixed, then photographed again | Batch 7 passed every gate yet looked unfinished: plain-block art, a shoe that did not read as a shoe, a cramped palette | manual, by whoever builds the batch; the round is logged under Findings | — |

## Findings (latest audit)

Audit of 2026-12-18, rerun after the fixes: 8 combinations (Indonesian and English × light and dark × 1366 and 375 px) × 37 demos, before and after each main interaction: 0 console errors, 0 content cut off at the canvas edge. Walkthrough: 15 of 15 functions reached within their click limit; 37 of 37 demos change on their main interaction, come back on Reset demo and leave no sound playing.

| # | Rule | Surface | Evidence | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F1 | R12 | change-a-boarding-seat (ID) | departure time reads `08:15` | cosmetic | `08.15` in Indonesian, `08:15` in English | fixed |
| F2 | R10 | 7 demos, `concepts.ts`, comments, `GUIDE.md` | visible: Light colour, Surface colour, Accent colour, Colour palette, Palette colours, Pattern colours, Save to favourites, Remove from favourites; also "colour" and "centre" in comments and names | cosmetic | US spelling everywhere under `gallery/` | fixed; also neighbour, per cent and synthesised |
| F3 | R3 | 8 demo titles | missing `weight="bold"`: adjust-smart-blinds, leave-approvals, plan-a-car-charge, project-setup (created state); `level={3}`: pendant-light, sales-analytics, star-trail | cosmetic | the one title pattern | fixed |
| F4 | R4 | ambient-mixer, mix-a-gradient, play-a-mini-synth, program-a-drum-loop | value drawn by hand beside the slider (`70%`, `124°`, `60%` or Muted, `108 bpm`) | cosmetic | `valueDisplay="text"` with `formatValue` | fixed |
| F5 | R6 | set-notification-channels | the count "2 aktif" is an `info` badge; info means waiting or scheduled | cosmetic | `neutral` | fixed |
| F6 | R6 | rule wording | trend badges (`+10%`, `12,4%`) and the solar reading are `success`, which the rule does not name | — | widen the rule: success = done, connected, or a positive change or reading | accepted by the owner: R6 widened |
| F7 | R9 | 17 demos | text identical in both languages: proper names (Skylane, Pine House, Crewline, Andi Saputra, Jakarta, Denpasar), product terms (Editor, Email, Auto, Linear, Zoom, Audio, Volume, Tempo, Serif, Sans, Mono, Kick, Snare, Hat, GMT+7), drink and palette names, "Gate" on the boarding pass, file names `Research.pdf`, `Proposal.pdf`, `Guide.pdf` | — | accept names and terms as probe exceptions; keep "Gate" (Indonesian boarding passes use it); translate the file names in Indonesian (`Riset.pdf`, `Proposal.pdf`, `Panduan.pdf`) | accepted by the owner: names and terms are probe exceptions; Indonesian file names translated |
| F8 | R12 | run-a-focus-timer | the countdown reads `17:42` in both languages | — | accept: a duration in minutes and seconds uses a colon in Indonesian too; encode in the probe | accepted by the owner: probe exception |
| F9 | R2 | `tests/e2e/gallery.spec.ts` | `previewOverflow` still skips `.mh-demo-lamp`, a class removed in batch 6 | cosmetic | drop the stale exception | fixed |
| F10 | R17 | `GUIDE.md` | does not state R4, R6, R10, R12 or the audit and walkthrough commands | confuses | add them | fixed |
| F11 | R2–R4, R10–R11 | guards | R3, R4, R10, R11 and the unused-class check exist only in this audit, not in `pnpm test:unit` | — | add a unit test per rule (Step 5) | fixed: R1, R2, R3, R4, R10, R11 |
| F12 | R12 | book-a-cabin (ID) | the guest rating reads `4.9`; the kit's `Rating` prints its readout with `toFixed` in every language (`packages/astryx/src/components/Rating/Rating.tsx`) | cosmetic | a kit change, outside the Showcase: let `Rating` format its readout by language, as `Slider` does with `formatValue` | fixed, approved by the owner: `Rating` takes `formatValue`; the cabin reads `4,9` |

### Tile and frame round (v1.4.2)

Audit of 2026-12-19: 37 demos × light and dark, measured on the live Studio, after the owner compared the band with the earlier draft.

| # | Rule | Surface | Evidence | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F13 | R18 | every tile | tiles used the raised control shadow (hairline + bottom lip) at radius 16, under cards scaled to about 20 | confuses | flat plate at `--radius-page`, soft shadow on hover only | fixed |
| F14 | R19 | 8 demos | 3–17 canvas units to the tile's top and bottom edges: track-weekly-runs, sales-analytics, leave-approvals, set-a-room-temperature, shape-an-easing-curve, balance-home-energy, wallpaper-studio, adjust-smart-blinds | confuses | six became `full`; set-a-room-temperature (mode and status share a row) and adjust-smart-blinds (a wider window) trimmed to fit a plate | fixed |
| F15 | R19 | 5 demos | full-bleed screens existed by accident, with nothing recording the choice | — | `frame` on every approved and built card | fixed |
| F16 | — | ambient-mixer | the rain was one 17 × 60 px tile of two streaks, repeated and moved together, so it read as a grid | confuses | three depths of seeded drops with fading tails, each falling at its own speed | fixed |
| F17 | — | leave-approvals (dark) | the noon skyline banner stayed bright on a dark card | confuses | dusk look under `[data-theme='dark']` | fixed |
| F18 | R21 | band hover label | covered the bottom of cards that sat close to the edge | cosmetic | a slimmer, lower label; a scrim on full screens | fixed |
| F19 | R19 | leave-approvals (owner, ss-3) | as a full screen, the centered card left an empty white strip above the banner | confuses | the banner grows to the top edge; e2e fails on an empty strip | fixed |
| F20 | R19 | 11 full screens (owner) | text and controls 11–32 units from the tile edge, tightest in shape-an-easing-curve, wallpaper-studio and book-a-cabin | confuses | shared `--mh-full-inset-y` / `-x` (28 / 32 units); the curve plot is wider and shorter, the timer and energy rows a little tighter; e2e fails below 24 units | fixed |

Probe exceptions already written into the probes: text inside `code` (CSS values, hex codes) is not checked for language or format; an English price (`$4.75`) is not read as a time.

### Batch 7 polish round (v1.5.0)

The owner's review found the first build unfinished although every gate passed; this round started R22.

| # | Rule | Surface | Finding | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F21 | R22 | sneaker-designer | the shoe read as a slipper; the heel view as a helmet | confuses | a running shoe with collar, tongue, eyelets, crossing laces, overlays, foam midsole and treaded outsole; a real heel view | fixed |
| F22 | R22 | sunset-viewpoints | plain rectangles for a city; clouds over the title; a sun reflection while the sun was hidden | confuses | layered skyline with haze, lit windows, varied crowns, rim light and water; clouds clear of the title; reflection only in view | fixed |
| F23 | R22 | check-a-color-pair | the palette was cramped and unlabeled | confuses | labeled Text and Background rows with room between swatches; the ratio moved beside the badge | fixed |
| F24 | R22 | carry-on-packer | packed items were colored boxes | confuses | a sweater, shoes, wash bag, book, jacket and camera case, in a suitcase with handle, zip and corner guards | fixed |
| F25 | R22 | bakery-rewards | flat strip with crude stamps; "Redeem 0 stamps" with nothing chosen | cosmetic | scalloped card, inked croissant stamps, punched holes; "Choose a reward" | fixed |
| F26 | R22 | pancake-recipe | a ridged stack; the title wrapped and the badge was cut | cosmetic | fluffy layers with syrup, butter, berries and a measuring cup; a one-word title | fixed |

### Batch 8 polish round (v1.6.0)

The first R22 round run before the owner's review, on the six new demos photographed at 2x in both languages and themes.

| # | Rule | Surface | Finding | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F27 | R22 | follow-a-design-token | reassigning the alias left the button and switch blue: the kit paints primary fills from its gradient, not the accent alone | blocks | the preview scopes the accent and its gradient and shadow, so the real components change while the gallery theme stays | fixed |
| F28 | R19 | read-an-analog-clock, build-the-same-fraction | plate cards 17 units from the tile edge | confuses | a counter badge beside the title; the fraction control on one line | fixed |
| F29 | R19 | inspect-a-build-waterfall | two metric cards pushed the title and axis within 14 units of the edge | confuses | one metric card beside the timeline, its caption giving the one-by-one total | fixed |
| F30 | R22 | split-a-beam-of-light | an empty wall and a flat prism; the color list overflowed the tile | confuses | pegboard, a shelf of glassware, a bench lip and ruler, a prism with depth; the color choice became swatches | fixed |
| F31 | R22 | read-an-analog-clock | a hard grey shadow polygon; glare over 11 and 12 | cosmetic | a soft round shadow; the glare kept on the rim | fixed |
| F32 | R22 | build-the-same-fraction | pulp drawn as diagonal streaks; a floating blob of peel | cosmetic | vesicles fanning out from the core in each wedge; a mint sprig on the rim | fixed |
| F33 | R22 | see-a-table-join | ID tokens cut to "A.." in the joined table | cosmetic | a wider ID column | fixed |
| F34 | R19 | book-a-cabin | in the Velvet Crimson mood (14.5 px type, serif titles) the booking sheet ran 4 units past the tile; found once the new demos moved it into view during the mood check | confuses | a cover 6 units shorter, so the sheet fits every mood | fixed |
| F35 | R14 | star-trail, first demo the walk opens | Reset was reported as failing: running loops made the same state draw its text slightly differently between two pictures | confuses | `pnpm showcase:walk` judges each demo with reduced motion, so it compares state, not motion | fixed |

### Batch 9 polish round (v1.7.0)

Two R22 rounds before the owner's review, on the six new demos photographed at 2x in both languages and themes, plus their state after the main interaction.

| # | Rule | Surface | Finding | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F36 | R19 | choose-a-metro-transfer | a destination radio row above three described route radios pushed the card past the top of the tile | blocks | destination as a segmented control, routes as three choice tiles, one summary row of minutes and badges | fixed |
| F37 | R7 | choose-a-metro-transfer | "Dermaga" ran out of its radio; in Indonesian "Tercepat" and the minutes were cut | confuses | shorter labels ("Cepat", "Tangga"), minutes kept on one line, a narrower map | fixed |
| F38 | R22 | choose-a-metro-transfer | a bare map: dots without names, no sense of place | cosmetic | the start and destination named, a park with trees, a pier and a line legend | fixed |
| F39 | R22 | split-a-dinner-bill | the three diners were grey initials, hard to tell apart in the toggles | cosmetic | a small drawn portrait per diner, used in the toggles and the shares | fixed |
| F40 | R22 | inspect-a-trail-profile | a plain sky and a mist too faint to see; in dark mode the mist glared | cosmetic | a low sun and pines on the ridge; a denser mist, dimmed in dark mode | fixed |
| F41 | R7 | inspect-a-trail-profile | in English the title wrapped and "Go to climb" was cut | confuses | "Next climb", the title kept on one line, a narrower metric column | fixed |
| F42 | R12 | weigh-a-refill | the scoop read "0g" | cosmetic | a space before the unit | fixed |
| F43 | R19 | weigh-a-refill | the frame gate found the card 22 units from the top and bottom of the tile | confuses | a smaller scale drawing and tighter rows | fixed |
| F44 | R14 | weave-a-tile-pattern | once in three walks Reset was reported as failing: a one-pixel seam between two tiles came and went, because a tile's one-unit overlap pointed the wrong way once the tile was turned | cosmetic | each tile's background reaches one unit past every edge, so turned neighbors still overlap | fixed |

### Remaster polish round

The full audit showed no overflow, number format issues, failed steps or console errors. The walkthrough passed for every gallery function and demo, including reset. The R9 cross-language report retains proper names, granola, build and SQL terminology, and literal design token identifiers. These refer to the same people, products, operations and values in both languages. The audit rules are unchanged.

| # | Rule | Surface | Finding | Fix |
|---|---|---|---|---|
| F45 | R22 | follow-a-design-token | The dependency chain had no design to preview. | A balloon over Dieng shares the accent with the controls. Turning sync off holds its fabric color for comparison. |
| F46 | R7 | follow-a-design-token | The Indonesian switch wrapped and the save label was clipped. | Shortened the switch label and removed the redundant check icon. |
| F47 | R14 | follow-a-design-token | Save did nothing. | Saving marks the local preview saved. Editing a color or changing sync returns it to draft. |
| F48 | R22 | see-a-table-join | Duplicate lists obscured the missing match. | The spines pair titles with author IDs. Wulan's library card appears with her null row under left join. |
| F49 | R7 | see-a-table-join | Touch mode widened the table by 24 units and clipped the last caption. | Sized the three columns explicitly, used text IDs and gave the unmatched author the space of the fourth row. |
| F50 | R22 | see-a-table-join | Changing joins moved the controls and the dim window still looked like daytime. | Anchored the controls and gave the window a moonlit sky. |
| F51 | R22 | check-a-color-pair | The specimen gave no reason to read the text. | A hanging florist sign shows opening hours. The storefront dims at dusk while the tested colors stay exact. |
| F52 | R14 | check-a-color-pair | Strengthening the ink cleared the selected swatch and left a disabled action. | Show the adjusted shade on the selected swatch and offer Restore color. |
| F53 | R21 | check-a-color-pair | The hover label overlapped the storefront at 1024 px. | Inset the illustration inside the card and align the sign with the shorter awning. |
| F54 | R22 | split-a-dinner-bill | The item list lacked a dinner scene and the third glass disappeared off the table. | Arrange the rice, satay and a cluster of drinks above the check, one glass per person sharing the juice. |
| F55 | R21 | split-a-dinner-bill | Taller touch controls clipped the total. | Reclaim the space between sections on coarse pointers while keeping the full frame insets. |
| F56 | R22 | bakery-rewards | The single row of stamps had little bakery character. | Pair a pastry ticket with a glazed croissant and a latte, dimming the breakfast counter at dusk. |
| F57 | R21 | bakery-rewards | The handle covered the fourth stamp, the pastry tip was cropped and white punches blended into the ticket. | Tilt the stamp off the paper, rotate the pastry into view and tint punched holes like the counter. |
| F58 | R22 | apply-a-market-offer | The receipt gave little sense of what was being bought or saved. | Stack Bukit coffee pouches at a farm stand and show the actual discount on a swinging price tag. |
| F59 | R7 | apply-a-market-offer | The unit wrapped by itself on touch screens and the cap pushed the summary down. | Shorten the English product label and show the cap in place of the savings label. Inset the scene to clear the hover caption. |
| F60 | R22 | inspect-a-build-waterfall | A small chart lacked a visual focus and step durations. | Launch a rocket through the clouds as the cache shortens the build. Widen the timeline and list each duration. |
| F61 | R7 | inspect-a-build-waterfall | A star touched the savings badge at touch sizes. | Move it below the readout and extend the scan across the wider compile bar. |
| F62 | R22 | choose-a-metro-transfer | Small stops and floating blocks hid the destination. | Draw a market, park and harbor across the card. Show stairs or an elevator at the interchange. |
| F63 | R7 | choose-a-metro-transfer | The boat sat behind a name and the train obscured its first stop. | Move the sailboat offshore and keep the train between the station and the line A marker. Add letters to the active lines. |
| F64 | R22 | weigh-a-refill | The isolated scale omitted the unit price and the shop setting. | Frame it with grain dispensers, mint and sunlight. Show the price per 100 g and put the live weight on the jar. |
| F65 | R7 | weigh-a-refill | Touch controls pushed the payment below the frame. | Stack the slider above compact summaries for jar weight, net weight and amount due. Inset the thumb at both endpoints. |
| F66 | R22 | pancake-recipe | The picture always showed five pancakes and a cup. | Scale the actual stack with servings, frame it against a lake and swap utensils with the measure. Lift the handle away from the edge. |
| F67 | R14 | pancake-recipe | Rounding to eighths made one serving of sugar read four times too high. | Keep sixteenths and thirty-seconds exact so each cup quantity equals its tablespoon equivalent. |
| F68 | R22 | carry-on-packer | The flat suitcase obscured which spaces conflicted. | Set a quilted case on a pool deck, give each object a distinct material and hatch only the shared cells. |
| F69 | R7 | carry-on-packer | The Indonesian title wrapped and pushed Undo off the phone card. | Give the text more space on touch screens. Shorten the instruction and keep the footer in view. |
| F70 | R22 | sunset-viewpoints | The skyline and the water never changed color with the hour. | Follow the sun with the light on the bay, add a sail, clock tower and hillside, and distinguish sunset from an obstruction. |
| F71 | R7 | sunset-viewpoints | The sun crossed the time range on touch screens. | Place the time label beside the slider to give the sky more height and shade the text at dusk. |
| F72 | R22 | read-an-analog-clock | The clock floated on a white card. | Hang it over a shelf of books with warm sunlight and a brass pendulum. |
| F73 | R7 | read-an-analog-clock | A decorative second hand competed with the minute hand, which obscured each numeral. | Remove the third hand, shorten the hour hand and put a red pointer beyond the numbers. |
| F74 | R22 | build-the-same-fraction | The fruit floated and pale wedges looked nearly filled. | Set the citrus on a sunlit board with rind shadows. Reserve juice and highlights for filled wedges. |
| F75 | R14 | build-the-same-fraction | Partial wedge counts could disagree with the number of bright wedges. | Use whole wedges and keep the reduced fraction visible for every matching pair. |
| F76 | R7 | read-an-analog-clock | At 1024 px the hover caption touched the classroom shelf in the clock demo. | Raise the books and leave an unobstructed wood fascia below them. |
| F77 | R22 | sneaker-designer | The sample shoe looked pasted onto the controls and the heel lacked detail. | Add studio shadows, a matching podium, mesh, stitching, an engraved tread and a shared geometric mark. |
| F78 | R22 | split-a-beam-of-light | The prism floated and its chosen ray was difficult to trace. | Set the glass in a graduated mount, keep the lamp white and mark the selected ray at its landing point. Fix the fluid outside the flask. |
| F79 | R7 | inspect-a-trail-profile | The profile shrank when a four-digit elevation wrapped its unit. | Move meters into the metric label and reserve space at the ends for the position marker. |
| F80 | R22 | inspect-a-trail-profile | The ridge obscured the landscape and a malformed path hid the pennant. | Add forest layers, a refuge and a position flag that turns toward the track at the summit. |
| F81 | R22 | pick-a-ferry-crossing | The same pre-dawn scene appeared for all departures. | Change the sky, reflections and lighthouse beam with the sailing. Add a village and railings to the harbor. |
| F82 | R7 | pick-a-ferry-crossing | The arrival competed with the return count and the list repeated the same long phrases. | Place arrival and minimum stay on the shaded sky. Pair each return time with its stay and a concise explanation. |
| F83 | R7 | star-trail | The Indonesian link and hide-hint labels could end in an ellipsis in the fixed-width controls. | Shorten both labels and keep the lightbulb only on the action that reveals the hint. |

### Batch 10 polish round (draft for v1.9.0)

Six `plate` demos (`3 play + 3 dev`), bringing the Showcase from 55 to 61 built demos (`19/61 = 31.1%` full-tile, `play 6/10`, `dev 7/10`) and unlocking 9 unused catalog components (`clickable-card`, `status-dot`, `stepper`, `collapsible`, `citation`, `tree-list`, `breadcrumbs`, `code-block`, `inline-confirm`; unused count `108 → 99`). Photographed at 2x in light and dark, before and after each main interaction, plus Indonesian spot checks for the longest labels.

| # | Rule | Surface | Finding | Fix | Status |
|---|---|---|---|---|---|
| F84 | R14 | light-the-bulb, order-a-life-cycle, reveal-a-fossil | `ClickableCard`'s visually-hidden `<button>` sat behind SVG children, intercepting real clicks; default card padding shrank circuit tiles and sand patches. | Expanded the accessible `<button>` across each tile (`pointer-events: none` on artwork) and zeroed tile padding. | fixed |
| F85 | R22 | light-the-bulb | Copper rails met tile bays slightly off center and the `+3V` silkscreen sat beneath the vertical return rail. | Aligned rails to `(61,51)` and `(165,51)`, added gold contact pads, moved `+3V` and `LAMP` clear of rails, and framed the PCB inside the card. | fixed |
| F86 | R22 | order-a-life-cycle | Flat backgrounds and a floating pot weakened the greenhouse scene. | Added sunbeams, soil strata, rimmed terracotta pot with root tendrils, veined leaves, layered petals, and glossy fruit shading. | fixed |
| F87 | R7 | reveal-a-fossil | Badge truncated (`2...` / `6...`), `<Citation>` truncated (`Coastal Mus...`), and straight lines protruded from the spiral shell. | Widened right column (`186px` slab), shortened heading/citation (`Fossil` / `Field guide`), built a closed logarithmic ammonite shell with clipped curved septa, and scaled it clear of all four slab edges. | fixed |
| F88 | R22 | explore-a-data-object, resolve-a-text-conflict | Pulse dot sat next to `Copy path`; conflict dot stayed blue during an active conflict. | Moved the pulse dot into the breadcrumb well; matched the conflict dot semantically (`warning` → `info` → `success`). | fixed |
| F89 | R21 | light-the-bulb, order-a-life-cycle, stage-a-release | At `1024px`, the hover label touched the lowest content inside `248px` plate cards. | Raised bottom clearance (`226 × 210` framed PCB; `padding-bottom: 26px` on `order-a-life-cycle` and `stage-a-release`). | fixed |
| F90 | R15 | `scripts/showcase/walk.mjs` (U12) | Re-arranging 61 demos placed `review-cloud-storage` at slot `1/61`, so U12's unscoped `listitem` selector clicked a demo list row instead of the Components popover token. | Scoped U12 to `.mh-gallery-tokens`. | fixed |

### Batch 11 (Packs A & B · 10 demos)

Ten demos (`7 plate + 3 full`: `fold-a-field-guide`, `where-readers-go`, `build-an-isometric-room`, `reconcile-the-shelf`, `complete-a-reflection`, `make-a-festival-pass`, `read-the-harbor-wind`, `separate-the-ink-layers`, `tailor-a-jacket`, `build-a-sentence`), bringing the Showcase from 61 to 71 built demos (`22/71 = 31.0%` full-tile; unused catalog specimens `99 → 92`). Verified across `20` 2x light & dark shots plus `10` Indonesian desktop renders, `8/8` `showcase:audit` combinations (`0` console errors), `10/10` `showcase:walk` interactions, and `9/9` `gallery.spec.ts` E2E checks with `0` visual or geometric findings.

### Batch 12 (Packs C & D · 10 demos)

Ten demos (`7 plate + 3 full`: `find-a-studio-companion`, `track-a-chart-climb`, `set-a-cleaning-zone`, `unlock-a-production-run`, `compare-orbital-periods`, `book-a-bike-repair`, `explore-the-lunch-rush`, `shelter-the-patio`, `collect-city-memories`, `rebuild-a-sailboat`), bringing the Showcase from 71 to 81 built demos (`25/81 = 30.9%` full-tile; unused catalog specimens `92 → 90`). Verified across `20` `EN Light` and `ID Dark` renders, `8/8` `showcase:audit` combinations (`0` console errors), `10/10` `showcase:walk` interactions, and `9/9` `gallery.spec.ts` E2E checks with `0` visual or geometric findings.

### Batch 13 (Packs E, F, G & H · Final 19 demos → `100/100` complete)

Nineteen demos (`12 plate + 7 full`: `trade-a-shift`, `plan-a-climbing-sequence`, `set-a-guest-access-window`, `make-a-connection`, `test-a-responsive-component`, `find-the-blocker`, `sequence-a-vinyl-side`, `organize-the-fridge`, `find-a-bike-return-dock`, `align-a-tiny-icon`, `prepare-a-safe-preview`, `animate-a-paper-bird`, `fill-a-lunch-box`, `choose-a-train-carriage`, `rehearse-a-failed-save`, `find-overlap-across-cities`, `cut-shapes-from-shapes`, `exchange-a-size`, `count-foreign-change`), completing all 100 planned Showcase concepts (`10/10` across all 10 collections; `32/100 = 32.0%` full-tile; unused catalog specimens `90 → 89`). Verified across `38` `EN Light` & `ID Dark` renders, `11` post-interaction renders, `4` `375px` Indonesian mobile renders, `8/8` `showcase:audit` combinations (`100` demos, `0` console errors), `19/19` `showcase:walk` interactions, and full `pnpm verify`.

| # | Rule | Surface | Finding | Fix | Status |
|---|---|---|---|---|---|
| F91 | R22 | fill-a-lunch-box | Two rotated rice grain ellipses slightly crossed the left edge of the rounded rice well. | Clipped the rice grain group to the rounded rice-well silhouette via a `useId()` `<clipPath>`. | fixed |
| F92 | R7 | sequence-a-vinyl-side | Track duration (`8 min`) sat `1px` from the right pill edge when a track row was active/focused. | Added `padding-inline: 4px 8px` on `.mh-demo-groove-row`. | fixed |
