import Vue from 'vue';
import { mount } from '@vue/test-utils';
import { types } from '../api_types';
import rankingStore from './rankingStore';
import { courseScoreboard } from './course_scoreboard';

describe('course scoreboard', () => {
  const entry: types.ScoreboardRankingEntry = {
    classname: 'user-rank-unranked',
    country: 'MX',
    is_invited: true,
    problems: [],
    total: { points: 0, penalty: 0 },
    username: 'student',
  };
  const initial: types.Scoreboard = {
    problems: [],
    ranking: [entry],
    start_time: new Date(0),
    time: new Date(1000),
    title: 'Assignment',
  };

  it('keeps the scoreboard hidden when it is unavailable', () => {
    expect(courseScoreboard(undefined, rankingStore.state)).toBeUndefined();
  });

  it('shows the latest ranking and time when the socket updates the store', async () => {
    rankingStore.commit('updateRanking', initial.ranking);
    rankingStore.commit('updateLastTimeUpdated', initial.time);
    const wrapper = mount(
      Vue.extend({
        render(h) {
          const scoreboard = courseScoreboard(initial, rankingStore.state);
          return h('div', [
            String(scoreboard?.ranking[0].total.points),
            String(scoreboard?.time.getTime()),
          ]);
        },
      }),
    );
    try {
      expect(wrapper.text()).toBe('01000');
      rankingStore.commit('updateRanking', [
        { ...entry, total: { points: 50, penalty: 0 } },
      ]);
      rankingStore.commit('updateLastTimeUpdated', new Date(2000));
      await Vue.nextTick();
      expect(wrapper.text()).toBe('502000');
      expect(initial.ranking[0].total.points).toBe(0);
    } finally {
      wrapper.destroy();
    }
  });
});
