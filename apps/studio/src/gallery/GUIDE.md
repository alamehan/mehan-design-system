# Showcase guide

The Showcase is the band of live example screens at the top of the Studio Overview. It is planned as ten collections of up to ten demos each. Every demo starts as a concept card in [`concepts.ts`](./concepts.ts), the single source of truth that the concept gate checks.

## From idea to demo

1. **Ideate.** Add one or many cards with `status: 'idea'`. Write the title as what the visitor does, then fill `verb`, `subject`, `motif` (the hero visual), `lead` (`art` or `ui`), `tone` (`light` or `night`), a backdrop `hue` offset, and the preview, interaction and quiet loop in a sentence each.
2. **Check.** Run `pnpm gallery:ideas`. It rejects duplicates and prints each open card's nearest neighbours, so a near-copy shows up before anything is built.
3. **Approve.** The owner chooses which ideas go ahead. Mark them `approved` and list their catalog `components`.
4. **Build.** Create `demos/<camelCaseId>.tsx` exporting one `GalleryDemoDefinition` whose `id` equals the card id, add it to `GALLERY_DEMO_MODULES` in [`registry.ts`](./registry.ts), then mark the card `built`. The band derives the backdrop, order and rhythm from the card; never order demos by hand.

## What the gate enforces

The gate lives in `tests/unit/gallery-concepts.test.ts` and runs with every `pnpm test:unit`.

- Unique ids and titles, a unique `verb` + `subject` pair and a unique hero `motif`.
- No two cards whose descriptions are too similar (word overlap at or above the limit in the test).
- Known collections, each planned and within the quota.
- Most of the Showcase is led by illustration (at least 55 per cent of cards), and night scenes stay rare (at most 20 per cent).
- Approved and built cards use at least three catalog components, at least one beyond the basics, and no other card uses the same recipe.
- Card status and demo modules stay in step.
- The band order has no same-collection neighbours in a row, no night scene beside another and no two light neighbours with similar backdrops, both today and once every card is built.

## Illustrations

Illustrations are the one part of a demo that is not the kit. They may use their own literal colours, and the demo dialog tells visitors so next to "Build it with AI". Draw them as inline SVG elements or CSS shapes in the demo file, or, for a photograph, a small WebP file in [`assets/`](./assets). A new illustration can come from an art brief handed to an image-capable AI, then be redrawn here as SVG.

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
- Every control is a real `@astryxdesign/core` or `@mehan/astryx` component in its own variant; never restyle a button or field to match the art. Interface colours, radii and shadows come from tokens.
- Most demos share one composition: a centred `<DemoCard className="mh-demo-sheet ...">` inside `.mh-demo-center`, titled with `<Heading level={2} accessibilityLevel={3} weight="bold">`. `DemoCard` is a real `Card` at a low elevation; never draw a card surface with your own background and shadow.
- `components` lists only what the demo really renders. A full-bleed screen with no `DemoCard` does not list `card`.
- The canvas is a fixed 440 × 300 at every screen width, so a component rule keyed to the viewport would change a demo's layout on a phone. `gallery.css` keeps `ChoiceTiles` at the columns a demo asks for; the 375 px e2e check fails if anything is cut off at any edge of the canvas.
- One state object per demo with `useDemoState`, deriving language-dependent defaults at render time.
- Screenshots checked in light and dark, in both languages, on desktop and at 375 px.

Then run `pnpm gallery:ideas`, `pnpm exec vitest run tests/unit/gallery-art.test.ts`, `pnpm studio` and `pnpm exec playwright test tests/e2e/gallery.spec.ts`.
