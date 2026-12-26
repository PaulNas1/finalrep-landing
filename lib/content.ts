// Single source of truth for site-wide copy and facts.
// Every claim here was checked against the app's code (LastRep repo) and live store
// prices on 26 Dec 2026. If the app's free/Premium split changes, change it here.

export const APP_STORE_ID = '6758363706'
export const APP_STORE_URL = `https://apps.apple.com/au/app/finalrep-workout-tracker/id${APP_STORE_ID}`
export const SUPPORT_EMAIL = 'finalrepfitness@icloud.com'
export const SITE_URL = 'https://www.finalrep.io'
export const LIBRARY_SIZE = 1324

/**
 * The Lifetime purchase is "Ready to Submit" in App Store Connect, so nobody can buy
 * it yet. Switch this to true once Apple approves it and it shows on the paywall.
 */
export const LIFETIME_ON_SALE = false

export type Region = 'AU' | 'NZ' | 'US' | 'GB'
export const PRICES: Record<Region, { label: string; symbol: string; monthly: number; yearly: number; lifetime: number }> = {
  AU: { label: 'Australia', symbol: '$', monthly: 4.99, yearly: 39.99, lifetime: 99.99 },
  NZ: { label: 'New Zealand', symbol: '$', monthly: 4.99, yearly: 49.99, lifetime: 99.99 },
  US: { label: 'United States', symbol: '$', monthly: 2.99, yearly: 24.99, lifetime: 59.99 },
  GB: { label: 'United Kingdom', symbol: '£', monthly: 2.99, yearly: 24.99, lifetime: 59.99 },
}

export type PlanRow = { feature: string; free: string | boolean; premium: string | boolean }
export const planRows: PlanRow[] = [
  { feature: 'Workout logging', free: 'Unlimited', premium: 'Unlimited' },
  { feature: 'Plan built from your goal, days and equipment', free: 'One, when you set up', premium: 'New ones any time' },
  { feature: 'Weight suggestions and plate calculator', free: true, premium: true },
  { feature: 'Personal records and a chart for every lift', free: true, premium: true },
  { feature: 'Apple Watch app and Apple Health', free: true, premium: true },
  { feature: 'Export to CSV', free: true, premium: true },
  { feature: 'Workout history', free: 'Last 90 days', premium: 'Everything, plus calendar' },
  { feature: 'Saved workouts', free: '3', premium: 'Unlimited' },
  { feature: 'Program Library', free: '3 programs', premium: 'All 6' },
  { feature: 'All-time stats and weekly volume trend', free: false, premium: true },
  { feature: 'Body weight, body fat and measurements', free: false, premium: true },
  { feature: 'Your own custom exercises', free: false, premium: true },
  { feature: 'Cloud sync across devices', free: false, premium: true },
]

export const faqs = [
  {
    q: 'What do I get without paying?',
    a: 'Unlimited workout logging, a plan built around your goal and equipment, three programs, personal records, a chart for every lift, the Apple Watch app and CSV export. You see the last 90 days of history and can save three workouts.',
  },
  {
    q: 'What happens to older workouts on the free plan?',
    a: 'They stay saved on your phone. The free plan shows the last 90 days, and Premium shows all of them again.',
  },
  {
    q: 'Does it work with no signal?',
    a: 'Yes. Everything you log is saved on your phone first, so a basement gym is fine. With Premium it syncs when you’re back online.',
  },
  {
    q: 'Do I need my phone if I have an Apple Watch?',
    a: 'Yes. You start the workout on your iPhone and the watch works as the remote: log sets, change weight and reps, and run the rest timer from your wrist. It needs watchOS 10 or later.',
  },
  {
    q: 'How does the free trial work?',
    a: 'New subscribers get 14 days of Premium free on the monthly or yearly plan. Apple charges you when it ends unless you cancel at least 24 hours before, in your App Store subscriptions.',
  },
  {
    q: 'Is there an Android version?',
    a: 'Not at the moment. FinalRep is on the App Store for iPhone, iPad and Apple Watch.',
  },
]
