'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import StoreLink from './StoreLink'

const links = [
  { href: '/programs', label: 'Programs' },
  { href: '/plate-calculator', label: 'Plate calculator' },
  { href: '/1rm-calculator', label: '1RM calculator' },
  { href: '/#pricing', label: 'Pricing' },
]

export default function SiteNav() {
  const path = usePathname()
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (menu.current) menu.current.open = false
  }, [path])

  const items = links.map((l) => (
    <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined} onClick={() => menu.current && (menu.current.open = false)}>
      {l.label}
    </Link>
  ))

  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link href="/" className="nav-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wordmark.webp" alt="FinalRep home" width={480} height={110} />
        </Link>
        <nav className="nav-links" aria-label="Main">{items}</nav>
        <StoreLink placement="nav" className="btn btn-rep btn-sm">Get the app</StoreLink>
        <details className="nav-menu" ref={menu}>
          <summary aria-label="Menu"><span /><span /></summary>
          <nav aria-label="Main">{items}</nav>
        </details>
      </div>
    </header>
  )
}
