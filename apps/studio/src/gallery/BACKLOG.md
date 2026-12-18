# Showcase backlog

Concepts for future Showcase demos. They are ideas, not commitments: build them in small mixed batches, and move a concept out of this file in the same change that adds its demo to `registry.ts`.

## How to add a demo

1. Create `demos/<camelCaseId>.tsx` exporting one `GalleryDemo`, and add it to `GALLERY_DEMOS` in `registry.ts`. Place it so neighbouring pairs alternate light and dark, dense and airy.
2. Design for the fixed 440 × 300 canvas. Previews are scaled and inert; the dialog shows the same component live, at 1:1 or fitted to narrow screens.
3. Build only from `@astryxdesign/core` and `@mehan/astryx` components, and list their catalog specimen ids in `components`.
4. Keep one state object per demo with `useDemoState`. Derive language-dependent defaults at render time instead of storing them.
5. Give every label, title, subtitle and app idea in Indonesian and English. Keep the app idea a single plain sentence without parentheses, backticks or line breaks, so it reaches the AI prompt unchanged.
6. Use fictional names and data. Take the card backdrop from `pastelScenery` or `nightScenery` in `scenery.ts`, giving a hue offset that differs from the neighbouring demos, so every mood recolours the band in harmony. Draw art as inline SVG with ids from `useId`, tinted with theme tokens; use the Mehan elevation tokens (`--mehan-shadow-raised`, `--shadow-high`) instead of hand-made shadows.
7. Animate at most one or two quiet loops, on HTML elements marked `data-gallery-loop`, using only `transform` and `opacity`, starting and ending on the same frame.
8. Avoid components whose layout switches by viewport width at 640 px or below; the canvas keeps its own width even on a phone. Verify the dialog at 375 px.
9. Run `pnpm vitest run tests/unit/gallery-registry.test.ts`, `pnpm studio` and `pnpm exec playwright test tests/e2e/gallery.spec.ts`.

New collections need an entry in `GALLERY_COLLECTIONS` with a Lucide icon and labels in both languages.


## Visual forms

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Fold a field guide** | A butter-yellow sheet with eight tiny numbered pages, a blue fold line and a miniature book. | Choose booklet or accordion. The print order rearranges and a preview shows which pages meet. | The upper corner lifts and settles. |
| **Make a festival pass** | A translucent vertical pass hangs from a woven coral strap. A cutout frames the initials. | Type a display name and pick a pass shape. Reflow long names, then flip the pass to check the back. | A narrow reflection crosses the clear sleeve. |
| **Find a studio companion** | Three illustrated shelter animals peek over a shelf. A house silhouette shows available space. | Choose home size and time away. Reveal the closest match among three fictional profiles and explain the match. | One cat blinks and curls its tail. |
| **Book a bike repair** | An ivory bicycle diagram with labeled hotspots on the wheel, chain and brakes. | Pick a part to reveal relevant symptoms. Choose one to build a repair ticket with a highlighted diagram. | A pinpoint of light travels around the front rim. |

## Productivity

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Trade a shift** | Two overlapping shift ribbons, a hatched coverage gap and teammate portraits. | Swap a shift with a colleague. Block a conflicting choice and show which replacement restores coverage. | A fine outline travels around the uncovered interval. |
| **Find the blocker** | Five connected milestone cards form a fork and a merge. A launch flag sits at the finish. | Shorten one task by a day. Show whether the finish moves and which dependency now determines it. | A dot follows the longest dependency chain. |
| **Prepare a safe preview** | A sample memo with fictional names and addresses marked by translucent correction tape. | Mark fields to hide, then inspect a second view with those strings omitted. Undo a mark. Keep the sample local. | The loose edge of a tape strip flexes. |
| **Find overlap across cities** | Three slim day and night bands for Jakarta, Tokyo and London under one vertical cursor. | Move a proposed call on a fixed example date. Show local times, day changes and the shared working window. | A tiny cloud drifts inside a daylight band. |

