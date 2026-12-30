'use client'

import { useEffect, useMemo, useState } from 'react'
import Stepper from './Stepper'
import { trackDemo } from '@/lib/analytics'

type DemoSet = { w: number; r: number; done: boolean }
type DemoExercise = { name: string; target: string; hint?: string; sets: DemoSet[] }

const REST = 90
const fresh = (): DemoExercise[] => [
  {
    name: 'Barbell Bench Press', target: '6-8 reps', hint: '+2.5kg: all sets hit 8 reps',
    sets: [{ w: 82.5, r: 6, done: true }, { w: 82.5, r: 6, done: false }, { w: 82.5, r: 6, done: false }],
  },
  {
    name: 'Cable Seated Row', target: '10-12 reps',
    sets: [{ w: 60, r: 10, done: false }, { w: 60, r: 10, done: false }, { w: 60, r: 10, done: false }],
  },
]
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/**
 * The phone and watch share one workout, like the real apps do
 * (LastRep/services/watchService.ts and ios/FinalRepWatch/ContentView.swift).
 * Ticking a set on either one updates both and starts the rest timer.
 */
export default function WatchDemo() {
  const [exercises, setExercises] = useState(fresh)
  const [restEnds, setRestEnds] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [bpm, setBpm] = useState(128)

  const current = useMemo(() => {
    for (let e = 0; e < exercises.length; e++) {
      const s = exercises[e].sets.findIndex((x) => !x.done)
      if (s >= 0) return { e, s }
    }
    return null
  }, [exercises])
  const rest = restEnds ? Math.max(0, Math.ceil((restEnds - now) / 1000)) : 0

  useEffect(() => {
    if (!restEnds) return
    const id = window.setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= restEnds) setRestEnds(null)
    }, 250)
    return () => window.clearInterval(id)
  }, [restEnds])

  // Heart rate climbs after a set and settles while resting
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      setBpm((b) => Math.round(b + ((restEnds ? 112 : 131) - b) * 0.14 + (Math.random() - 0.5) * 3))
    }, 1600)
    return () => window.clearInterval(id)
  }, [restEnds])

  const change = (key: 'w' | 'r', by: number) => {
    if (!current) return
    trackDemo('watch')
    setExercises((all) =>
      all.map((ex, e) =>
        e !== current.e ? ex : { ...ex, sets: ex.sets.map((s, i) => (i !== current.s ? s : { ...s, [key]: Math.max(key === 'r' ? 1 : 0, s[key] + by) })) },
      ),
    )
  }
  const complete = () => {
    if (!current) return
    trackDemo('watch')
    const last = exercises.flatMap((x) => x.sets).filter((s) => !s.done).length === 1
    setExercises((all) => all.map((ex, e) => (e !== current.e ? ex : { ...ex, sets: ex.sets.map((s, i) => (i === current.s ? { ...s, done: true } : s)) })))
    setBpm((b) => Math.min(158, b + 16))
    if (!last) {
      setNow(Date.now())
      setRestEnds(Date.now() + REST * 1000)
    }
  }
  const restart = () => {
    setExercises(fresh())
    setRestEnds(null)
  }

  const ex = current && exercises[current.e]
  const set = current && exercises[current.e].sets[current.s]

  return (
    <div className="duo">
      <div className="phone" role="group" aria-label="FinalRep on iPhone">
        <div className="phone-screen">
          <div className="ph-top">
            <strong>Upper A</strong>
            <span>{current ? 'In progress' : 'All sets done'}</span>
          </div>
          <div className="ph-rest" data-on={restEnds ? true : undefined}>
            <i style={{ transform: `scaleX(${restEnds ? rest / REST : 0})` }} />
            <span>{restEnds ? <>Rest <b>{clock(rest)}</b></> : current ? 'Next set is up' : 'Nice work'}</span>
          </div>
          {exercises.map((item, e) => (
            <div className="ph-ex" key={item.name}>
              <strong>{item.name}</strong>
              <small>{item.sets.filter((s) => s.done).length}/{item.sets.length} sets, {item.target}</small>
              {item.hint && <em>{item.hint}</em>}
              <div className="ph-head" aria-hidden="true"><span>Set</span><span>Weight</span><span>Reps</span><span /></div>
              {item.sets.map((s, i) => {
                const isNext = current?.e === e && current.s === i
                return (
                  <div className="ph-set" key={i} data-done={s.done || undefined} data-next={isNext || undefined}>
                    <span>{i + 1}</span>
                    <span>{s.w} kg</span>
                    <span>{s.r}</span>
                    <button type="button" onClick={complete} disabled={!isNext} aria-label={s.done ? `Set ${i + 1} logged` : `Log set ${i + 1} of ${item.name}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                    </button>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="watch" role="group" aria-label="FinalRep on Apple Watch">
        <div className="watch-case">
          <div className="watch-screen">
            {restEnds ? (
              <div className="w-rest">
                <span>Rest</span>
                <b>{clock(rest)}</b>
                <div>
                  <button type="button" onClick={() => setRestEnds(restEnds + 15000)}>+15s</button>
                  <button type="button" onClick={() => setRestEnds(null)}>Skip</button>
                </div>
              </div>
            ) : set && ex && current ? (
              <div className="w-set">
                <strong>{ex.name}</strong>
                <p><span>Set {current.s + 1} of {ex.sets.length}</span><span className="w-bpm">♥︎ {bpm}</span></p>
                <Stepper label="weight on the watch" className="w-step" onStep={(d) => change('w', d * 2.5)}>{set.w} kg</Stepper>
                <Stepper label="reps on the watch" className="w-step" onStep={(d) => change('r', d)}>{set.r} reps</Stepper>
                <button type="button" className="w-done" onClick={complete}>Done</button>
              </div>
            ) : (
              <div className="w-rest">
                <strong>All sets done</strong>
                <span>Finish the workout on your iPhone</span>
                <div><button type="button" onClick={restart}>Start over</button></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
