'use client'

import { useState } from 'react'
import Barbell from './Barbell'
import Stepper from './Stepper'
import { trackDemo } from '@/lib/analytics'
import { platesFor, type WeightUnit } from '@/lib/app/plates'

const LIMITS = { kg: { bar: 20, max: 300, step: 2.5, quick: [60, 80, 100, 120, 140, 180] }, lbs: { bar: 45, max: 600, step: 5, quick: [135, 185, 225, 275, 315, 405] } }
const COLORS: Record<WeightUnit, Record<string, [string, string]>> = {
  kg: { 25: ['#c8171d', '#fff'], 20: ['#1450c4', '#fff'], 15: ['#f2b200', '#16130a'], 10: ['#12813f', '#fff'], 5: ['#fff', '#101113'], 2.5: ['#c8171d', '#fff'], 1.25: ['#a9adb5', '#101113'] },
  lbs: { 45: ['#1450c4', '#fff'], 35: ['#f2b200', '#16130a'], 25: ['#12813f', '#fff'], 10: ['#fff', '#101113'], 5: ['#1450c4', '#fff'], 2.5: ['#12813f', '#fff'] },
}

export default function PlateCalculator() {
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [text, setText] = useState('142.5')
  const limit = LIMITS[unit]
  const name = unit === 'kg' ? 'kg' : 'lb'
  const weight = Number(text.replace(',', '.'))
  const tooHeavy = weight > limit.max
  const load = tooHeavy ? null : platesFor(weight, unit)

  const set = (n: number) => {
    trackDemo('plate_calculator')
    setText(String(Math.min(limit.max, Math.max(limit.bar, n))))
  }
  const changeUnit = (to: WeightUnit) => {
    if (to === unit) return
    const { step, bar, max } = LIMITS[to]
    const n = Number.isFinite(weight) ? (to === 'lbs' ? weight * 2.2046 : weight / 2.2046) : bar
    setUnit(to)
    setText(String(Math.min(max, Math.max(bar, Math.round(n / step) * step))))
  }

  return (
    <div className="calc field-iron">
      <Barbell perSide={load?.perSide ?? []} unit={unit} className="calc-bar" />
      <div className="wrap calc-in">
        <h1 className="wide">Plate calculator</h1>
        <div className="calc-panel">
          <div className="field-num">
            <label htmlFor="total">Total weight, bar included</label>
            <input id="total" inputMode="decimal" autoComplete="off" value={text} onChange={(e) => { trackDemo('plate_calculator'); setText(e.target.value) }} />
            <Stepper label={`weight in ${name}`} className="stepper-bare" onStep={(d) => set((Number.isFinite(weight) ? weight : limit.bar) + d * limit.step)}>{null}</Stepper>
            <div className="seg" role="group" aria-label="Units">
              {(['kg', 'lbs'] as const).map((u) => <button key={u} type="button" aria-pressed={unit === u} onClick={() => changeUnit(u)}>{u === 'lbs' ? 'lb' : u}</button>)}
            </div>
          </div>
          <div className="quick" role="group" aria-label="Common weights">
            {limit.quick.map((q) => <button key={q} type="button" onClick={() => set(q)}>{q}</button>)}
          </div>
          <div aria-live="polite" style={{ display: 'grid', gap: 10, minHeight: 104, alignContent: 'start' }}>
            {load ? (
              <>
                <p className="answer">{load.perSide.length ? `Each side of a ${load.bar} ${name} bar:` : `Just the empty ${load.bar} ${name} bar.`}</p>
                <ul className="chips">
                  {load.perSide.map((p, i) => <li key={i} style={{ background: COLORS[unit][p][0], color: COLORS[unit][p][1] }}>{p}</li>)}
                </ul>
                {load.total !== weight && <p>Standard plates can’t make {weight} {name}. This loads {load.total} {name}, the closest you can get below it.</p>}
              </>
            ) : (
              <p className="answer">{tooHeavy ? `Keep it to ${limit.max} ${name} or less. The sleeves run out of room.` : `Enter ${limit.bar} ${name} or more. That’s the bar on its own.`}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