## Insights

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Where readers go** | An editorial flow diagram splits arrivals from Search and Direct into Read, Save and Exit. | Isolate a source. Fade unrelated paths and reconcile the remaining exits with the source total. | A single glint traces the Save branch. |
| **Read the harbor wind** | A navy compass with eight translucent directional petals and a small sailboat. | Switch between two sample months. Select a direction to see its share and most common speed band. | The pennant at the compass center flutters. |
| **Track a chart climb** | Five fictional albums connect last week’s chart to this week’s with colored crossing lines. | Choose an album to isolate its path, reveal its rank change and list which albums it passed. | One endpoint emits a quiet expanding ring. |
| **Explore the lunch rush** | A scatterplot of order size against preparation time. One oat-colored dot sits outside the cluster. | Select a cluster or exclude the outlier. Recalculate the average wait and report the sample size. | A faint focus ring expands around the outlier. |

## Lifestyle

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Trace a constellation** | A midnight circular sky chart with a hand-drawn fox hidden among the stars. | Choose a fictional constellation, connect its stars in order and reveal the full illustration. Offer a hint. | Three distant stars twinkle at different rates. |
| **Plan a climbing sequence** | A chalky lilac wall with colored holds, two starting markers and a striped finish. | Choose the next hold from the highlighted options to trace a route. Undo a move or replay the sequence. | A soft chalk halo breathes around the next hold. |
| **Sequence a vinyl side** | A die-cut record sleeve with an exposed black disc and a two-sided track list. | Move songs between sides A and B. Each side has an 18-minute limit. Show overrun and offer a fitting swap. | The grooves turn slowly beneath a stationary tonearm. |
| **Scale a pancake recipe** | A stack of pancakes stands beside measuring cups and a handwritten ingredient slip. | Change servings. Recalculate ingredient amounts as friendly fractions and switch between cups and spoons for the same volume. | A tiny bead of syrup moves along the rim. |

## Creative tools

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Animate a paper bird** | A three-frame filmstrip under a large bird silhouette with a translucent previous pose. | Choose wing poses for each frame, toggle the ghost layer and play the short sequence locally. | Only the current bird’s wings rise and fall. |
| **Cut shapes from shapes** | A cobalt circle and apricot arch overlap on a fine dot grid. A small result tile sits beside them. | Move one shape and switch between union, intersection and subtraction. Reveal the resulting silhouette. | The outline dashes around the result drift one repeat. |
| **Build an isometric room** | A tiny tiled studio with three stacks of clay-colored cubes and a floating floor plan. | Choose a grid cell and add or remove a block. Rotate the view by a quarter turn and keep the build intact. | A soft shadow shifts under the selected cube. |
| **Separate the ink layers** | A two-ink botanical poster with visible halftone dots, crop marks and a registration cross. | Offset one ink plate, hide the other and snap the marks back into alignment. Keep the dot pattern tiled. | Two tiny registration marks drift apart and reunite. |

## Smart home

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Set a cleaning zone** | A furnished floor plan with a round vacuum and a dotted path around the sofa. | Mark a room off limits. Recalculate a route through permitted rooms and show the revised duration. | The vacuum follows a short closed section of the path. |
| **Shelter the patio** | A striped canopy casts a shadow across a terracotta balcony. A wind indicator sits at the edge. | Choose a weather sample and a preferred extension. Simulated high wind retracts the canopy and explains the override. | One hanging planter rocks in the breeze. |
| **Set a guest access window** | A miniature front door, outlined key tag and two-part access schedule. | Pick days and access hours. Test a fictional arrival before, during or after the window and show the reason for the result. | The brass key tag swings from its hook. |
| **Organize the fridge** | A cutaway fridge with three shelves, illustrated groceries and small date flags. | Move a grocery to another shelf or mark it used. Update the “Use first” queue by the dates on the sample labels. | A cool reflection rolls across the glass shelf. |

