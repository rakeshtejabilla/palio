import { FindOperator, Raw } from 'typeorm';
import { E_Blooms } from '../../local/user-question-stats/enums/blooms.enum';
import { E_Verdict } from '../../local/user-question-stats/enums/verdict.enum';
import { SubmitAnswersResponse } from '../../local/user-question-stats/dto/submit-answers-response.dto';

// Quiz rules shared by the local server and the cloud, so both behave the same.

/** Marks answers saved because the student left before 3 in a row */
export const LEFT_EARLY = { left_early: true };

/** Answers saved on leaving are counted, but never decide the level */
export const notLeftEarly = (): FindOperator<any> =>
  Raw((column) => `(${column} ->> 'left_early') IS NULL`);

interface LastResult {
  blooms_id?: number;
  verdict?: string;
}

/** Level to save for a result of 3 correct (passed) or 3 wrong (failed) */
export function nextLevel(verdict: E_Verdict, last?: LastResult | null): number {
  const current = last?.blooms_id;
  if (!current) return E_Blooms.MIN_BLOOMS;
  if (verdict === E_Verdict.PASSED) {
    return last.verdict === E_Verdict.FAILED
      ? current
      : Math.min(current + 1, E_Blooms.MAX_BLOOMS);
  }
  return last.verdict === E_Verdict.PASSED
    ? current // don't drop level if previously passed
    : Math.max(current - 1, E_Blooms.MIN_BLOOMS);
}

export function levelResponse(
  verdict: E_Verdict,
  savedLevel: number,
  last?: LastResult | null,
): SubmitAnswersResponse {
  if (verdict === E_Verdict.PASSED && savedLevel === E_Blooms.MAX_BLOOMS) {
    return { message: '🎉 Congrats! You have mastered this topic.' };
  }
  return {
    message: 'Saved',
    blooms_id: savedLevel,
    redirect: verdict === E_Verdict.FAILED && last?.blooms_id === 1,
  };
}

// Same comparison as the quiz page
const normalize = (text: string) =>
  text.replace(/\^{/g, '^').replace(/}/g, '').trim();

/** Whether this one answer is right, whatever the result of its group was */
export function isAnswerCorrect(row: {
  answer?: string;
  selected_answer?: string;
  verdict?: string;
}): boolean {
  if (!row.answer) {
    return ['passed', 'correct'].includes(row.verdict?.toLowerCase());
  }
  return (
    !!row.selected_answer &&
    normalize(row.selected_answer) === normalize(row.answer)
  );
}
