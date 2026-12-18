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
- Most of the Showcase is led by illustration, and night scenes stay rare.
- Approved and built cards use at least three catalog components, at least one beyond the basics, and no other card uses the same recipe.
- Card status and demo modules stay in step.
- The band order has no same-collection neighbours in a row, no night scene beside another and no two light neighbours with similar backdrops, both today and once every card is built.

## Quality rubric before a card becomes built

- One clear interaction that changes what the screen shows.
- A strong hero visual: an illustration for `art` cards, a well-composed interface for `ui` cards.
- Fits the fixed 440 × 300 canvas, and the dialog at 375 px. Avoid components whose layout switches by viewport width at 640 px or below.
- Every label, title, subtitle and app idea in Indonesian and English. The app idea is one plain sentence without parentheses, backticks or line breaks.
- Fictional names and data only.
- One or two quiet loops on HTML elements marked `data-gallery-loop`, using only `transform` and `opacity`, starting and ending on the same frame.
- Built only from `@astryxdesign/core` and `@mehan/astryx` components, with the Mehan elevation tokens instead of hand-made shadows, and art drawn as inline SVG with ids from `useId`, tinted with theme tokens.
- One state object per demo with `useDemoState`, deriving language-dependent defaults at render time.
- Screenshots checked in light and dark, in both languages, on desktop and at 375 px.

Then run `pnpm gallery:ideas`, `pnpm studio` and `pnpm exec playwright test tests/e2e/gallery.spec.ts`.
