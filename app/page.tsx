import Link from 'next/link'
import SiteNav from '@/components/SiteNav'
import SiteFooter from '@/components/SiteFooter'
import Hero from '@/components/Hero'
import WatchDemo from '@/components/WatchDemo'
import GymBuilder from '@/components/GymBuilder'
import ProgramList from '@/components/ProgramList'
import Pricing from '@/components/Pricing'
import FinalCta from '@/components/FinalCta'
import { faqs, LIBRARY_SIZE } from '@/lib/content'

const demos = [
  { name: 'Bench press', file: 'bench-press' },
  { name: 'Back squat', file: 'back-squat' },
  { name: 'Deadlift', file: 'deadlift' },
  { name: 'Overhead press', file: 'overhead-press' },
]

const proof = [
  { title: 'Records get caught for you', body: 'Beat your best weight, volume or estimated one-rep max and the set is flagged there and then.' },
  { title: 'Every lift has its own chart', body: 'Weight and volume over time, exercise by exercise.' },
  { title: 'Streaks count weeks, not days', body: 'One workout keeps the week alive, so rest days never cost you.' },
  { title: 'Remember how hard it was', body: 'Rate any set from 6 to 10 RPE and it stays in your history.' },
]

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <Hero />

        <section className="field-rep band" id="watch">
          <div className="wrap wrist">
            <div className="wrist-copy">
              <h2 className="wide">Leave your phone on the bench.</h2>
              <p className="lede">Start the workout on your iPhone, then run it from your Apple Watch. Log sets, change the weight, skip the rest timer, and see your heart rate while you lift.</p>
              <p className="lede"><strong>Press Done on the watch and see the phone catch up.</strong></p>
              <p className="wrist-note">The watch app is free, and finished workouts can save to Apple Health.</p>
            </div>
            <WatchDemo />
          </div>
        </section>

        <section className="field-chalk band" id="builder">
          <div className="wrap">
            <div className="split-head">
              <h2 className="wide">What’s in your gym?</h2>
              <p className="lede">Tick what you’ve got. FinalRep only gives you exercises you can do with it, big lifts first.</p>
            </div>
            <GymBuilder />
            <p className="gym-note">This is a small taste of the app. You get a full plan free when you set up. Premium builds new ones whenever you want.</p>
            <div className="demos">
              <p>All {LIBRARY_SIZE.toLocaleString('en-AU')} exercises come with a looping demo and written steps.</p>
              {demos.map((d) => (
                <figure key={d.name}>
                  <picture>
                    <source media="(prefers-reduced-motion: reduce)" srcSet={`/exercises/${d.file}.webp`} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/exercises/${d.file}.gif`} alt={`Looping demo of the ${d.name.toLowerCase()}`} width={360} height={360} loading="lazy" />
                  </picture>
                  <figcaption>{d.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="field-iron band" id="programs">
          <div className="wrap">
            <div className="split-head">
              <h2 className="wide">Or just pick a program.</h2>
              <p className="lede">Six in the library. Add one and it lines up your next workout each time you open the app. <Link href="/programs">Read them all in full</Link></p>
            </div>
            <ProgramList />
          </div>
        </section>

        <section className="proof">
          <div className="proof-photo" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/squat.webp" alt="" width={1067} height={1600} loading="lazy" />
          </div>
          <div className="wrap proof-in">
            <div className="proof-copy">
              <h2 className="wide">See the weeks stack up.</h2>
              <dl>
                {proof.map((p) => (
                  <div key={p.title}><dt>{p.title}</dt><dd>{p.body}</dd></div>
                ))}
              </dl>
            </div>
            <div className="proof-phone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/screenshots/progress.webp" alt="The app’s progress screen: 3 workouts this week, 21.6k volume and an 8-week streak" width={720} height={1565} loading="lazy" />
            </div>
          </div>
        </section>

        <section className="field-chalk band" id="pricing">
          <div className="wrap">
            <div className="split-head">
              <h2 className="wide">Free covers the lifting.</h2>
              <p className="lede">Premium adds the planning, the long view and every device. No ads on either.</p>
            </div>
            <Pricing />
          </div>
        </section>

        <section className="field-iron band" id="faq">
          <div className="wrap faq">
            <h2 className="wide">Before you download</h2>
            <div>
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
        </section>

        <FinalCta />
      </main>
      <SiteFooter />
    </>
  )
}
