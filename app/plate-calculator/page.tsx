import type { Metadata } from 'next'
import Link from 'next/link'
import SiteNav from '@/components/SiteNav'
import SiteFooter from '@/components/SiteFooter'
import PageCta from '@/components/PageCta'
import PlateCalculator from '@/components/PlateCalculator'
import { platesFor, type WeightUnit } from '@/lib/app/plates'

export const metadata: Metadata = {
  title: 'Barbell plate calculator in kg and lb',
  description: 'Type a weight and see which plates go on each side of the bar, in kg or lb. Free, with a loading chart for common weights.',
  alternates: { canonical: '/plate-calculator' },
}

const CHART: Record<WeightUnit, number[]> = {
  kg: [40, 60, 70, 80, 90, 100, 110, 120, 130, 140, 160, 180, 200, 220],
  lbs: [95, 115, 135, 155, 185, 205, 225, 245, 275, 315, 365, 405, 455, 495],
}

function Chart({ unit }: { unit: WeightUnit }) {
  const name = unit === 'kg' ? 'kg' : 'lb'
  return (
    <table className="grid-table">
      <thead><tr><th scope="col">Total</th><th scope="col">Plates on each side</th></tr></thead>
      <tbody>
        {CHART[unit].map((w) => (
          <tr key={w}><th scope="row">{w} {name}</th><td>{platesFor(w, unit)?.perSide.join(' + ')}</td></tr>
        ))}
      </tbody>
    </table>
  )
}

export default function PlateCalculatorPage() {
  return (
    <>
      <SiteNav />
      <main>
        <PlateCalculator />
        <section className="field-chalk band">
          <div className="wrap two">
            <div><h2>Loading chart in kg</h2><p>For a standard 20 kg bar with 25, 20, 15, 10, 5, 2.5 and 1.25 kg plates.</p><Chart unit="kg" /></div>
            <div><h2>Loading chart in lb</h2><p>For a standard 45 lb bar with 45, 35, 25, 10, 5 and 2.5 lb plates.</p><Chart unit="lbs" /></div>
          </div>
          <div className="wrap" style={{ marginTop: 'clamp(44px, 5vw, 84px)' }}>
            <div className="prose">
              <h2>How to work out plates yourself</h2>
              <p>Take the weight of the bar off the total, then halve what’s left. That’s the load for each side. For 100 kg on a 20 kg bar, that’s 80 kg of plates, or 40 kg a side: a 25 and a 15.</p>
              <p>Put the heaviest plate on first, against the collar, and work outwards. Load and unload both sides evenly so the bar doesn’t tip off the rack.</p>
              <h2>Not every bar weighs the same</h2>
              <p>This calculator uses a standard Olympic bar. EZ curl bars, trap bars and Smith machine bars are all different, so check what yours weighs before you trust the number.</p>
              <p>Training for a max? Try the <Link href="/1rm-calculator">1RM calculator</Link>.</p>
            </div>
          </div>
        </section>
        <PageCta placement="plate_calculator" title="Skip the maths next time." body="FinalRep shows the plates per side under every barbell set you log, and tells you when it’s time to go heavier." />
      </main>
      <SiteFooter />
    </>
  )
}
