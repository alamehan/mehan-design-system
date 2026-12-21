# Showcase guide

The Showcase is the band of live example screens at the top of the Studio Overview. It is organized into ten themed collections (initially ten planned concepts per collection, expandable up to `COLLECTION_QUOTA` in [`registry.ts`](./registry.ts)). Every demo starts as a concept card in [`concepts.ts`](./concepts.ts), the single source of truth that the concept gate checks.

## From idea to demo

1. **Ideate.** Add one or many cards with `status: 'idea'`. Write the title as what the visitor does, then fill `verb`, `subject`, `motif` (the hero visual), `lead` (`art` or `ui`), `tone` (`light` or `night`), a backdrop `hue` offset, and the preview, interaction and quiet loop in a sentence each.
2. **Check.** Run `pnpm gallery:ideas`. It rejects duplicates and prints each open card's nearest neighbors, so a near-copy shows up before anything is built.
3. **Approve.** The owner chooses which ideas go ahead. Mark them `approved`, list their catalog `components` and choose their `frame` (see [Plate or full](#plate-or-full)).
4. **Build.** Create `demos/<camelCaseId>.tsx` exporting one `GalleryDemoDefinition` whose `id` equals the card id, add it to `GALLERY_DEMO_MODULES` in [`registry.ts`](./registry.ts), then mark the card `built`. The band derives the backdrop, order and rhythm from the card; never order demos by hand.
5. **Polish pass.** Before the owner sees a new batch, give it at least one round of your own (see [Polish pass](#polish-pass)). Then show the owner, and iterate on their review.

## Polish pass

A demo that passes every gate can still look unfinished. Every new batch therefore gets at least one polish round before the owner sees it:

1. Photograph each new demo with `pnpm showcase:shot <id> [control ...]`: light and dark at 2x, before and after its main interaction.
2. Put each picture beside the reference demos and judge it as a visitor would: `leave-approvals` (layered city art), `ambient-mixer` (Rain in Jakarta) and `book-a-cabin` (photo).
3. Write down what falls short: art that is plain blocks or does not read as its subject, flat color where the references use gradients, depth and small details, cramped controls, text that wraps or collides with art, a dark mode that glows.
4. Fix all of it, photograph again, and repeat until nothing on the list is left.

The art bar is the references, not "it renders": an `art` card draws its subject so it is recognizable at a glance, with light and shade, depth layers and a few small details, and a dusk look in dark mode. When vector art cannot reach the bar (a photograph, a real place), use a small WebP picture instead.

## What the gate enforces

The gate lives in `tests/unit/gallery-concepts.test.ts` and runs with every `pnpm test:unit`.

- Unique ids and titles, a unique `verb` + `subject` pair and a unique hero `motif`.
- No two cards whose descriptions are too similar (word overlap at or above the limit in the test).
- Known collections, each planned and within the quota.
- Most of the Showcase is led by illustration (at least 55 percent of cards), and night scenes stay rare (at most 20 percent).
- Approved and built cards use at least three catalog components, at least one beyond the basics, and no other card uses the same recipe.
- Card status and demo modules stay in step.
- Approved and built cards have a `frame`, and between 20 and 35 percent of built demos are `full`.
- The band order has no same-collection neighbors in a row, no night scene beside another, no two full-tile screens side by side and no two light neighbors with similar backdrops, both today and once every card is built.

## Plate or full

Every demo sits in its tile one of two ways, chosen by what the screen is:

| `frame` | When | Examples |
|---|---|---|
| `plate` | One component that would sit inside a page in a real app: a form, a choice, a settings card, one action card. It floats on the backdrop with an even margin on every side. | Invite a teammate, Build your coffee, Garage, Living room |
| `full` | A whole screen, or one with its own background: a dashboard, a dense chart or table, an editor, a photo, a scene, a player. It fills the tile edge to edge. | Revenue, Crewline, Easing curve, Rain in Jakarta, Lembang Cabin |

Never in between. A `plate` card keeps at least 24 of the canvas's 440 × 300 units to every tile edge; if the content does not fit, trim it (one row less, a smaller picture) rather than shrink it, or the screen is really `full`. A `full` screen built on `DemoCard` stretches to the tile on its own and pads its content by `--mh-full-inset-y` and `--mh-full-inset-x` (28 and 32 units); a full screen with its own layout uses the same two values for its padding. An unpadded full card (edge-to-edge sections, like a banner) lets its first section grow to the top edge, so no empty strip shows. The tile itself is a flat plate at the page radius, with no outline; only the card on it is raised.

Nothing crowds the edge: in both frames, no text or control sits closer than 24 units to a tile edge. Only pictures, photos and scenery reach it.

`tests/e2e/gallery.spec.ts` walks every demo through the band at 1366 and 1024 px and fails on a plate margin below 24 units, text or a control within 24 units of a tile edge, a full screen short of an edge or with an empty strip above it, or a hover label that covers a plate card's content.

## Illustrations

Illustrations are the one part of a demo that is not the kit. They may use their own literal colors, and the demo dialog tells visitors so next to "Build it with AI". Draw them as inline SVG elements or CSS shapes in the demo file, or, for a photograph, a small WebP file in [`assets/`](./assets). A new illustration can come from an art brief handed to an image-capable AI, then be redrawn here as SVG.

The art gate in `tests/unit/gallery-art.test.ts` keeps them offline and safe:

- No script, `foreignObject`, inline event attribute, network call, `@import`, remote link or remote `url()`.
- No embedded raster inside SVG and no injected markup: every illustration is React elements.
- SVG ids come from `useId`, never a fixed string that two cards could share.
- Pictures in `assets/` are WebP only, each within 320 KB and all of them within 768 KB.

## Quality rubric before a card becomes built

- One clear interaction that changes what the screen shows.
- A strong hero visual: an illustration for `art` cards, a well-composed interface for `ui` cards.
- Fits the fixed 440 × 300 canvas, and the dialog at 375 px. Avoid components whose layout switches by viewport width at 640 px or below.
- Every label, title, subtitle and app idea in Indonesian and English. The app idea is one plain sentence without parentheses, backticks or line breaks.
- Fictional names and data only.
- One or two quiet loops on HTML elements marked `data-gallery-loop`, using only `transform` and `opacity`, starting and ending on the same frame.
- Every control is a real `@astryxdesign/core` or `@mehan/astryx` component in its own variant; never restyle a button or field to match the art. Interface colors, radii and shadows come from tokens.
- Most demos share one composition: a centered `<DemoCard className="mh-demo-sheet ...">` inside `.mh-demo-center`, titled with `<Heading level={2} accessibilityLevel={3} weight="bold">`. `DemoCard` is a real `Card` at a low elevation; never draw a card surface with your own background and shadow.
- `components` lists only what the demo really renders. A full-bleed screen with no `DemoCard` does not list `card`.
- The canvas is a fixed 440 × 300 at every screen width, so a component rule keyed to the viewport would change a demo's layout on a phone. `gallery.css` keeps `ChoiceTiles` at the columns a demo asks for; the 375 px e2e check fails if anything is cut off at any edge of the canvas.
- One state object per demo with `useDemoState`, deriving language-dependent defaults at render time.
- A slider shows its value with its own `valueDisplay="text"` and `formatValue`, never a separate text beside it, unless the scene itself states the value.
- A badge keeps one meaning across demos: `success` for done, connected, or a positive change or reading; `info` for waiting or scheduled; `warning` for something that needs attention; `neutral` for a plain label or a count.
- Numbers, money and times follow the language: Indonesian writes `Rp 18.000`, `12,4%` and `08.15`; English writes `$5.25`, `12.4%` and `08:15`. A countdown (`17:42`) is a duration and keeps its colon in both.
- English is spelled the US way (color, center, favorite), as in the rest of the Studio.
- Screenshots checked in light and dark, in both languages, on desktop and at 375 px. An illustration that is bright by day gets a dusk or night look in dark mode (under `[data-theme='dark']`), so it never glows as a light block on a dark card.

Then run `pnpm gallery:ideas`, `pnpm exec vitest run tests/unit/gallery-art.test.ts tests/unit/gallery-registry.test.ts tests/unit/gallery-polish.test.ts`, `pnpm studio` and `pnpm exec playwright test tests/e2e/gallery.spec.ts`. `pnpm studio` builds only the Studio page, so run `pnpm build` once first on a fresh clone; `pnpm verify` runs everything.

## Polish checks

[`POLISH.md`](./POLISH.md) holds the Showcase's rubric, its words in both languages and the latest findings. Its rules that can be read from the source are guarded by `tests/unit/gallery-polish.test.ts`. The rest are checked on the built page, after `pnpm studio`:

- `pnpm showcase:audit` photographs every demo before and after its main interaction, in both languages, both themes and at 1366 and 375 px, runs the probes and writes a contact sheet to `.showcase-audit/index.html` (`--only id-light-1366` filters one combination; `--demos id1,id2` filters specific demos). Read every picture.
- `pnpm showcase:walk` walks every Showcase function from a fresh load with real clicks and a click limit, then every demo: its main interaction must change the screen, Reset demo must restore it, and no sound may keep playing (`--only id1,id2` walks only specific demos). A new demo needs its main interaction in `scripts/showcase/steps.mjs`.
- `pnpm showcase:kit` (`-- --full-repo` for a sanitized Clean Full-Repo ZIP) and `pnpm showcase:import` power external BYOAI authoring (`.showcase-byoai/`, ignored by Git): `showcase:kit` bundles the live open slots (`Pack A..H`), `101+` expansion recipes (`Exp-A..H`), `_OFFLOAD/` GPS manifest & extra preview shims, `GUIDE.md` & `POLISH.md`, real `mehan-portable.css` tokens, `2 plate + 2 full` references, high-fidelity `440 × 300` Canvas preview harness (with `full` + `plate` R19/R21 gate sensor), Step 0 Sandbox Preflight, and 23-rule JS/Python validators (`mehan-showcase-byoai-kit.zip` + optional `mehan-showcase-full-repo-kit.zip`); `showcase:import` checks `baseCommit` drift, validates and mounts `.tsx`/`.jsx`/`.md`/`.json`/`.zip` capsules from `.showcase-byoai/inbox/` atomically (printing a copy-ready Auto Repair Prompt on any failure), then refreshes the kit.
