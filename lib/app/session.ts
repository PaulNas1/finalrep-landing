// A small version of the app's Workout Generator (LastRep/services/workoutGenerator.ts).
// Rep ranges, rest times, the time budget and the movement order are the app's own;
// the exercise pool is a hand-picked set from its library, best-known lifts first.

export type Goal = 'strength' | 'hypertrophy' | 'conditioning'
export type Focus = 'full_body' | 'push' | 'pull' | 'legs'
export type Kit =
  | 'barbell' | 'dumbbell' | 'cable' | 'machine' | 'kettlebell' | 'band' | 'body' | 'bench' | 'bar'

export const GOALS: { value: Goal; label: string }[] = [
  { value: 'strength', label: 'Strength' },
  { value: 'hypertrophy', label: 'Build muscle' },
  { value: 'conditioning', label: 'Conditioning' },
]
export const FOCUSES: { value: Focus; label: string }[] = [
  { value: 'full_body', label: 'Full body' },
  { value: 'push', label: 'Push' },
  { value: 'pull', label: 'Pull' },
  { value: 'legs', label: 'Legs' },
]
export const MINUTES = [30, 45, 60]

/** `count` = exercises in the app's 1,324-exercise library that use this equipment */
export const KITS: { value: Kit; label: string; count: number }[] = [
  { value: 'barbell', label: 'Barbell', count: 156 },
  { value: 'dumbbell', label: 'Dumbbells', count: 285 },
  { value: 'cable', label: 'Cables', count: 157 },
  { value: 'machine', label: 'Machines', count: 144 },
  { value: 'kettlebell', label: 'Kettlebells', count: 41 },
  { value: 'band', label: 'Bands', count: 61 },
  { value: 'body', label: 'Bodyweight', count: 324 },
  { value: 'bench', label: 'Bench', count: 0 },
  { value: 'bar', label: 'Pull-up bar', count: 0 },
]

const REPS: Record<Goal, { min: number; max: number }> = {
  strength: { min: 4, max: 6 },
  hypertrophy: { min: 8, max: 12 },
  conditioning: { min: 12, max: 20 },
}
const REST: Record<Goal, number> = { strength: 180, hypertrophy: 90, conditioning: 45 }

const WARMUP_SECONDS = 5 * 60
const SET_ACTIVE_SECONDS = 40
const TRANSITION_SECONDS = 30

type Movement =
  | 'squat' | 'lunge' | 'hinge' | 'leg_curl' | 'leg_extension' | 'calf' | 'chest_press' | 'chest_fly'
  | 'overhead_press' | 'shoulder_raise' | 'row' | 'pull_up' | 'curl' | 'triceps' | 'core' | 'shrug'

const SLOTS: Record<Focus, Movement[]> = {
  full_body: ['squat', 'chest_press', 'row', 'hinge', 'overhead_press', 'pull_up', 'lunge', 'curl', 'triceps', 'core'],
  push: ['chest_press', 'overhead_press', 'chest_fly', 'shoulder_raise', 'triceps', 'chest_press', 'triceps'],
  pull: ['pull_up', 'row', 'curl', 'shrug', 'row', 'curl'],
  legs: ['squat', 'hinge', 'lunge', 'leg_curl', 'leg_extension', 'calf', 'core'],
}

type Lift = [name: string, movement: Movement, kit: Kit, needs?: 'bench' | 'bar']

