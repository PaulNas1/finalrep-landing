'use client'

import { useMemo, useState } from 'react'
import KitIcon from './KitIcon'
import { trackDemo } from '@/lib/analytics'
import { buildSession, FOCUSES, GOALS, KITS, MINUTES, type Focus, type Goal, type Kit } from '@/lib/app/session'
import { LIBRARY_SIZE } from '@/lib/content'

const PRESETS: { label: string; kits: Kit[] }[] = [
  { label: 'Full gym', kits: ['barbell', 'dumbbell', 'cable', 'machine', 'kettlebell', 'body', 'bench', 'bar'] },
  { label: 'Home dumbbells', kits: ['dumbbell', 'body', 'bench'] },
  { label: 'Hotel room', kits: ['body', 'band'] },
]
const restLabel = (s: number) => (s % 60 === 0 ? `${s / 60} min` : `${s} sec`)

export default function GymBuilder() {
  const [kits, setKits] = useState<Set<Kit>>(new Set(PRESETS[1].kits))
  const [goal, setGoal] = useState<Goal>('hypertrophy')
  const [focus, setFocus] = useState<Focus>('full_body')
  const [minutes, setMinutes] = useState(45)
  const session = useMemo(() => buildSession(kits, goal, focus, minutes), [kits, goal, focus, minutes])

  const toggle = (kit: Kit) => {
    trackDemo('gym_builder')
    const next = new Set(kits)
    if (!next.delete(kit)) next.add(kit)
    setKits(next)
  }
  const isPreset = (p: Kit[]) => p.length === kits.size && p.every((k) => kits.has(k))

  const choice = <T extends string | number>(name: string, options: { value: T; label: string }[], value: T, set: (v: T) => void) => (
    <fieldset className="pick">
      <legend>{name}</legend>
      <div className="pick-row">
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => { trackDemo('gym_builder'); set(o.value) }}>{o.label}</button>
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className="gym">
      <div className="gym-in">
        <div className="pick-row gym-presets" role="group" aria-label="Quick setups">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" aria-pressed={isPreset(p.kits)} onClick={() => { trackDemo('gym_builder'); setKits(new Set(p.kits)) }}>{p.label}</button>
          ))}
        </div>
        <div className="kits" role="group" aria-label="Your equipment">
          {KITS.map((k) => (
            <button key={k.value} type="button" className="kit" aria-pressed={kits.has(k.value)} onClick={() => toggle(k.value)}>
              <KitIcon kit={k.value} />
              <span>{k.label}</span>
            </button>
          ))}
        </div>
        {choice('Goal', GOALS, goal, setGoal)}
        {choice('Train', FOCUSES, focus, setFocus)}
        {choice('Time', MINUTES.map((m) => ({ value: m, label: `${m} min` })), minutes, setMinutes)}
      </div>

      <div className="sheet" aria-live="polite">
        <p className="sheet-count">
          <b style={{ fontStretch: `${78 + Math.round((session.matching / LIBRARY_SIZE) * 47)}%` }}>{session.matching.toLocaleString('en-AU')}</b>
          <span>of the {LIBRARY_SIZE.toLocaleString('en-AU')} exercises in the app use this gear</span>
        </p>
        {session.exercises.length > 0 ? (
          <>
            <ol>
              {session.exercises.map((e) => (
                <li key={e.name}>
                  <KitIcon kit={e.kit} />
                  <strong>{e.name}</strong>
                  <span>{session.sets} × {session.reps.min}–{session.reps.max}</span>
                </li>
              ))}
            </ol>
            <p className="sheet-rest">Rest {restLabel(session.rest)} between sets.</p>
          </>
        ) : (
          <p className="sheet-empty">{kits.size === 0 ? 'Tick some equipment and your session shows up here.' : 'Nothing for that yet with this gear. Add bodyweight or dumbbells.'}</p>
        )}
      </div>
    </div>
  )
}
