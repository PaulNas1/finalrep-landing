import type { MetadataRoute } from 'next'
import { PROGRAMS } from '@/lib/app/programs'
import { SITE_URL } from '@/lib/content'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/programs', ...PROGRAMS.map((p) => `/programs/${p.slug}`), '/plate-calculator', '/1rm-calculator', '/support', '/privacy', '/terms']
  return pages.map((path) => ({ url: `${SITE_URL}${path}`, changeFrequency: 'monthly', priority: path === '' ? 1 : 0.7 }))
}
