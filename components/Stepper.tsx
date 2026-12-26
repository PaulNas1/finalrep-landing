'use client'

import { useEffect, useRef, type ReactNode } from 'react'

interface StepperProps {
  label: string
  onStep: (direction: 1 | -1) => void
  children: ReactNode
  className?: string
}

/** Minus, value, plus. Hold a button to keep going. */
export default function Stepper({ label, onStep, children, className = '' }: StepperProps) {
  const step = useRef(onStep)
  step.current = onStep
  const timer = useRef<number>()
  const held = useRef(false)

  const stop = () => window.clearTimeout(timer.current)
  useEffect(() => stop, [])

  const start = (dir: 1 | -1) => {
    held.current = false
    stop()
    const again = (wait: number) => {
      timer.current = window.setTimeout(() => {
        held.current = true
        step.current(dir)
        again(Math.max(55, wait * 0.82))
      }, wait)
    }
    again(420)
  }

  const button = (dir: 1 | -1) => (
    <button
      type="button"
      aria-label={`${dir > 0 ? 'More' : 'Less'} ${label}`}
      onPointerDown={() => start(dir)}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={() => {
        if (!held.current) step.current(dir)
        held.current = false
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={dir > 0 ? 'M4 12h16M12 4v16' : 'M4 12h16'} /></svg>
    </button>
  )

  return (
    <div className={`stepper ${className}`} role="group" aria-label={label}>
      {button(-1)}
      <output>{children}</output>
      {button(1)}
    </div>
  )
}
