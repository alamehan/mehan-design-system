# Showcase remaster: handoff

**For the agent that picks this up.** The owner wants the 18 Showcase demos of batches 7 to 9 (v1.5.0 to v1.7.0) brought up to the level of the reference demos. They pass every gate, but they look plain beside the references. Your job is the creative part: new illustrations, pictures, composition, layout, type and motion. The foundation stays as it is. When the owner types **"lanjut"** (continue), read this file, find the first row in [Status](#status) that is not `done`, and carry on from there.

Talk to the owner in Indonesian, short and concrete, with a recommendation whenever you ask something. Write code, comments, commits and documents in English.

## 1 · Read first

1. This file, all of it.
2. [`GUIDE.md`](./GUIDE.md): how a demo is built, the frames (`plate` or `full`), the illustration rules and the quality rubric.
3. [`POLISH.md`](./POLISH.md): the rubric R1 to R22, the words in both languages and every finding so far (F1 to F44).
4. The three reference demos, in code and on screen: [`demos/bookACabin.tsx`](./demos/bookACabin.tsx) (Lembang Cabin, a photo), [`demos/leaveApprovals.tsx`](./demos/leaveApprovals.tsx) (Crewline, a layered city) and [`demos/ambientMixer.tsx`](./demos/ambientMixer.tsx) (Rain in Jakarta, a night photo with rain).
5. Two good demos from the same batches, to see the kit used well: [`demos/inspectATrailProfile.tsx`](./demos/inspectATrailProfile.tsx) and [`demos/pickAFerryCrossing.tsx`](./demos/pickAFerryCrossing.tsx).

## 2 · The bar

The owner judges at a glance, in the moving band, at thumbnail size. A demo reaches the bar when all of these hold:

- **The picture leads.** A scene, object or photo fills roughly 40 to 60 percent of the card and reads as its subject from across the room: the cabin, the city, the rain.
- **Depth.** Far, middle and near layers; one light source with shade, highlights and soft shadows; gradients instead of flat fills; a few small, true details (a lamp on a pier, a stamp's ink, a crease in a receipt).
- **A real moment.** Concrete fictional places, people and things ("Lembang Cabin, Bandung", "Hello, Nadia"), never a generic form with a title.
- **One clear action.** One obvious control changes what the picture shows; the rest is quiet.
- **Alive at rest.** One or two gentle loops that a visitor notices without being distracted.
- **A dusk look in dark mode.** Bright art gets an evening version; nothing glows as a light block on a dark card.
- **Calm interface.** Few words, generous spacing, nothing cramped, nothing truncated, in both languages.

Before you call a demo done, put its 2x shots beside the three references and ask honestly whether a visitor would stop at it. If not, it is not done.

## 3 · What is yours to change (creative freedom)

- **Illustrations:** redraw any of them from scratch as inline SVG elements or CSS shapes, in any style that reaches the bar. Literal colors are allowed inside art.
- **Pictures:** a photograph or rendered image may replace or join vector art, as a WebP file in [`assets/`](./assets), imported like `cabin.webp`. Limits (gate): each file at most 320 KB, all files together at most 768 KB; about 105 KB are used today, so roughly 660 KB are left for all 18 demos. Use only images you made or generated for this purpose: no stock or web images, no real brands, logos, landmarks with trademarks, or real people.
- **Composition and layout:** move, resize and regroup everything inside the 440 × 300 canvas; switch a demo between `plate` and `full` (see the limits in §4).
- **Story and copy:** a new scenario, title, names and fictional data, in Indonesian and English. Keep the concept card in [`concepts.ts`](./concepts.ts) in step (title, `motif`, `lead`, `tone`, `hue`, `frame`, preview, interaction, loop).
- **Components:** any `@astryxdesign/core` or `@mehan/astryx` components, in any of their own variants and sizes.
- **Type:** the kit's `Heading` and `Text` sizes and weights. Font families come from the Studio's moods; do not add font files.
- **Motion:** new loops on HTML elements, within the loop rules in §4.
- **The main interaction:** improve or replace it, as long as one clear action still changes the screen. Update its entry in [`scripts/showcase/steps.mjs`](../../../../scripts/showcase/steps.mjs).

## 4 · What stays fixed (the foundation)

The gates enforce most of this; `pnpm verify` fails when you break it. **Never weaken a gate, a threshold or a test to make a demo pass.** If a gate blocks a good idea, stop and ask the owner.

- **Scope.** Change only `apps/studio/src/gallery/` (the 18 demo files, `gallery.css`, `concepts.ts`, `assets/`, `POLISH.md`, this file) and their entries in `scripts/showcase/steps.mjs`. Do not touch `packages/`, the theme (`createMehanTheme.ts`), other Studio pages, the band engine (`GalleryBand.tsx`, `motion.ts`, `conceptRules.ts`, `registry.ts` beyond imports) or the 37 other demos.
- **Ids stay.** Keep each demo's `id`, file name and export name, so links, steps and tests keep working.
- **Kit controls only.** Every button, field, slider, toggle, tab and list is a real kit component in its own variant. Never a raw `<button>`, `<input>`, `<select>` or `<table>`, never a control restyled to match the art, never a card surface drawn with your own background and shadow (use `DemoCard`). Interface colors, radii and shadows come from tokens; only art uses literal colors.
- **Title pattern.** A demo title is exactly `<Heading level={2} accessibilityLevel={3} weight="bold">`, with no `className` (R3).
- **Canvas and frame.** Fixed 440 × 300. A `plate` card keeps at least 24 units to every tile edge; a `full` screen reaches every edge and pads content by 28 (top and bottom) and 32 (sides). No text or control within 24 units of a tile edge in either frame. Between 20 and 35 percent of built demos are `full`: today 18 of 55, so at most one more `full` unless another becomes `plate`.
- **Collection mix.** At most 20 percent of all 100 cards are night scenes (6 today), and at least 55 percent are led by illustration (58 today, so at most three may switch from `art` to `ui`).
- **Recipe.** Each demo uses at least three catalog components, one beyond the basics (card, button, badge, text, heading, icon-button), and no two demos share the same set. `components` lists exactly what the demo renders.
- **Art safety.** No `<script>`, `foreignObject`, event attributes, `<image>` or embedded raster (`data:image/`) inside SVG, no remote URLs or `@import`. SVG ids come from `useId`, never a fixed string.
- **Loops.** On HTML elements marked `data-gallery-loop` (never on SVG children), `transform` and `opacity` only, first and last keyframe equal (a linear, transform-only loop may differ).
- **State.** One `useDemoState` object; **Reset demo** must bring back the first frame exactly.
- **Both languages.** Indonesian and English for every word; Indonesian writes `Rp 18.000`, `12,4%`, `08.15`; English writes `$5.25`, `12.4%`, `08:15`. English is US spelling. Money is rupiah in Indonesian and dollars in English.
- **Fictional only.** No real brands, companies or people.
- **Every class has CSS.** The doctor rejects any `mh-` class that `gallery.css` does not define, and the polish test rejects unused classes and art.
- **Both themes, all moods, 375 px.** The demo must fit and read in light and dark, in every Studio mood, and in the demo dialog at 375 px.

## 5 · How to work, one demo at a time

Set up once (Windows: run `pnpm verify` and the full unit suite in PowerShell, not Git Bash, whose `tar` cannot read `D:` paths):

```
git switch -c feat/showcase-remaster   # or continue it if it exists
pnpm install --frozen-lockfile
pnpm build
```

Then for each demo, in the order of the [Status](#status) table:

1. **Before.** `pnpm showcase:shot <id> <main control> -- --lang id` and again without `--lang` (English). Shots land in `.showcase-audit/shots/`.
2. **Direction.** Write the new idea in one or two lines in the Status row (`doing`): scene, light, what the action changes.
3. **Build** it in the demo file, `gallery.css` and, for a picture, `assets/`.
4. **Check quickly:** `pnpm studio`, then the shots again; `pnpm exec vitest run tests/unit/gallery-polish.test.ts tests/unit/gallery-concepts.test.ts tests/unit/gallery-registry.test.ts tests/unit/gallery-art.test.ts`; `cd apps/studio && pnpm exec tsc --noEmit -p .`.
5. **Polish round.** Read the 2x shots (light and dark, both languages, after the interaction) beside the references. List what falls short, fix it, shoot again. At least one round; keep going until nothing is left.
6. **Record.** Set the Status row to `done` with the commit, and add one line per real fix to a new "Remaster polish round" section in `POLISH.md` (F45 onward: rule, demo, what was wrong, the fix).
7. **Commit** one demo per commit: `feat(showcase): remaster <id>`. No `Co-Authored-By`, "Generated with" or any other AI attribution line; the owner is the only author.

After each group of three, run `pnpm exec playwright test tests/e2e/gallery.spec.ts` (the frame and edge checks).

## 6 · Finish and release

When every row is `done`:

1. Run everything: `pnpm verify`, `pnpm showcase:audit` (expect 0 findings and 0 console errors; read `.showcase-audit/index.html`) and `pnpm showcase:walk` (expect every demo to walk cleanly).
2. Make before and after sheets of all 18 demos and show them to the owner with a short report in Indonesian. Wait for the owner's review; iterate on it.
3. When the owner says **"rilis"**: bump the version from 1.7.0 to 1.8.0 everywhere it is written (`git grep -n "1\.7\.0" -- . ":!release" ":!STUDIO.html"`, then rebuild so `release/` and `STUDIO.html` follow), run `pnpm verify` once more, commit `feat(v1.8.0): Showcase remaster of batches 7 to 9`, and push straight to `main` (the owner's rule: no pull request). Pushing `main` deploys the Studio to GitHub Pages; check that the run succeeded.
4. Remove the "Active handoff" note at the top of [`AGENTS.md`](../../../../AGENTS.md) and set this file's Status line to finished.
5. The owner's portfolio repository (`portfolio-v5`) records each Mehan DS release in `tools/console/owner-vault/session-logs/chronicle.json` (copy the shape of the newest milestone) and `docs/STATUS.md`. If you have that repository, add the entry; if not, tell the owner it is still to be recorded.

## 7 · Out of scope unless the owner asks

- The 37 demos ported from the original draft, including the three references.
- The band's order and rhythm (the owner may later ask for a curated opening; do not start it on your own).
- New demos (batch 10 onward).

## Status

Overall: **not started.** Order: weakest first. "Today" is an honest one-line review of the current demo.

| # | Demo (`id`) | Batch | Today | Direction | Status | Commit |
|---|---|---|---|---|---|---|
| 1 | `follow-a-design-token` | 8 | Pure interface: chips, a dashed line and two buttons; nothing to look at | | todo | |
| 2 | `see-a-table-join` | 8 | Two small tables and a badge; reads like a spreadsheet, no hero | | todo | |
| 3 | `check-a-color-pair` | 7 | A swatch box and dots; no scene where the contrast matters | | todo | |
| 4 | `split-a-dinner-bill` | 9 | A list with tiny portraits; no table, food or moment | | todo | |
| 5 | `bakery-rewards` | 7 | A row of tiny stamp icons on a strip; generic loyalty card | | todo | |
| 6 | `apply-a-market-offer` | 9 | A small flat receipt beside a form | | todo | |
| 7 | `inspect-a-build-waterfall` | 8 | A competent dark chart, but generic and small type | | todo | |
| 8 | `choose-a-metro-transfer` | 9 | A schematic map with tiny labels; the city is not there | | todo | |
| 9 | `weigh-a-refill` | 9 | A clear scale, but the shop around it is missing and the panel is dense | | todo | |
| 10 | `pancake-recipe` | 7 | A small pancake stack beside a list; the breakfast table is missing | | todo | |
| 11 | `carry-on-packer` | 7 | A flat suitcase diagram with cartoon items | | todo | |
| 12 | `sunset-viewpoints` | 7 | A flat skyline; the light of sunset does not reach the scene | | todo | |
| 13 | `read-an-analog-clock` | 8 | A good clock floating on its own; no wall, room or light | | todo | |
| 14 | `build-the-same-fraction` | 8 | Good oranges, plain controls below them | | todo | |
| 15 | `sneaker-designer` | 7 | The shoe reads, but lacks studio light, material and a floor | | todo | |
| 16 | `split-a-beam-of-light` | 8 | A strong lab scene; refine the light and the side panel | | todo | |
| 17 | `inspect-a-trail-profile` | 9 | Good layered hills; push the scenery and the panel further | | todo | |
| 18 | `pick-a-ferry-crossing` | 9 | A good night harbor; the timetable beside it is dense | | todo | |
