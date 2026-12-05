# Judge proof

A paper-folding puzzle inside a Reddit post.

[Open the submitted Reddit post](https://www.reddit.com/r/FoldlineDaily/comments/1y1uv2a/).

| Claim | Evidence | How to verify |
| --- | --- | --- |
| Judges can open the installed game and replay a local solve. | [Open evidence](docs/DEVPOST.md) | Inspect the submitted Reddit post and [58.5-second local harness video](https://youtu.be/WoT1h9iPjf4). |

**Limits.** The video is not a full live Reddit run. A fresh-account solve and on-platform moderation checks remain open.

## Owner test accounts

On December 2, 2026, at 390px, `u/jhahimanshu653` opened the [Day 1 board](docs/evidence/owner-primary-390.png). In a separate signed-in Chrome profile, `u/Sad-Magazine9819` opened an [existing Day 1 result](docs/evidence/owner-secondary-390.png) showing seven folds (par seven) and “1st of 2 so far.” This verifies that the live result displayed a two-entry comparison, not that both owner accounts submitted those entries in this check. No new solve or comment was submitted.

On December 3, 2026 UTC, the public Day 1 post was checked again at 390px in a normal cloud browser. The signed-in `u/Sad-Magazine9819` receipt shows the existing seven-fold result, “Right on par,” “1st of 2 so far,” and the comparison distribution: [signed-in result](docs/evidence/live-day-1-signed-in-result-390.png). In a signed-out session, the same public puzzle was then played through the real post and solved in seven folds without commenting or voting. The [signed-out result](docs/evidence/live-day-1-signed-out-solve-390.png) shows “Right on par,” the seven-square spoiler-free comment preview, and the prompt “Log in to comment this result, keep your streak, and join the leaderboard.” The live leaderboard visible to that session had two entries: `Sad-Magazine9819` in seven folds and `mumtio` in nine folds. This verifies signed-out play through the result/sign-in prompt and a populated leaderboard; the signed-in receipt is still an owner test account, not an independent fresh-player submission.

On December 5, 2026 UTC, `u/Sad-Magazine9819` solved live Day 15 in seven folds against par seven. The real server returned a first-finisher receipt in 8.12 seconds, streak 1 and leaderboard rank 1; the Reddit UI also replayed the seven-fold solution. The [real Reddit capture](https://youtu.be/bgD9FaX4cG0) shows that server-verified state. The input was a valid scripted solution submitted through the live webview API, so it is server evidence rather than human performance evidence. Later on December 5, 2026 UTC, `u/jhahimanshu653` also solved live Day 15 in seven folds. The real server returned a scored result in 8.109 seconds, streak 1, field total 2, standing “1st of 2 so far”, and `/api/leaderboard` listed `jhahimanshu653` rank 1 at 8.109 seconds and `Sad-Magazine9819` rank 2 at 8.120 seconds. Both Day 15 solves used valid scripted inputs through the live webview API, so this is server-verified two-owner leaderboard evidence rather than independent human performance.

Later on December 5, 2026 UTC, a read-only scan of `/api/leaderboard` across all fifteen live archived daily posts found `mumtio` on five leaderboards: rank 2 at 9 folds on Day 1, and rank 1 on Day 6 at 5 folds, Day 7 at 6 folds, Day 10 at 2 folds and Day 11 at 3 folds. The raw server rows are in [live-leaderboard-scan-2026-12-05.json](docs/evidence/live-leaderboard-scan-2026-12-05.json). `mumtio` is outside the two documented owner test accounts, so this is server-recorded repeat outside participation. The scan does not show how those solves were input and does not prove human performance.
