import { E_Verdict } from '../../local/user-question-stats/enums/verdict.enum';
import { isAnswerCorrect, levelResponse, nextLevel } from './quiz-level.util';

const { PASSED, FAILED } = E_Verdict;

/** Plays a list of results and returns the level and response after each */
function play(results: E_Verdict[]) {
  let last: { blooms_id: number; verdict: string } | undefined;
  return results.map((verdict) => {
    const level = nextLevel(verdict, last);
    const response = levelResponse(verdict, level, last);
    last = { blooms_id: level, verdict };
    return { level, response };
  });
}

describe('quiz levels', () => {
  it('masters a topic after 6 passes', () => {
    const steps = play(Array(6).fill(PASSED));
    expect(steps.map((s) => s.level)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(steps[4].response.message).toBe('Saved');
    expect(steps[5].response.message).toContain('mastered');
  });

  it('keeps the level on the first fail, then drops; a pass recovers first', () => {
    const levels = play([PASSED, PASSED, PASSED, FAILED, FAILED, PASSED, PASSED]);
    expect(levels.map((s) => s.level)).toEqual([1, 2, 3, 3, 2, 2, 3]);
  });

  it('sends to learning on a fail at level 1, not on the first result', () => {
    const steps = play([FAILED, FAILED]);
    expect(steps.map((s) => s.response.redirect)).toEqual([false, true]);
  });
});

describe('isAnswerCorrect', () => {
  it('ignores the result of the group', () => {
    expect(isAnswerCorrect({ answer: 'tray', selected_answer: 'tray ', verdict: 'failed' })).toBe(true);
    expect(isAnswerCorrect({ answer: 'tray', selected_answer: 'plate', verdict: 'passed' })).toBe(false);
    expect(isAnswerCorrect({ answer: 'x^{2}', selected_answer: 'x^2' })).toBe(true);
    expect(isAnswerCorrect({ answer: 'tray' })).toBe(false);
  });

  it('uses the saved result when the right answer is unknown', () => {
    expect(isAnswerCorrect({ verdict: 'passed' })).toBe(true);
    expect(isAnswerCorrect({ verdict: 'failed' })).toBe(false);
  });
});
