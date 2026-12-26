'use client'

import type { ReactNode } from 'react'
import { APP_STORE_URL } from '@/lib/content'
import { trackAppStoreClick } from '@/lib/analytics'

interface StoreLinkProps {
  /** which button this is, sent with the click event */
  placement: string
  className?: string
  children?: ReactNode
}

/** Every App Store link on the site goes through here, so every click is counted. */
export default function StoreLink({ placement, className = 'btn btn-rep', children = 'Download on the App Store' }: StoreLinkProps) {
  return (
    <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className={className} onClick={() => trackAppStoreClick(placement)}>
      {children}
    </a>
  )
}
