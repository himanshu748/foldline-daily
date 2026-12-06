import { reddit, redis } from '@devvit/web/server';
import type { ShareResponse } from '../../shared/api';
import type { PostInfo } from '../../shared/postdata';
import { shareText } from '../../shared/share';
import { ApiError } from './errors';
import { K } from './keys';
import { ensureThread, type PostId } from './postinfo';
import { loadResult, resultView } from './results';
import { countEvent } from './track';
import type { Player } from './users';

/**
 * Posts the player's spoiler-safe grid as a reply to the results thread. Runs
 * only when the player taps Share. Until the app is approved, Reddit posts
 * `runAs: 'USER'` comments from the app account for everyone except the app's
 * owner, so in that case the comment is edited to name the player.
 */
export async function shareResult(
  info: PostInfo,
  postId: PostId,
  board: string,
  player: Player,
  today: string
): Promise<ShareResponse> {
  const stored = await loadResult(board, player.id);
  if (!stored) throw new ApiError(400, 'no-result', 'Finish the puzzle before sharing a result.');
  const view = resultView(info, stored);
  const input = {
    label: info.kind === 'daily' ? `Foldline Day ${info.day}` : 'Foldline Community Route',
    folds: view.folds,
    par: view.par,
    ms: view.ms,
    grid: view.grid,
  };
  const text = shareText(input);
  if (await redis.hGet(K.shared(board), player.id)) return { type: 'share', status: 'already', asUser: true };
  const thread = await ensureThread(postId).catch(() => null);
  if (!thread) return { type: 'share', status: 'copy', text };
  if ((await redis.hSetNX(K.shared(board), player.id, 'pending')) !== 1)
    return { type: 'share', status: 'already', asUser: true };
  try {
    const comment = await reddit.submitComment({ id: thread, text, runAs: 'USER' });
    const asUser = comment.authorName === player.name;
    if (!asUser) {
      try {
        await comment.edit({ text: shareText({ ...input, onBehalfOf: player.name }) });
      } catch (error) {
        console.warn('Shared result could not be labelled with the player name:', error);
      }
    }
    await Promise.all([
      redis.hSet(K.shared(board), { [player.id]: comment.id }).catch((error: unknown) => {
        // Reddit already confirmed the post. Keep the claim to prevent a duplicate.
        console.warn('Share receipt could not be saved:', error);
      }),
      countEvent(today, 'share_comment').catch((error: unknown) =>
        console.warn('Share analytics could not be recorded:', error)
      ),
    ]);
    return { type: 'share', status: 'posted', asUser };
  } catch (error) {
    await redis.hDel(K.shared(board), [player.id]);
    console.warn('Result comment could not be posted:', error);
    return { type: 'share', status: 'copy', text };
  }
}