## Commerce

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Design a sneaker** | A side-profile shoe built from separate mesh, sole and lace shapes on a citrus plinth. | Choose a lace pattern and outsole, then inspect the two-tone side and heel views of the same design. | The lace tips flex while the shoe stays still. |
| **Fill a lunch box** | A lacquer tray with one large compartment and three small wells, each with a food illustration. | Fill each well from the available dishes. A dietary preference removes incompatible choices and offers replacements. | Two delicate steam strokes curl above the rice. |
| **Exchange a size** | A paired garment tag and size ladder show the purchased size, availability and replacement. | Select a replacement size and color. Display sold-out combinations and any difference in price before local confirmation. | The paper size tag pivots a few degrees. |
| **Reconcile the shelf** | Three stacks of labeled cartons sit under a scanner beam. Expected and counted quantities appear together. | Tap a carton to count it. Undo the last scan and resolve a deliberate discrepancy against the manifest. | The light bar scans the printed code without changing counts. |
| **Apply a market offer** | A receipt printer holds a short itemized bill beside two perforated discount coupons. | Choose a fixed discount or percentage offer. Change quantity to see eligible offers and the actual savings after the cap. | The edge of the unselected coupon lifts. |
| **Split a dinner bill** | A restaurant check has draggable dish labels and three diner portraits around a small table. | Assign a dish to one diner or share it. Allocate leftover cents deterministically so all shares equal the bill. | A small glint moves across the cutlery. |
| **Tailor a jacket** | A technical jacket drawing with dart lines, lapels and a measuring tape curled around a sleeve. | Set sleeve length and choose the hem. Show the adjusted outline against a ghost of the original garment. | The loose end of the tape uncurls slightly. |
| **Unlock a production run** | A limited-edition enamel pin on a backing card with a ten-slot production tray. | Reserve sample units to meet a production minimum. Show the change in estimated dispatch and allow cancellation. | A highlight travels along the raised enamel edge. |
| **Redeem a reward** | A pocket-sized bakery card with pastry-shaped punches and one unfilled stamp. | Choose how to spend the available stamps. Punch the redeemed positions, update the balance and allow undo. | A rubber stamp hovers over the empty spot. |
| **Weigh a refill** | A reusable glass jar on an analog shop scale beside a price-per-weight label. | Select a jar, tare the scale and add a measured scoop. Separate container weight, net weight and total price. | The dial needle settles by a fraction of one tick. |

## Travel

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Choose a metro transfer** | Two colored transit lines weave around a river with a walking link at the interchange. | Choose a destination and compare fastest, fewest transfers and step-free routes on a fictional network. | A train marker glides along a short stretch and fades at the stations. |
| **Inspect a trail profile** | A moss-green elevation silhouette rises above a tiny trail map with matching mile markers. | Scrub the elevation profile. Move the map marker to the same point and reveal the steepest section ahead. | Mist passes behind the ridge. |
| **Pack a carry-on** | An open suitcase with elastic straps and objects shaped like puzzle pieces. | Rotate a jacket or camera case to fit the available space. Flag overlap and offer a one-step undo. | A loose luggage strap settles against the lining. |
| **Pick a ferry crossing** | A miniature pier sits above a tidal curve with departure pins and an illustrated boat. | Select a departure on a fictional timetable. Highlight the return sailings that allow enough time on the island. | The ferry bobs while its reflection compresses. |
| **Collect city memories** | A folded travel journal contains stamp impressions, a torn ticket and a pressed leaf. | Choose a visited city, place a souvenir stamp and reveal the corresponding entry. Reorder by date or city. | The loose page corner moves with a soft shadow. |
| **Make a connection** | A terminal diagram connects two gates by moving walkway, shuttle and a short concourse. | Compare walking and shuttle options. Include the next shuttle departure and show the minutes left at the gate. | Two chevrons travel along the walkway, clipped at both ends. |
| **Frame the sunset** | A layered city skyline sits under a sun arc with three marked rooftop viewpoints. | Slide through a fictional evening. Buildings occlude the sun differently at each viewpoint, revealing an unobstructed interval. | The edge of a high cloud crosses the sky. |
| **Find a bike return dock** | A compact street grid has three bike stations with tiny occupied and empty rack slots. | Choose a destination and filter by free docks. Fill one station in the simulation and suggest the next closest return point. | A subtle ring expands around the rider’s location. |
| **Choose a train carriage** | A cutaway train shows a quiet zone, café, luggage rack and platform stair positions. | Prioritize a quiet ride or a short walk with luggage. Highlight the suggested carriage and its boarding location. | The platform departure light fades gently up and down. |
| **Count foreign change** | A foreign-currency wallet fans open to reveal illustrated local coins and a small example rate card. | Pay a fictional fare with the fewest coins. Compare the selected value, change due and equivalent at the fixed demo rate. | A single coin catches a moving edge highlight. |

