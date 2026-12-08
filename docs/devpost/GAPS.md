# Foldline Daily — First-30-Seconds UX & Polish Audit

Audit of what a first-time player or reviewer hits in the first 30 seconds of opening Foldline Daily, grounded in the built client (`src/client/splash.ts`, `src/client/splash.css`, `src/client/game/*`, `src/client/scene/board.ts`, `src/client/editor/route-editor.tsx`).

## Fixed on this branch (`hark/devpost-polish`)

1. **Numbered hinge badges on the 3D strip and direct panel clicks did not select the hinge (`src/client/game/stage.tsx`, `src/client/scene/board.ts`, `src/client/game/game.css`)**
   - *Before:* Numbered circular badges (`1`, `2`, `3`…) floated directly over the 3D paper hinges as non-interactive `<span>` elements, grabbing/tapping a panel in Three.js didn't update `selectedHinge` in the bottom fold dock, and the 3D canvas had no grab cursor affordance.
   - *Fix:* Converted `.stage__hinge` badges into interactive `<button type="button">` elements wired to `controller.selectHinge(index)`, added an `onSelect` callback in `BoardScene` so clicking or dragging any panel highlights its hinge in the dock immediately, and added `cursor: grab` / `cursor: grabbing` on `.stage__canvas--3d`.

2. **Ambiguous bare fold counter in the top-left HUD (`src/client/game/hud.tsx`, `src/client/game/game.css`)**
   - *Before:* The large counter showed only a bare digit (`0`) next to `par 9`, leaving a new player guessing whether `0` meant folds used, folds remaining, or score.
   - *Fix:* Appended a subtle inline unit (`0 folds` / `1 fold`) via `.hud__unit` while preserving the existing `aria-label` for accessibility and E2E selectors.

3. **Full-width stretched desktop fold dock, stray modal heading focus ring, and desktop sheet fit (`src/client/game/game.css`)**
   - *Before:* On `1280×800` desktop, the bottom fold dock stretched across the entire viewport width, modal headings flashed a yellow `:focus-visible` ring on programmatic focus, and `.sheet__card` clipped the bottom action buttons slightly.
   - *Fix:* Centered `.dock` controls to a `620px` max content width at `@media (min-width: 700px)`, added subtle `@media (hover: hover)` feedback, suppressed `:focus-visible` on programmatic `tabIndex={-1}` `.card__title` headings, and raised desktop `.sheet__card` max-height to `89dvh`.

4. **Splash tagline truncated with ellipsis on narrower cards (`src/client/splash.css`)**
   - *Before:* `.launch__line` forced `white-space: nowrap; text-overflow: ellipsis;`, clipping streak metadata cleanly out of view at `390px`.
   - *Fix:* Allowed `.launch__line` to wrap naturally with `line-height: 1.3`.

5. **Community Route editor preview buried below controls & missing hinge indices (`src/client/editor/route-editor.tsx`, `src/client/game/game.css`)**
   - *Before:* The live preview canvas sat at the bottom of the Route Editor below the scroll fold, rendered on a blank background without the cutting mat, didn't redraw on resize, and the corner/hinge toggle groups had no visible index labels.
   - *Fix:* Moved `.editor__preview` directly under the header, rendered it on the studio mat with `drawMat` + high-contrast `CREAM` ghost outline + `ResizeObserver`, and added visible index numbers (`1`, `2`, …) above each corner and hinge control.

6. **Stray space before comma in streak tier copy (`src/client/game/endcard.tsx`)**
   - *Before:* Rendered `"Streak 5, best 5 , 2 days to Pleat"` with a stray leading space before the comma.
   - *Fix:* Removed the stray `{' '}` spacer so punctuation sits cleanly (`"Streak 5, best 5, 2 days to Pleat"`).

## Remaining gaps (not shipped here)

1. **Top remaining gap — Fixed two-angle isometric camera with no free mat-drag orbit (`src/client/scene/board.ts:296-301`, `src/client/game/hud.tsx:57`):** Players can only flip between `38°` and `218°`, which can leave overlapping panels or occluded target silhouette slots on dense 6- and 7-panel weekend puzzles (like Day 16's seven-panel, four-corner, par 9 board). Supporting gentle drag-to-orbit on empty cutting-mat space—without interfering with panel-fold drags—is the highest-impact remaining UX improvement.
2. **Devvit app listing slug (`contrarian-daily`) differs from the game name (`Foldline Daily`):** Because Reddit locks a Devvit app's URL slug after first upload, the listing lives at `developers.reddit.com/apps/contrarian-daily` while the game is `Foldline Daily`. Keeping that one-line note prominent on Devpost and `README.md` prevents reviewer confusion.
3. **First-fold onboarding doesn't preview "Undo costs a fold" directly on the Undo button:** The rule is stated in How to Play and the button's `aria-label`, but a desktop player clicking Undo after an exploratory fold only sees the fold count increment afterward. A tiny sub-label or tooltip (`Undo (+1 fold)`) would prevent surprise.
4. **End card modal scrolls vertically when leaderboard + private replay are open on desktop:** Using a two-column desktop sheet (summary + replay on left, distribution + leaderboard on right) would show the entire post-solve view without scrolling.
