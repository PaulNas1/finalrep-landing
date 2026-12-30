import type { Metadata } from 'next'

// The support page is a client component, so its title lives here.
export const metadata: Metadata = {
  title: 'Support',
  description: 'Help with the FinalRep workout tracker: logging workouts, templates, your data, and how to contact us.',
  alternates: { canonical: '/support' },
}

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return children
}
