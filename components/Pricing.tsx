'use client'

import { useEffect, useState } from 'react'
import StoreLink from './StoreLink'
import { LIFETIME_ON_SALE, planRows, PRICES, type Region } from '@/lib/content'

/** A first guess from the browser's time zone. The visitor can change it. */
function guessRegion(): Region {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  if (zone.startsWith('Australia/')) return 'AU'
  if (zone === 'Pacific/Auckland' || zone === 'Pacific/Chatham') return 'NZ'
  if (zone === 'Europe/London' || zone === 'Europe/Belfast') return 'GB'
  if (zone.startsWith('America/') || zone.startsWith('US/') || zone === 'Pacific/Honolulu') return 'US'
  return 'AU'
}

const Cell = ({ value }: { value: string | boolean }) =>
  typeof value === 'string' ? <>{value}</> : value ? (
    <><svg viewBox="0 0 24 24" className="yes" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg><span className="sr">Included</span></>
  ) : (
    <><span className="no" aria-hidden="true" /><span className="sr">Not included</span></>
  )

export default function Pricing() {
  const [region, setRegion] = useState<Region>('AU')
  useEffect(() => setRegion(guessRegion()), [])
  const p = PRICES[region]
  const saving = Math.floor((1 - p.yearly / (p.monthly * 12)) * 100)
  const money = (n: number) => `${p.symbol}${n.toFixed(2)}`

  return (
    <>
      <div className="tiers">
        <div>
          <h3>Free</h3>
          <p className="tier-price"><b>{p.symbol}0</b></p>
          <p>Log every workout, for as long as you like.</p>
          <StoreLink placement="pricing_free" className="btn btn-ink">Download free</StoreLink>
        </div>
        <div className="tier-premium">
          <h3>Premium</h3>
          <p className="tier-price"><b>{money(p.monthly)}</b> a month</p>
          <p>Or {money(p.yearly)} a year, which saves {saving}%.{LIFETIME_ON_SALE && ` Or ${money(p.lifetime)} once, for life.`} New subscribers get 14 days free.</p>
          <StoreLink placement="pricing_premium" className="btn btn-ink">Try it free for 14 days</StoreLink>
        </div>
      </div>
      <table className="plans">
        <thead>
          <tr><th scope="col"><span className="sr">Feature</span></th><th scope="col">Free</th><th scope="col">Premium</th></tr>
        </thead>
        <tbody>
          {planRows.map((r) => (
            <tr key={r.feature}><th scope="row">{r.feature}</th><td><Cell value={r.free} /></td><td><Cell value={r.premium} /></td></tr>
          ))}
        </tbody>
      </table>
      <p className="region">
        <label htmlFor="region">Prices for</label>
        <select id="region" value={region} onChange={(e) => setRegion(e.target.value as Region)}>
          {(Object.keys(PRICES) as Region[]).map((r) => <option key={r} value={r}>{PRICES[r].label}</option>)}
        </select>
        <span>Somewhere else? The App Store shows your local price.</span>
      </p>
    </>
  )
}
