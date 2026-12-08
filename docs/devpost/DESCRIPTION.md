# Foldline Daily

**Tagline:** How few folds does it take to fit today's silhouette? A 3D paper-folding puzzle inside a Reddit post—fewest folds wins.

*Category: Best Ported Daily Game — ported from my own original WebXR game [Foldline](https://foldline-meta-start-2026.vercel.app/).*

## Inspiration

Foldline began as a WebXR spatial puzzle built around one tactile pleasure: grabbing a folded paper strip in mid-air and creasing it 90° until it snaps cleanly into a glowing target silhouette. When Reddit's Game of the Day hackathon opened, Foldline felt tailor-made for a shared daily ritual—one silhouette per day on a dark cutting mat, where every player starts from the same crease state and competes quietly to solve it in fewer folds than the rest of the subreddit.

## What it does

- **Tactile 3D paper folding inside a Reddit post:** Tap Play on the inline feed card—which previews today's paper strip, target outline, and difficulty pips instantaneously from `postData`—to open the Three.js studio mat. Drag any panel directly in 3D, click a numbered hinge badge right on the strip, tap the bottom hinge dock, or use number keys `1`–`7` with `↑`/`↓` arrows to crease hinges by 90°.
- **Every fold counts:** Match the target silhouette in the fewest folds possible, with solve time breaking ties and Undo costing a fold. A live counter tracks `folds` against `par` and shows how many panels are currently in place, while unfinished attempts persist across tab reloads.
- **Post-solve depth without spoilers:** Finishing reveals how you stacked up against par, a private step-by-step **Replay your folds** visualizer, a bar chart of how the subreddit scored today, a ranked leaderboard, daily streaks with opt-in flair tiers (**Crease** 3d, **Pleat** 7d, **Origami** 30d), and a spoiler-free share grid (`🟦`) for the thread. Afterward, players can practice the same board freely without touching their daily score.
- **Sunday Community Routes:** Once you solve today's board, unlock the interactive **Community Route** builder to craft your own panel strip, start state, and goal silhouette with live BFS par validation. Players vote on submitted routes all week, and the top valid route becomes Sunday's official daily puzzle.

## How we built it

- **Ported pure puzzle engine (`src/shared/`):** Brought over the original Foldline hinge kinematics, non-overlapping geometry checks, docking equivalence test, and BFS optimal-par solver directly from my pre-hackathon WebXR codebase—then added a deterministic daily generator covering Monday–Sunday difficulty curves, compact move codecs, and spoiler-free share formatting.
- **Three.js + React client with graceful 2D fallback (`src/client/`):** Built a custom raycasted 3D paper strip (`src/client/scene/board.ts`) that projects each hinge drag onto on-screen motion so folding feels physical with a mouse or thumb, paired with clickable projected hinge badges and a crisp 2D Canvas fallback if WebGL isn't available.
- **Devvit Web + Hono + Redis (`src/server/`):** Every submission is replayed move-by-move on the server before scoring so leaderboards stay honest. Scheduled tasks publish each day's board in the subreddit's timezone, moderator menus handle post-now/regenerate/skip/backfill flows, and client resilience logic recovers pending solves across offline reloads or stalled leaderboard fetches.

## Challenges we ran into

- **Translating WebXR hand grabs into a mouse/touch Reddit post:** In VR you pinch and bend a panel in 3D space; on a flat screen inside an iframe, dragging needs clear directional projection without camera wrestling. Projecting each valid 90° stop into screen space and syncing direct panel clicks with the bottom hinge dock made 3D dragging, tapping, and keyboard folding feel completely unified.
- **Guaranteeing crisp daily silhouettes at par:** Random fold states often self-intersect or collapse into trivial 2-fold shapes. Pairing our seeded generator with the exact BFS solver and 120-day automated validation guarantees every single day is non-overlapping, visually distinctive, and solvable right at its displayed par.
- **Staying fast inside Devvit webview constraints:** Keeping the inline feed card framework-free and enforcing automated gzip bundle budgets on every build ensured instant post rendering even with Three.js powering the expanded game.

## Accomplishments that we're proud of

- **An authentic port that feels native to Reddit:** The physical intuition of Foldline's original WebXR engine came through intact, while daily par competition, spoiler-free grids, private fold replays, streak flair, and player-designed Sunday Community Routes gave it a completely new social life.
- **Rock-solid engineering:** Verified across unit tests, 120-day solvability sweeps, offline/reload recovery E2E tests, strict ESLint/TypeScript checks, and enforced bundle budgets.

## What's next for Foldline Daily

- **Community Route playlists:** Browse and play past Sunday winners directly inside the subreddit archive.
- **Weekly fold-efficiency leagues:** Combine Monday–Sunday par deltas into a weekly championship board alongside daily streaks.
- **Richer tactile finishes:** Introduce subtle embossed crease lines and origami paper textures tied to weekly difficulty tiers.

## Built with

`devvit` `devvit-web` `three.js` `react` `typescript` `hono` `redis` `vite` `vitest` `playwright`

## Links

- **Play today's puzzle:** https://www.reddit.com/r/FoldlineDaily/comments/1ydvy0g/day_16_seven_panels_four_corners_par_9/
- **Original WebXR Foldline:** https://foldline-meta-start-2026.vercel.app/
- **Demo subreddit:** https://www.reddit.com/r/FoldlineDaily/
- **Devvit app listing:** https://developers.reddit.com/apps/contrarian-daily
- **Live Reddit video:** https://youtu.be/bgD9FaX4cG0
- **Repository:** https://github.com/himanshu748/foldline-daily
- **Devpost:** https://devpost.com/software/foldline-daily
