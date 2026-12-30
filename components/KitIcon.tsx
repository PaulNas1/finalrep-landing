import type { Kit } from '@/lib/app/session'

const shapes: Record<Kit, JSX.Element> = {
  barbell: <><path d="M1 16h30" /><path d="M7 8v16M25 8v16" strokeWidth="4" /><path d="M11.5 11v10M20.5 11v10" strokeWidth="3" /></>,
  dumbbell: <><path d="M9 16h14" strokeWidth="3" /><path d="M7 9v14M25 9v14" strokeWidth="5" /></>,
  cable: <><path d="M6 3v26M3 29h8" /><circle cx="15" cy="7" r="3.5" /><path d="M6 5h9M18.5 7v11" /><path d="M13 21l5.5-3 5.5 3" strokeWidth="3" /></>,
  machine: <><path d="M5 3v26M23 3v26" /><path d="M9 14h10M9 19h10M9 24h10M9 29h10" strokeWidth="3.4" /><path d="M14 3v9" /></>,
  kettlebell: <><circle cx="16" cy="20" r="8.5" fill="currentColor" stroke="none" /><path d="M10.5 14.5C8 6 11 4 16 4s8 2 5.5 10.5" strokeWidth="3" /></>,
  band: <path d="M8 6c-7 5-3 11 3 11s14-3 13-9-13-5-15 2 2 17 11 17 9-7 4-9" />,
  body: <><circle cx="25" cy="10" r="3.4" fill="currentColor" stroke="none" /><path d="M2 25l19-10M21 15v11" strokeWidth="3.4" /><path d="M1 28.5h30" /></>,
  bench: <><path d="M3 17h17l8-10" strokeWidth="3.8" /><path d="M7 18v10M20 18v10M4 28.5h22" /></>,
  bar: <><path d="M5 3v26M27 3v26" /><path d="M5 7h22" strokeWidth="3.4" /></>,
}

export default function KitIcon({ kit }: { kit: Kit }) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[kit]}</svg>
}
