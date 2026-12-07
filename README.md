# Foldline Daily

How few folds does it take to fit today's silhouette? A 3D paper-folding puzzle inside a Reddit post—fewest folds wins.

> **Ported game (Best Ported Daily Game):** Foldline Daily is a port of Himanshu's own WebXR game [Foldline](https://foldline-meta-start-2026.vercel.app/). The core folding geometry, solver, and docking engine come from the original; the daily generator, Three.js post view, mobile dock, Devvit server, leaderboards, and Community Routes were built for Reddit ([port history & boundary](#ported-from-foldline)).

[Play today's puzzle on Reddit](https://www.reddit.com/r/FoldlineDaily/comments/1ydvy0g/day_16_seven_panels_four_corners_par_9/) ·
[Demo subreddit](https://www.reddit.com/r/FoldlineDaily/) ·
[Live Reddit capture](https://youtu.be/bgD9FaX4cG0) ·
[Devpost](https://devpost.com/software/foldline-daily) ·
[Devvit app listing](https://developers.reddit.com/apps/contrarian-daily)

<img src="docs/devpost/thumbnail.png" width="640" alt="Foldline Daily showing the 3D folded paper strip, numbered hinges, and glowing target silhouette on the cutting mat">

## How a round plays

1. **Open today's post** on [r/FoldlineDaily](https://www.reddit.com/r/FoldlineDaily/comments/1ydvy0g/day_16_seven_panels_four_corners_par_9/) and tap **Play** to reveal today's 3D paper strip and target silhouette on the mat.
2. **Fold hinges by 90°:** Drag any panel directly in 3D, click a numbered hinge badge on the paper, or select a hinge in the dock (or press keys `1`–`7` + `↑`/`↓`) to fold up or down.
3. **Fit the silhouette in as few folds as you can.** Time breaks ties, and Undo costs a fold. Your first solve on the daily board counts—afterward you can replay your fold sequence privately, practice for free, compare against the subreddit's fold distribution and leaderboard, and copy or post a spoiler-free share grid.
4. **Build Sunday's puzzle:** After solving, open the **Community Route** editor to design your own folding puzzle. The week's top-upvoted valid route becomes Sunday's daily board.

Unfinished folds and your timer survive refreshing the same tab, and a clean 2D fallback keeps the puzzle playable if WebGL is unavailable.

## Ported from Foldline

Foldline Daily ports the puzzle engine from Himanshu's [original WebXR game Foldline](https://foldline-meta-start-2026.vercel.app/). The Reddit Game of the Day hackathon opened Nov 11, 2026. The dated history below distinguishes the original game from the Reddit build:

- **Sep 29, 2026:** original hinge geometry, fold states, solver, overlap check, and docking test.
- **Oct 21, 2026:** original daily rotation and level set.
- **Oct 25, 2026:** original flat-screen controls and styling, publicly hosted as `2026-10-25-first-five-v4`.
- **Nov 12, 2026:** an unpublished dependency-only patch to the original, with no gameplay changes.
- **Nov 15, 2026:** ported the engine and tests, then built the daily generator, mobile controls, three.js view, Devvit server, scoring, Community Routes, and Reddit integrations.

See [Port details](docs/development.md#port-boundary).

## Try it locally

Requires Node.js 24.18 or later:

```sh
npm ci && npm run harness -- --open /src/client/game.html
```

This opens the local puzzle with a simulated Reddit backend.

## Under the hood

- **Architecture:** Devvit Web Interactive Post with a lightweight Canvas inline launch card (`splash.html`), a React + Three.js expanded board (`game.html`) with automatic 2D Canvas fallback, and a Hono + Devvit Redis server (`src/server/`). Every submitted solve is deterministically replayed on the server through the shared engine before recording scores, fold distributions, leaderboards, streaks, and streak flair (**Crease** at 3 days, **Pleat** at 7, **Origami** at 30).
- **Daily automation & moderator tools:** A scheduled Devvit task releases each day's seeded board in the subreddit's configured timezone; moderator menu actions cover posting on demand, regenerating a board, skipping a day without breaking streaks, and backfilling dates.
- **Devvit listing slug:** The game is **Foldline Daily**. Its Devvit listing slug is `contrarian-daily` ([app listing](https://developers.reddit.com/apps/contrarian-daily)), the ID Reddit assigned on initial upload; Reddit slugs cannot be renamed ([details](docs/development.md#devvit-app-name)).
- **Verification & links:** Exact live Reddit records, multi-account leaderboard scans, and caveats live in [PROOF.md](PROOF.md), [Development](docs/development.md), [Playtest](docs/playtest.md), and [License](LICENSE).
