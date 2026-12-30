'use client'

import { useEffect, useRef, useState } from 'react'
import type { WeightUnit } from '@/lib/app/plates'
import type { BarbellScene } from '@/lib/barbell-scene'

interface BarbellProps {
  perSide: number[]
  unit: WeightUnit
  /** bump this number to make the bar do a rep */
  reps?: number
  /** move the camera as the page scrolls past */
  followScroll?: boolean
  className?: string
}

/**
 * The 3D bar. Three.js loads after the page is interactive, so it never holds up the
 * headline or the download button; a still image shows until it's ready, and stays
 * if the device can't do WebGL.
 */
export default function Barbell({ perSide, unit, reps = 0, followScroll = false, className = '' }: BarbellProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<BarbellScene | null>(null)
  const [ready, setReady] = useState(false)
  const latest = useRef({ perSide, unit })
  latest.current = { perSide, unit }

  useEffect(() => {
    let cancelled = false
    const cleanups: (() => void)[] = []

    const start = async () => {
      const [{ BarbellScene }] = await Promise.all([import('@/lib/barbell-scene'), document.fonts?.ready])
      if (cancelled || !canvas.current || !wrap.current) return
      const box = wrap.current
      const fine = window.matchMedia('(pointer: fine)').matches
      let bar: BarbellScene
      try {
        bar = new BarbellScene(canvas.current, {
          fontFamily: getComputedStyle(document.body).fontFamily,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          ambient: fine,
        })
      } catch {
        return // no WebGL: the still image stays
      }
      scene.current = bar
      const size = () => bar.resize(box.clientWidth, box.clientHeight)
      size()
      bar.setLoad(latest.current.perSide, latest.current.unit, true)
      bar.renderNow()
      setReady(true)

      const ro = new ResizeObserver(size)
      ro.observe(box)
      const io = new IntersectionObserver(([e]) => bar.setVisible(e.isIntersecting))
      io.observe(box)
      cleanups.push(() => ro.disconnect(), () => io.disconnect(), () => bar.dispose())

      if (fine) {
        const move = (e: PointerEvent) =>
          bar.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
        window.addEventListener('pointermove', move, { passive: true })
        cleanups.push(() => window.removeEventListener('pointermove', move))
      }
      if (followScroll) {
        const scroll = () => bar.setScroll(window.scrollY / Math.max(box.clientHeight, 1))
        window.addEventListener('scroll', scroll, { passive: true })
        cleanups.push(() => window.removeEventListener('scroll', scroll))
      }
    }

    // Safari has no requestIdleCallback
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 1200 })
      : window.setTimeout(start, 200)
    return () => {
      cancelled = true
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number)
      else window.clearTimeout(idle as number)
      cleanups.forEach((fn) => fn())
      scene.current = null
    }
  }, [followScroll])

  const load = perSide.join('+')
  useEffect(() => {
    scene.current?.setLoad(latest.current.perSide, unit)
  }, [load, unit])

  useEffect(() => {
    if (reps > 0) scene.current?.rep()
  }, [reps])

  return (
    <div ref={wrap} className={`barbell ${className}`} data-ready={ready || undefined} aria-hidden="true">
      <div className="barbell-still" />
      <canvas ref={canvas} />
    </div>
  )
}
