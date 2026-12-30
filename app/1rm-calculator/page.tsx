import type { Metadata } from 'next'
import Link from 'next/link'
import SiteNav from '@/components/SiteNav'
import SiteFooter from '@/components/SiteFooter'
import PageCta from '@/components/PageCta'
import MaxCalculator from '@/components/MaxCalculator'

export const metadata: Metadata = {
  title: '1RM calculator: estimate your one-rep max',
  description: 'Work out your one-rep max from any hard set, in kg or lb, with training percentages and warm-up steps for testing it.',
  alternates: { canonical: '/1rm-calculator' },
}

export default function MaxPage() {
  return (
    <>
      <SiteNav />
      <main>
        <MaxCalculator />
        <section className="field-iron band">
          <div className="wrap">
            <div className="prose">
              <h2>How the estimate works</h2>
              <p>There are two well-known formulas for this, Epley and Brzycki. They agree closely on low reps and drift apart as reps go up, so we take the average of the two. The app does exactly the same.</p>
              <h2>Why not just max out?</h2>
              <p>Testing a true max is tiring and takes a good spotter. An estimate from a normal working set is enough to pick training weights, and you can check it again every few weeks without losing a session.</p>
              <p>Once you have a number, the <Link href="/plate-calculator">plate calculator</Link> shows how to load it.</p>
            </div>
          </div>
        </section>
        <PageCta placement="1rm_calculator" title="Your max, updated as you train." body="FinalRep works out your estimated max from the sets you log and flags it when you beat it. It’s free." />
      </main>
      <SiteFooter />
    </>
  )
}
