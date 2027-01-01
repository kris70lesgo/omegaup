import { types } from '../api_types';
import { RankingState } from './rankingStore';

export function courseScoreboard(
  initial: types.Scoreboard | undefined,
  ranking: Pick<RankingState, 'ranking' | 'lastTimeUpdated'>,
): types.Scoreboard | undefined {
  if (!initial) {
    return undefined;
  }
  return {
    ...initial,
    ranking: ranking.ranking,
    time: ranking.lastTimeUpdated ?? initial.time,
  };
}
