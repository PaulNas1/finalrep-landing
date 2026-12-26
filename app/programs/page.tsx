import type { Metadata } from 'next'
import SiteNav from '@/components/SiteNav'
import SiteFooter from '@/components/SiteFooter'
import ProgramList from '@/components/ProgramList'
import PageCta from '@/components/PageCta'

export const metadata: Metadata = {
  title: 'Workout programs: 5×5, push pull legs, upper lower and more',
  description: 'Six complete lifting programs with every exercise, set, rep range and rest time. Full body, dumbbell only, bodyweight, 5×5, upper/lower and push pull legs.',
  alternates: { canonical: '/programs' },
}

export default function ProgramsPage() {
  return (
    <>
      <SiteNav />
      <main className="field-iron">
        <div className="wrap page-head">
          <h1 className="wide">Six programs, written out in full.</h1>
          <p className="lede">Every exercise, set, rep range and rest time is here to read. Add one in the app and it tracks the whole thing for you.</p>
        </div>
        <div className="wrap" style={{ paddingBottom: 'clamp(64px, 8vw, 120px)' }}>
          <ProgramList />
        </div>
        <PageCta placement="programs" title="Add one in two taps." body="Three programs are free. Premium unlocks all six, and builds new plans around your own equipment." />
      </main>
      <SiteFooter />
    </>
  )
}
