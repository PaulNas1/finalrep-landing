'use client'

import { useState } from 'react'
import { trackDemo } from '@/lib/analytics'
import { estimated1RM, roundHalf, TEST_WARMUPS } from '@/lib/app/oneRepMax'
import { widthFor } from './Hero'
import type { WeightUnit } from '@/lib/app/plates'

const PERCENTS = [95, 90, 85, 80, 75, 70, 65, 60]

export default function MaxCalculator() {
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [weightText, setWeight] = useState('100')
  const [repsText, setReps] = useState('5')
  const weight = Number(weightText.replace(',', '.'))
  const reps = Number(repsText)
  const ok = weight > 0 && weight <= 1500 && Number.isInteger(reps) && reps >= 1 && reps <= 20
  const max = ok ? estimated1RM(weight, reps) : null
  const name = unit === 'kg' ? 'kg' : 'lb'

  return (
    <>
      <div className="field-iron">
        <div className="wrap page-head">
          <h1 className="wide">1RM calculator</h1>
          <p className="lede">Enter a hard set you’ve done lately. You’ll get the most you could probably lift once.</p>
          <div className="max">
            <div className="calc-panel">
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <div className="field-num" style={{ width: 176 }}>
                  <label htmlFor="weight">Weight ({name})</label>
                  <input id="weight" inputMode="decimal" autoComplete="off" value={weightText} onChange={(e) => { trackDemo('1rm_calculator'); setWeight(e.target.value) }} />
                </div>
                <div className="field-num" style={{ width: 120 }}>
                  <label htmlFor="reps">Reps</label>
                  <input id="reps" inputMode="numeric" autoComplete="off" style={{ width: 120 }} value={repsText} onChange={(e) => { trackDemo('1rm_calculator'); setReps(e.target.value) }} />
                </div>
              </div>
              <div className="seg" role="group" aria-label="Units" style={{ justifySelf: 'start' }}>
                {(['kg', 'lbs'] as const).map((u) => <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)}>{u === 'lbs' ? 'lb' : u}</button>)}
              </div>
              <p style={{ minHeight: '3em' }}>{!ok ? 'Enter a weight, and between 1 and 20 reps.' : reps > 10 ? 'Estimates get rough past 10 reps. A heavier set of 3 to 6 gives a better number.' : 'Sets of 3 to 6 reps give the best estimate.'}</p>
            </div>
            <div className="max-out" aria-live="polite">
              <span>Estimated one-rep max</span>
              <output style={{ fontStretch: `${max ? widthFor(max, unit) : 78}%`, fontSize: max && max >= 1000 ? 'clamp(80px, 14vw, 220px)' : undefined }}>{max ?? '–'}{max && <small>{name}</small>}</output>
            </div>
          </div>
        </div>
      </div>
      <section className="field-chalk band">
        <div className="wrap two">
          <div>
            <h2>Training weights</h2>
            <p>What each percentage of that max works out to.</p>
            <table className="grid-table">
              <thead><tr><th scope="col">Percent</th><th scope="col">Weight</th></tr></thead>
              <tbody>{PERCENTS.map((p) => <tr key={p}><th scope="row">{p}%</th><td>{max ? `${roundHalf((max * p) / 100)} ${name}` : '–'}</td></tr>)}</tbody>
            </table>
          </div>
          <div>
            <h2>Warming up to test it</h2>
            <p>These are the steps the app’s 1RM Test takes you through before you go for it. Have someone spot you, or use the safety bars.</p>
            <table className="grid-table">
              <thead><tr><th scope="col">Step</th><th scope="col">Weight</th><th scope="col">Reps</th></tr></thead>
              <tbody>
                {TEST_WARMUPS.map((w) => <tr key={w.percent}><th scope="row">{w.percent}%</th><td>{max ? `${roundHalf((max * w.percent) / 100)} ${name}` : '–'}</td><td>{w.reps}</td></tr>)}
                <tr><th scope="row">Test</th><td>{max ? `${max} ${name}` : '–'}</td><td>1</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  )
}
