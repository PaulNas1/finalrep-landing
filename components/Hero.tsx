'use client'

import { useState } from 'react'
import Barbell from './Barbell'
import Stepper from './Stepper'
import StoreLink from './StoreLink'
import { trackDemo } from '@/lib/analytics'
import { plateSummary, platesFor, type WeightUnit } from '@/lib/app/plates'
import { progressionHint, suggestSet, type PreviousSet } from '@/lib/app/progression'

const SETS = 3
const RANGE = { min: 6, max: 8 }
const LIMITS = { kg: { min: 20, max: 300, step: 2.5, start: 100 }, lbs: { min: 45, max: 600, step: 5, start: 225 } }

/** Heavier bar, wider type */
export const widthFor = (weight: number, unit: WeightUnit) => {
  const kg = unit === 'kg' ? weight : weight / 2.2046
  return Math.round(78 + Math.min(1, Math.max(0, (kg - 20) / 160)) * 47)
}

/**
 * A working set logger. The plates come from the app's plate calculator and the
 * "add weight next time" call comes from its weight suggestions, so the site behaves
 * the way the app does.
 */
export default function Hero() {
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [weight, setWeight] = useState(LIMITS.kg.start)
  const [reps, setReps] = useState(8)
  const [logged, setLogged] = useState<PreviousSet[]>([])
  const [lifts, setLifts] = useState(0)

  const limit = LIMITS[unit]
  const done = logged.length === SETS
  const next = suggestSet(logged, 0, RANGE.min, RANGE.max, limit.step)
  const goesUp = done && progressionHint(logged, RANGE.max) === 'increase'

  const changeUnit = (to: WeightUnit) => {
    if (to === unit) return
    const converted = to === 'lbs' ? weight * 2.2046 : weight / 2.2046
    const { min, max, step } = LIMITS[to]
    setUnit(to)
    setWeight(Math.min(max, Math.max(min, Math.round(converted / step) * step)))
    setLogged([])
  }

  const press = () => {
    trackDemo('hero_bar')
    if (done) {
      setWeight(Math.min(limit.max, next.weight))
      setReps(next.reps)
      setLogged([])
      return
    }
    setLogged([...logged, { weight, reps }])
    setLifts(lifts + 1)
  }

  let message = `Target: ${SETS} sets of ${RANGE.min} to ${RANGE.max}. Hit ${RANGE.max} on all of them and the weight goes up.`
  if (done && goesUp) message = `Every set hit ${RANGE.max}. Next session: ${next.weight} ${unit}.`
  else if (done) message = `Same weight next session. Get every set to ${RANGE.max} and it goes up ${limit.step} ${unit}.`
  else if (logged.length > 0) message = `${SETS - logged.length} to go.`

  return (
    <section className="hero">
      <Barbell perSide={platesFor(weight, unit)?.perSide ?? []} unit={unit} reps={lifts} followScroll className="hero-bar" />

      <div className="wrap hero-in">
        <h1 className="wide">
          <span>Track every rep.</span> <span>Beat every set.</span>
        </h1>
        <div className="hero-pitch">
          <p>The gym log that tells you when to add weight, and which plates to put&nbsp;on.</p>
          <StoreLink placement="hero" className="btn btn-rep btn-lg" />
          <small>Free for iPhone, iPad and Apple Watch</small>
        </div>

        <div className="rig">
          <div className="rig-load">
            <Stepper
              label={`weight in ${unit}`}
              className="stepper-xl"
              onStep={(d) => {
                trackDemo('hero_bar')
                setWeight((w) => Math.min(limit.max, Math.max(limit.min, w + d * limit.step)))
              }}
            >
              <b style={{ fontStretch: `${widthFor(weight, unit)}%` }}>{weight}</b>
            </Stepper>
            <div className="seg" role="group" aria-label="Units">
              {(['kg', 'lbs'] as const).map((u) => (
                <button key={u} type="button" aria-pressed={unit === u} onClick={() => changeUnit(u)}>{u === 'lbs' ? 'lb' : u}</button>
              ))}
            </div>
          </div>
          <p className="rig-plates">{plateSummary(weight, unit)?.replace(' · ', ', ')}</p>
          <div className="rig-sets">
            <Stepper label="reps" onStep={(d) => setReps((r) => Math.min(20, Math.max(1, r + d)))}>
              <b>{reps}</b> {reps === 1 ? 'rep' : 'reps'}
            </Stepper>
            <button type="button" className="btn btn-chalk" onClick={press}>
              {done ? (goesUp ? `Load ${next.weight} ${unit}` : 'Go again') : `Log set ${logged.length + 1}`}
            </button>
            <ol className="ticks" aria-label="Sets logged">
              {Array.from({ length: SETS }, (_, i) => (
                <li key={i} data-done={i < logged.length || undefined}>
                  {i < logged.length ? logged[i].reps : i + 1}
                  <span className="sr">{i < logged.length ? ' reps logged' : ' not logged yet'}</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="rig-say" aria-live="polite" data-up={goesUp || undefined}>{message}</p>
        </div>
      </div>
    </section>
  )
}
