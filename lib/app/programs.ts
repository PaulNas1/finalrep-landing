// Generated from the FinalRep app (LastRep/data/programs.ts): same programs, sets, reps and rest.
// Exercise names are reworded for reading on the web.

export type ProgramExercise = { name: string; sets: number; min: number; max: number; rest: number }
export type ProgramWorkout = { name: string; exercises: ProgramExercise[] }
export type Program = {
  slug: string
  name: string
  summary: string
  level: string
  days: string
  equipment: string
  premium: boolean
  workouts: ProgramWorkout[]
}

export const PROGRAMS: Program[] = [
  {
    "slug": "full-body-starter",
    "name": "Full Body Starter",
    "summary": "Two full-body workouts to alternate three days a week. The simplest way to start lifting.",
    "level": "Beginner",
    "days": "3",
    "equipment": "Full gym",
    "premium": false,
    "workouts": [
      {
        "name": "Full Body Starter A",
        "exercises": [
          { name: "Barbell back squat", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Barbell bench press", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Cable seated row", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell overhead press", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell biceps curl", sets: 2, min: 10, max: 12, rest: 60 },
          { name: "Dead bug", sets: 2, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Full Body Starter B",
        "exercises": [
          { name: "Barbell Romanian deadlift", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Dumbbell incline bench press", sets: 3, min: 8, max: 12, rest: 90 },
          { name: "Lat pulldown", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell lunge", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Cable triceps pushdown", sets: 2, min: 10, max: 12, rest: 60 },
          { name: "Crunch", sets: 2, min: 12, max: 15, rest: 60 }
        ]
      }
    ]
  },
  {
    "slug": "dumbbell-only",
    "name": "Dumbbell Only",
    "summary": "Three full-body workouts using nothing but a pair of dumbbells. Built for home training.",
    "level": "Beginner",
    "days": "3",
    "equipment": "Dumbbells",
    "premium": false,
    "workouts": [
      {
        "name": "Dumbbell Full Body A",
        "exercises": [
          { name: "Dumbbell goblet squat", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Push-up", sets: 3, min: 8, max: 15, rest: 90 },
          { name: "Dumbbell bent over row", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell overhead press", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell biceps curl", sets: 2, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Dumbbell Full Body B",
        "exercises": [
          { name: "Dumbbell Romanian deadlift", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell lunge", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "One-arm dumbbell row", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell lateral raise", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Triceps kickback", sets: 2, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Dumbbell Full Body C",
        "exercises": [
          { name: "Dumbbell squat", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell hammer-grip press", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell deadlift", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell Arnold press", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell hammer curl", sets: 2, min: 10, max: 12, rest: 60 }
        ]
      }
    ]
  },
  {
    "slug": "bodyweight-basics",
    "name": "Bodyweight Basics",
    "summary": "Two no-equipment workouts you can do anywhere. A good start, or a fallback when travelling.",
    "level": "Beginner",
    "days": "3",
    "equipment": "No equipment",
    "premium": false,
    "workouts": [
      {
        "name": "Bodyweight A",
        "exercises": [
          { name: "Split squat", sets: 3, min: 10, max: 15, rest: 60 },
          { name: "Push-up", sets: 3, min: 8, max: 15, rest: 60 },
          { name: "Glute bridge march", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Dead bug", sets: 3, min: 10, max: 12, rest: 45 }
        ]
      },
      {
        "name": "Bodyweight B",
        "exercises": [
          { name: "Walking lunge", sets: 3, min: 10, max: 15, rest: 60 },
          { name: "Push-up", sets: 3, min: 8, max: 15, rest: 60 },
          { name: "Standing calf raise", sets: 3, min: 15, max: 20, rest: 45 },
          { name: "Crunch", sets: 3, min: 12, max: 15, rest: 45 }
        ]
      }
    ]
  },
  {
    "slug": "five-by-five",
    "name": "5×5 Strength",
    "summary": "Two barbell workouts built on five heavy sets of five. Add a little weight each session.",
    "level": "Beginner",
    "days": "3",
    "equipment": "Full gym",
    "premium": true,
    "workouts": [
      {
        "name": "5×5 Strength A",
        "exercises": [
          { name: "Barbell back squat", sets: 5, min: 5, max: 5, rest: 180 },
          { name: "Barbell bench press", sets: 5, min: 5, max: 5, rest: 180 },
          { name: "Barbell bent over row", sets: 5, min: 5, max: 5, rest: 180 }
        ]
      },
      {
        "name": "5×5 Strength B",
        "exercises": [
          { name: "Barbell back squat", sets: 5, min: 5, max: 5, rest: 180 },
          { name: "Barbell seated overhead press", sets: 5, min: 5, max: 5, rest: 180 },
          { name: "Barbell deadlift", sets: 1, min: 5, max: 5, rest: 180 }
        ]
      }
    ]
  },
  {
    "slug": "upper-lower",
    "name": "Upper / Lower",
    "summary": "Four workouts a week: two upper-body, two lower-body. A balanced step up from full-body training.",
    "level": "Intermediate",
    "days": "4",
    "equipment": "Full gym",
    "premium": true,
    "workouts": [
      {
        "name": "Upper A",
        "exercises": [
          { name: "Barbell bench press", sets: 4, min: 6, max: 8, rest: 150 },
          { name: "Barbell bent over row", sets: 4, min: 6, max: 8, rest: 150 },
          { name: "Dumbbell overhead press", sets: 3, min: 8, max: 10, rest: 90 },
          { name: "Lat pulldown", sets: 3, min: 8, max: 12, rest: 90 },
          { name: "Barbell curl", sets: 3, min: 10, max: 12, rest: 60 },
          { name: "Cable triceps pushdown", sets: 3, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Lower A",
        "exercises": [
          { name: "Barbell back squat", sets: 4, min: 6, max: 8, rest: 150 },
          { name: "Barbell Romanian deadlift", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Leg press", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Lying leg curl", sets: 3, min: 10, max: 12, rest: 60 },
          { name: "Standing calf raise", sets: 3, min: 12, max: 15, rest: 60 }
        ]
      },
      {
        "name": "Upper B",
        "exercises": [
          { name: "Dumbbell incline bench press", sets: 4, min: 8, max: 10, rest: 120 },
          { name: "Cable seated row", sets: 4, min: 8, max: 10, rest: 120 },
          { name: "Dumbbell lateral raise", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Chin-up", sets: 3, min: 6, max: 10, rest: 120 },
          { name: "Dumbbell hammer curl", sets: 3, min: 10, max: 12, rest: 60 },
          { name: "Lying triceps extension", sets: 3, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Lower B",
        "exercises": [
          { name: "Barbell deadlift", sets: 3, min: 5, max: 6, rest: 180 },
          { name: "Barbell front squat", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Dumbbell lunge", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Leg extension", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Hanging leg raise", sets: 3, min: 10, max: 12, rest: 60 }
        ]
      }
    ]
  },
  {
    "slug": "push-pull-legs",
    "name": "Push Pull Legs",
    "summary": "The classic split: pushing muscles, pulling muscles, then legs. Run it once a week or twice.",
    "level": "Intermediate",
    "days": "3–6",
    "equipment": "Full gym",
    "premium": true,
    "workouts": [
      {
        "name": "Push",
        "exercises": [
          { name: "Barbell bench press", sets: 4, min: 6, max: 8, rest: 150 },
          { name: "Barbell seated overhead press", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Dumbbell incline bench press", sets: 3, min: 8, max: 12, rest: 90 },
          { name: "Dumbbell lateral raise", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Cable triceps pushdown", sets: 3, min: 10, max: 12, rest: 60 },
          { name: "Lying triceps extension", sets: 3, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Pull",
        "exercises": [
          { name: "Pull-up", sets: 4, min: 6, max: 10, rest: 150 },
          { name: "Barbell bent over row", sets: 4, min: 6, max: 8, rest: 150 },
          { name: "Cable seated row", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Dumbbell reverse fly", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Barbell curl", sets: 3, min: 8, max: 12, rest: 60 },
          { name: "Dumbbell hammer curl", sets: 3, min: 10, max: 12, rest: 60 }
        ]
      },
      {
        "name": "Legs",
        "exercises": [
          { name: "Barbell back squat", sets: 4, min: 6, max: 8, rest: 180 },
          { name: "Barbell Romanian deadlift", sets: 3, min: 8, max: 10, rest: 120 },
          { name: "Leg press", sets: 3, min: 10, max: 12, rest: 90 },
          { name: "Lying leg curl", sets: 3, min: 10, max: 12, rest: 60 },
          { name: "Leg extension", sets: 3, min: 12, max: 15, rest: 60 },
          { name: "Standing calf raise", sets: 4, min: 12, max: 15, rest: 60 }
        ]
      }
    ]
  }
]

export const programBySlug = (slug: string) => PROGRAMS.find((p) => p.slug === slug)
