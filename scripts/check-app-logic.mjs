// Checks that the site's copies of the app's logic still match the app.
// Usage: node scripts/check-app-logic.mjs ../FinalRep   (path to the app repo)
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const app = process.argv[2]
if (!app) {
  console.error('Tell me where the app repo is: node scripts/check-app-logic.mjs <path>')
  process.exit(1)
}
const site = join(dirname(fileURLToPath(import.meta.url)), '..')
let failed = 0
const check = (label, ok, hint = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `  ${hint}`}`)
  if (!ok) failed += 1
}

// 1. Files copied word for word (the site adds one comment line at the top)
for (const file of ['plates', 'progression']) {
  const ours = readFileSync(join(site, `lib/app/${file}.ts`), 'utf8').split('\n').slice(1).join('\n')
  check(`${file}.ts matches the app`, ours.trim() === readFileSync(join(app, `utils/${file}.ts`), 'utf8').trim(), 'copy it across again')
}

// 2. Program Library: same sets, reps and rest, in the same order
const numbers = (text, re) => [...text.matchAll(re)].map((m) => m.slice(1, 5).join('/')).join(' ')
const appPrograms = numbers(readFileSync(join(app, 'data/programs.ts'), 'utf8'), /ex\('\d{4}', (\d+), (\d+), (\d+), (\d+)\)/g)
const ourPrograms = numbers(readFileSync(join(site, 'lib/app/programs.ts'), 'utf8'), /sets: (\d+), min: (\d+), max: (\d+), rest: (\d+)/g)
check('programs match the app', appPrograms === ourPrograms)

// 3. Exercise count and the numbers on the free plan
const content = readFileSync(join(site, 'lib/content.ts'), 'utf8')
const total = JSON.parse(readFileSync(join(app, 'data/exercises.json'), 'utf8')).length
check(`library size is ${total}`, content.includes(`LIBRARY_SIZE = ${total}`))
const days = readFileSync(join(app, 'app/(tabs)/history.tsx'), 'utf8').match(/FREE_HISTORY_DAYS = (\d+)/)?.[1]
check(`free history is ${days} days`, content.includes(`Last ${days} days`))
const saved = readFileSync(join(app, 'stores/subscriptionStore.ts'), 'utf8').match(/MAX_FREE_TEMPLATES = (\d+)/)?.[1]
check(`free saved workouts is ${saved}`, content.includes(`feature: 'Saved workouts', free: '${saved}'`))

process.exit(failed ? 1 : 0)
