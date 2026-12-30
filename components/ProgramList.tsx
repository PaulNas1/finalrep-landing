import Link from 'next/link'
import { PROGRAMS } from '@/lib/app/programs'

/** The six programs as one big list. Names stretch when you point at them. */
export default function ProgramList() {
  return (
    <ul className="plist">
      {PROGRAMS.map((p) => (
        <li key={p.slug}>
          <Link href={`/programs/${p.slug}`}>
            <strong>{p.name}</strong>
            <span>{p.days} days a week</span>
            <span>{p.equipment}</span>
            <span className="plist-tier" data-premium={p.premium || undefined}>{p.premium ? 'Premium' : 'Free'}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
