// Copied from the FinalRep app (LastRep/utils/progression.ts). Keep in sync: scripts/check-app-logic.mjs.
/**
 * Weight suggestions (progressive overload, "double progression").
 *
 * If every working set last session reached the top of the target rep range,
 * suggest last session's weight plus the user's weight increment, with reps
 * back at the bottom of the range. Otherwise suggest repeating last session.
 *
 * An untouched set logs what it shows when ticked, on the phone (SetRow) and
 * on the Apple Watch (services/watchService.ts), so both use suggestSet().
 *
 * Pure (no imports) so scripts/test-progression.mjs can run it in plain Node.
 */

export interface PreviousSet {
  weight: number;
  reps: number;
}

export interface SetSuggestion {
  weight: number; // 0 = nothing to suggest (no history, or bodyweight)
  reps: number;
  increased: boolean; // last session's weight plus the increment
}

/** Every working set last session (warm-ups excluded) reached the top of the range */
export function earnedWeightIncrease(previous: PreviousSet[] | undefined, targetRepsMax: number): boolean {
  if (!previous || previous.length === 0 || !(targetRepsMax > 0)) return false;
  return previous.every((s) => s.reps >= targetRepsMax);
}

/** Last session's set in the same position, or its last set when today has more sets */
export function previousSetAt(previous: PreviousSet[] | undefined, index: number): PreviousSet | undefined {
  if (!previous || previous.length === 0) return undefined;
  return previous[index] ?? previous[previous.length - 1];
}

/** What set `index` of an exercise shows, and logs if ticked untouched */
export function suggestSet(
  previous: PreviousSet[] | undefined,
  index: number,
  targetRepsMin: number,
  targetRepsMax: number,
  increment: number
): SetSuggestion {
  const last = previousSetAt(previous, index);
  if (!last) return { weight: 0, reps: targetRepsMin, increased: false };
  // Bodyweight sets (0) progress with reps, never with added weight
  if (last.weight > 0 && increment > 0 && earnedWeightIncrease(previous, targetRepsMax)) {
    return { weight: roundWeight(last.weight + increment), reps: targetRepsMin, increased: true };
  }
  return { weight: last.weight, reps: last.reps || targetRepsMin, increased: false };
}

/** What the exercise card says: going up today, the target to reach first, or nothing */
export function progressionHint(
  previous: PreviousSet[] | undefined,
  targetRepsMax: number
): 'increase' | 'repeat' | null {
  if (!previous || !previous.some((s) => s.weight > 0) || !(targetRepsMax > 0)) return null;
  return earnedWeightIncrease(previous, targetRepsMax) ? 'increase' : 'repeat';
}

// Increments are free text in Preferences: 50.2 + 0.1 would show 50.300000000000004
const roundWeight = (weight: number) => Math.round(weight * 100) / 100;