## Play & learn

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Split a beam of light** | A glass triangle bends a white beam into a spectrum on a graphite workbench. | Rotate the prism to aim a chosen color at a target. Reveal a brief illustrated explanation of the simplified model. | A narrow light packet passes along the beam. |
| **Build the same fraction** | Two citrus wheels show different segment counts and one shaded portion. | Shade wedges on the second wheel until both fractions match. Reveal the simplified fraction and try another pair. | A peel segment rises a few pixels and returns. |
| **Read an analog clock** | A chunky classroom clock casts a long shadow. A separate card shows a target time in words. | Set the minute hand and watch the hour hand advance proportionally. Check the answer and retry. | A little brass pendulum swings beneath the face. |
| **Complete a reflection** | A butterfly wing made of mosaic tiles sits beside an unfinished mirror outline. | Paint the missing half across the axis. Reveal only the mismatched cells and provide a reversible hint. | A fine glint moves down the mirror axis. |
| **Order a life cycle** | Four illustrated cards show a seed, sprout, flower and fruit in mixed order. | Reorder the stages and check the cycle. Explain the first misplaced stage and let the learner try again. | A single flower opens slightly and closes. |
| **Build a sentence** | Magnetic word tiles in different parts-of-speech colors cast shallow shadows on a ruled board. | Arrange a sentence from the supplied words. Highlight the first mismatch and offer a clue about word order. | A free magnet tilts gently at one corner. |
| **Light the bulb** | A miniature circuit board connects a cell, switch and bulb through rotatable trace tiles. | Rotate the tracks to complete a closed path. Illuminate the bulb only when the path is complete. | A small signal travels down the connected section and stops at the gap. |
| **Reveal a fossil** | A sandstone slab hides the spirals of an ammonite under a few sand patches. | Brush away individual patches or use the keyboard to uncover one area at a time. Reveal the specimen card at completion. | A few sand grains shift at the brush tip. |
| **Compare orbital periods** | Two planets share a flat diagram of concentric orbits with a pair of period labels. | Choose a simple ratio and advance one inner orbit. Predict where the second planet will land, then reveal its position. | A tiny satellite circles one stationary planet. |
| **Rebuild a sailboat** | A cut-paper harbor scene holds a faint sailboat silhouette and a handful of loose polygons. | Rotate and place the pieces into the outline. Snap correct placements and allow undo or a silhouette hint. | A wave line moves one full wavelength below the boat. |

## Developer tools

| Concept | Preview | Interaction | Quiet loop |
| --- | --- | --- | --- |
| **Stage a release** | A field of 100 tiny device dots separates stable users from the preview group. | Choose a rollout percentage, inspect which sample devices qualify and roll back to the last checkpoint. | A faint pulse moves through the selected cohort. |
| **Resolve a text conflict** | Two short code revisions converge on a paper-like merged preview. One conflicting line is marked. | Choose a version for each conflict or combine both. Enable the local merge only when every choice is resolved. | Two small branch markers trace their paths toward the junction. |
| **Test a responsive component** | A resizable miniature browser shows a navigation bar with a shrinking row of links. | Drag the frame edge or use preset widths. Excess commands move into an overflow menu as space runs out. | A measuring notch travels a few pixels along the ruler. |
| **Explore a data object** | A nested tree of objects, arrays and typed values sits beside a compact path breadcrumb. | Expand a node, choose a leaf and copy its path. Provide selectable text if the clipboard is unavailable. | A tiny highlight descends the active branch. |
| **Inspect a build waterfall** | Parallel build steps on a charcoal timeline include a cached dependency and a long compile step. | Toggle the cache and compare elapsed time with the sum of task durations. Explain the overlap. | A thin scan line crosses the compile lane. |
| **Check a color pair** | Two overlapping color samples frame a real button, a text sample and a contrast readout. | Choose foreground and background, display the calculated contrast ratio and offer a higher-contrast alternative. | A focus ring gently expands around the specimen. |
| **See a table join** | Two compact tables of authors and books connect through matching colored IDs. | Switch between inner and left joins. Highlight unmatched authors and show the exact output rows. | A dot follows one matching key across the gutter. |
| **Align a tiny icon** | A magnified vector icon sits on a pixel grid beside a native-size preview. | Move a stroke by half a pixel and compare one- and two-pixel weights. Show the resulting bounds. | A small loupe slides over a single corner. |
| **Follow a design token** | Three linked chips trace a color from a primitive swatch through a semantic alias to a button. | Reassign the alias and highlight only the components that inherit the change. Keep the gallery theme untouched. | A soft glint travels along one dependency link. |
| **Rehearse a failed save** | A compact state diagram sits above a real draft editor with a status label and retry action. | Simulate a failed local save, preserve the draft and retry successfully. Let the user inspect the transition history. | A short dashed path flows toward the current state without changing it. |
