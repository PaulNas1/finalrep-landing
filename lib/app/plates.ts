// Copied from the FinalRep app (LastRep/utils/plates.ts). Keep in sync: scripts/check-app-logic.mjs.
/**
 * Plate calculator: the plates to load on each side of a standard barbell
 * for a weight, in the user's unit (a 20 kg bar with 25–1.25 kg plates, or a
 * 45 lb bar with 45–2.5 lb plates). Shown under each set of a barbell exercise.
 *
 * Pure (no imports) so scripts/test-plates.mjs can run it in plain Node.
 */

export type WeightUnit = 'kg' | 'lbs';

const BAR: Record<WeightUnit, number> = { kg: 20, lbs: 45 };
const PLATES: Record<WeightUnit, number[]> = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lbs: [45, 35, 25, 10, 5, 2.5],
};

// Equipment that means a standard bar (EZ, Smith and trap bars weigh differently)
const BARBELL_EQUIPMENT = ['barbell', 'olympic barbell'];

export function isBarbellExercise(equipment: string | null | undefined): boolean {
  return !!equipment && BARBELL_EQUIPMENT.includes(equipment);
}

export interface PlateLoad {
  bar: number;
  perSide: number[]; // one side, heaviest first
  total: number; // what the loaded bar weighs: the weight, or the closest lighter one
}

/** Plates per side for `weight`; null below the bar */
export function platesFor(weight: number, unit: WeightUnit): PlateLoad | null {
  const bar = BAR[unit];
  if (!(weight >= bar)) return null;
  let remaining = (weight - bar) / 2;
  const perSide: number[] = [];
  // Greedy is exact here: the smallest plate divides every other one
  for (const plate of PLATES[unit]) {
    while (remaining >= plate - 1e-9) {
      perSide.push(plate);
      remaining -= plate;
    }
  }
  const total = Math.round((bar + 2 * perSide.reduce((sum, p) => sum + p, 0)) * 100) / 100;
  return { bar, perSide, total };
}

/** e.g. "20 + 10 per side · 20kg bar"; null when there's nothing to load */
export function plateSummary(weight: number, unit: WeightUnit): string | null {
  const load = platesFor(weight, unit);
  if (!load) return null;
  const bar = `${load.bar}${unit} bar`;
  const text = load.perSide.length > 0 ? `${load.perSide.join(' + ')} per side · ${bar}` : `Empty ${bar}`;
  // Standard plates can't make every weight (61 kg): say what this load makes
  return load.total === weight ? text : `${text} · makes ${load.total}${unit}`;
}
