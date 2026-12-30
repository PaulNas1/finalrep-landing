import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import SiteNav from '@/components/SiteNav'
import SiteFooter from '@/components/SiteFooter'
import PageCta from '@/components/PageCta'
import { PROGRAMS, programBySlug } from '@/lib/app/programs'

type Props = { params: { slug: string } }

export const dynamicParams = false
export const generateStaticParams = () => PROGRAMS.map((p) => ({ slug: p.slug }))

export function generateMetadata({ params }: Props): Metadata {
  const p = programBySlug(params.slug)
  if (!p) return {}
  return {
    title: `${p.name} program: ${p.days} days a week, ${p.equipment.toLowerCase()}`,
    description: `${p.summary} Every exercise, set, rep range and rest time.`,
    alternates: { canonical: `/programs/${p.slug}` },
  }
}

const rest = (s: number) => (s % 60 === 0 ? `${s / 60} min` : s > 60 ? `${Math.floor(s / 60)} min ${s % 60} sec` : `${s} sec`)

export default function ProgramPage({ params }: Props) {
  const program = programBySlug(params.slug)
  if (!program) notFound()

  return (
    <>
      <SiteNav />
      <main>
        <div className="field-iron">
          <div className="wrap page-head">
            <Link href="/programs" className="crumb">All programs</Link>
            <h1 className="wide">{program.name}</h1>
            <p className="lede">{program.summary}</p>
            <p className="facts">
              <span><b>{program.days}</b> days a week</span>
              <span><b>{program.equipment}</b></span>
              <span><b>{program.level}</b></span>
              <span><b>{program.premium ? 'Premium' : 'Free'}</b> in the app</span>
            </p>
          </div>
        </div>
        <section className="field-chalk band">
          <div className="wrap days">
            {program.workouts.map((w) => (
              <div className="day" key={w.name}>
                <h2>{w.name}</h2>
                <ol>
                  {w.exercises.map((e) => (
                    <li key={e.name}>
                      <strong>{e.name}</strong>
                      <b>{e.sets} × {e.min === e.max ? e.min : `${e.min}–${e.max}`}</b>
                      <small>Rest {rest(e.rest)}</small>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
        <section className="field-iron band" style={{ paddingBlock: 'clamp(48px, 5vw, 80px)' }}>
          <div className="wrap" style={{ display: 'grid', gap: 18 }}>
            <h2 style={{ fontSize: 22, fontWeight: 720 }}>Other programs</h2>
            <nav className="more" aria-label="Other programs">
              {PROGRAMS.filter((p) => p.slug !== program.slug).map((p) => <Link key={p.slug} href={`/programs/${p.slug}`}>{p.name}</Link>)}
            </nav>
          </div>
        </section>
        <PageCta
          placement={`program_${program.slug}`}
          title={`Run ${program.name} in FinalRep.`}
          body={program.premium
            ? 'It’s part of Premium, which is free for the first 14 days. The app tells you when to add weight and which plates to load.'
            : 'It’s free. The app tells you when to add weight and which plates to load.'}
        />
      </main>
      <SiteFooter />
    </>
  )
}
