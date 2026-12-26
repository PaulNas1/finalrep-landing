// Same maths as the FinalRep app (LastRep/services/personalRecordsService.ts):
// the estimate is the average of the Epley and Brzycki formulas.

export function epley(weight: number, reps: number): number {
  if (reps === 1) return weight
  return weight * (1 + reps / 30)
}

export function brzycki(weight: number, reps: number): number {
  if (reps === 1) return weight
  if (reps > 36) return weight // the formula breaks down past 36 reps
  return weight * (36 / (37 - reps))
}

export function estimated1RM(weight: number, reps: number): number {
  return Math.round((epley(weight, reps) + brzycki(weight, reps)) / 2)
}

/** The warm-up steps the app's 1RM Test walks you through */
export const TEST_WARMUPS = [
  { percent: 50, reps: 8 },
  { percent: 70, reps: 5 },
  { percent: 80, reps: 3 },
  { percent: 90, reps: 1 },
]

/** Nearest half, as the app rounds warm-up weights */
export const roundHalf = (n: number) => Math.round(n * 2) / 2
