import Link from 'next/link'
import { PROGRAMS } from '@/lib/app/programs'
import { SUPPORT_EMAIL } from '@/lib/content'

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div className="footer-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wordmark.webp" alt="FinalRep" width={480} height={110} />
          <p>Gym workout tracker for iPhone, iPad and Apple Watch. Made in Australia.</p>
        </div>
        <nav aria-label="Programs">
          <h2>Programs</h2>
          {PROGRAMS.map((p) => <Link key={p.slug} href={`/programs/${p.slug}`}>{p.name}</Link>)}
        </nav>
        <nav aria-label="Tools">
          <h2>Tools</h2>
          <Link href="/plate-calculator">Plate calculator</Link>
          <Link href="/1rm-calculator">1RM calculator</Link>
        </nav>
        <nav aria-label="Help and legal">
          <h2>Help</h2>
          <Link href="/support">Support</Link>
          <a href={`mailto:${SUPPORT_EMAIL}`}>Email us</a>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
        <p className="footer-end">© 2026 FinalRep. Apple Watch, iPhone and App Store are trademarks of Apple Inc.</p>
      </div>
    </footer>
  )
}