const POOL: Lift[] = [
  ['Barbell back squat', 'squat', 'barbell'], ['Leg press', 'squat', 'machine'], ['Dumbbell goblet squat', 'squat', 'dumbbell'],
  ['Kettlebell goblet squat', 'squat', 'kettlebell'], ['Band squat', 'squat', 'band'], ['One-leg squat', 'squat', 'body'],
  ['Barbell bench press', 'chest_press', 'barbell', 'bench'], ['Dumbbell bench press', 'chest_press', 'dumbbell', 'bench'],
  ['Machine chest press', 'chest_press', 'machine'], ['Push-up', 'chest_press', 'body'],
  ['Dumbbell incline bench press', 'chest_press', 'dumbbell', 'bench'], ['Cable chest press', 'chest_press', 'cable'],
  ['Band chest press', 'chest_press', 'band'], ['Diamond push-up', 'chest_press', 'body'],
  ['Barbell bent over row', 'row', 'barbell'], ['Cable seated row', 'row', 'cable'], ['Dumbbell bent over row', 'row', 'dumbbell'],
  ['Machine seated row', 'row', 'machine'], ['Kettlebell two-arm row', 'row', 'kettlebell'], ['One-arm dumbbell row', 'row', 'dumbbell'],
  ['Band seated row', 'row', 'band'], ['Inverted row', 'row', 'body', 'bar'],
  ['Barbell Romanian deadlift', 'hinge', 'barbell'], ['Dumbbell Romanian deadlift', 'hinge', 'dumbbell'],
  ['Kettlebell swing', 'hinge', 'kettlebell'], ['Cable pull through', 'hinge', 'cable'], ['Band stiff leg deadlift', 'hinge', 'band'],
  ['Glute bridge march', 'hinge', 'body'],
  ['Barbell seated overhead press', 'overhead_press', 'barbell', 'bench'], ['Dumbbell overhead press', 'overhead_press', 'dumbbell'],
  ['Kettlebell seated press', 'overhead_press', 'kettlebell'], ['Cable shoulder press', 'overhead_press', 'cable'],
  ['Band shoulder press', 'overhead_press', 'band'], ['Pike-to-cobra push-up', 'overhead_press', 'body'],
  ['Pull-up', 'pull_up', 'body', 'bar'], ['Lat pulldown', 'pull_up', 'cable'], ['Machine front pulldown', 'pull_up', 'machine'],
  ['Band close-grip pulldown', 'pull_up', 'band'],
  ['Dumbbell lunge', 'lunge', 'dumbbell'], ['Barbell lunge', 'lunge', 'barbell'], ['Walking lunge', 'lunge', 'body'],
  ['Barbell curl', 'curl', 'barbell'], ['Dumbbell hammer curl', 'curl', 'dumbbell'], ['Cable curl', 'curl', 'cable'],
  ['Dumbbell biceps curl', 'curl', 'dumbbell'], ['Machine preacher curl', 'curl', 'machine'], ['Band alternating biceps curl', 'curl', 'band'],
  ['Cable triceps pushdown', 'triceps', 'cable'], ['Lying triceps extension', 'triceps', 'barbell', 'bench'],
  ['Triceps kickback', 'triceps', 'dumbbell'], ['Triceps dip', 'triceps', 'body', 'bench'], ['Machine seated dip', 'triceps', 'machine'],
  ['Band side triceps extension', 'triceps', 'band'], ['Kneeling triceps extension', 'triceps', 'body'],
  ['Dumbbell fly', 'chest_fly', 'dumbbell', 'bench'], ['Cable middle fly', 'chest_fly', 'cable'], ['Machine seated fly', 'chest_fly', 'machine'],
  ['Dumbbell lateral raise', 'shoulder_raise', 'dumbbell'], ['Cable lateral raise', 'shoulder_raise', 'cable'],
  ['Machine lateral raise', 'shoulder_raise', 'machine'], ['Band front lateral raise', 'shoulder_raise', 'band'],
  ['Lying leg curl', 'leg_curl', 'machine'], ['Leg extension', 'leg_extension', 'machine'],
  ['Standing calf raise', 'calf', 'body'], ['Machine standing calf raise', 'calf', 'machine'],
  ['Dead bug', 'core', 'body'], ['Kneeling cable crunch', 'core', 'cable'], ['Crunch', 'core', 'body'],
  ['Barbell shrug', 'shrug', 'barbell'], ['Dumbbell shrug', 'shrug', 'dumbbell'], ['Cable shrug', 'shrug', 'cable'],
]

export type BuiltSession = {
  exercises: { name: string; kit: Kit }[]
  sets: number
  reps: { min: number; max: number }
  rest: number
  matching: number
}

export function buildSession(kits: Set<Kit>, goal: Goal, focus: Focus, minutes: number): BuiltSession {
  const rest = REST[goal]
  const sets = goal === 'strength' ? 4 : 3
  const perExercise = sets * SET_ACTIVE_SECONDS + (sets - 1) * rest + TRANSITION_SECONDS
  const raw = Math.floor((minutes * 60 - WARMUP_SECONDS) / perExercise)
  const count = focus === 'full_body' ? Math.max(4, Math.min(8, raw)) : Math.max(3, Math.min(6, raw))

  // As in the app: a gym with machines or cables has benches and a pull-up bar
  const isGym = kits.has('machine') || kits.has('cable')
  const has = (need?: 'bench' | 'bar') => !need || isGym || kits.has(need)
  const pool = POOL.filter(([, , kit, need]) => kits.has(kit) && has(need))

  const exercises: { name: string; kit: Kit }[] = []
  let added = true
  while (exercises.length < count && added) {
    added = false
    for (const movement of SLOTS[focus]) {
      if (exercises.length >= count) break
      const pick = pool.find(([name, m]) => m === movement && !exercises.some((e) => e.name === name))
      if (pick) {
        exercises.push({ name: pick[0], kit: pick[2] })
        added = true
      }
    }
  }
  const matching = KITS.reduce((sum, k) => sum + (kits.has(k.value) ? k.count : 0), 0)
  return { exercises, sets, reps: REPS[goal], rest, matching }
}
