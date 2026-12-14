import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import tsModule from 'typescript'
const ts = tsModule.default ?? tsModule
const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
const readText = path => readFile(new URL(path, import.meta.url), 'utf8')

const pkg = await readJson('../package.json')
const historical = await readJson('../src/data/top2000-historical.json')
const forecast = await readText('../src/lib/forecast.ts')
const forecastPanel = await readText('../src/components/ForecastPanel.tsx')
const app = await readText('../src/App.tsx')
const game = await readText('../src/lib/game.ts')
const rules = await readText('../firestore.rules')
const quizApi = await readText('../api/quiz.ts')
const quizPanel = await readText('../src/components/QuizPanel.tsx')
const wildcardInbox = await readText('../src/components/WildcardInboxAdmin.tsx')
const wildcardReview = await readText('../src/components/WildcardReviewAdmin.tsx')
const genreIndex = await readText('../src/lib/genreIndex.ts')
const wikipediaGenres = await readText('../api/wikipedia-genres.ts')
const questionAdmin = await readText('../src/components/QuestionBankAdmin.tsx')
const guide = await readText('../src/components/GuideModal.tsx')
const vercel = await readJson('../vercel.json')

assert.equal(pkg.version, '21.7.48')
assert.equal(historical.years.length, 27)
assert.ok(historical.rows.length >= 4000)
assert.ok(historical.rows.every(row => Array.isArray(row[3]) && row[3].length === historical.years.length))
assert.ok(forecast.includes('export function forecastTrack(') && forecast.includes('export function getForecastBacktest()'))
assert.ok(forecastPanel.includes('forecast-chart-primary') && forecastPanel.includes('forecast-portfolio-total'))
assert.ok(forecastPanel.includes('251225-top-2000-database-2025.xlsx'))
assert.ok(forecastPanel.includes('https://www.nporadio2.nl/top2000/statistieken'))
assert.ok(!forecastPanel.includes('/api/music-news') && !forecastPanel.includes('cross-source-chart-presence-v2'))
assert.ok(!existsSync(new URL('../api/music-news.ts', import.meta.url)))
assert.ok(!existsSync(new URL('../api/music-trends-cron.ts', import.meta.url)))
assert.ok(!existsSync(new URL('../.github/workflows/music-trends.yml', import.meta.url)))
assert.ok(!existsSync(new URL('../scripts/run-music-trends-cron.mjs', import.meta.url)))

assert.ok(app.includes('WildcardInboxAdmin') && app.includes("adminSection==='wildcards'"))
assert.ok(app.includes('portfolioHistory') && app.includes('Nieuwe editie starten · posities behouden'))
assert.ok(app.includes('badgeEditionResults') && app.includes('allTimeBadgeResults') && app.includes('badge-history-summary'))
assert.ok(app.includes("orderBy('at', 'desc')") && !app.includes('limit(100)'))
assert.ok(rules.includes("data.get('lastSale', null) == null"))
assert.ok(app.includes('cash:p.cash,holdings:nextHoldings'))
assert.ok(app.includes('nextEditionByPreviousRank') && app.includes('droppedFromEdition'))
assert.ok(app.includes('oldHolding.droppedFromEdition?nextEditionByIdentity.get(identity)'))
assert.ok(app.includes('price:2001-nextRank') && app.includes('droppedFromEdition:importName.trim()'))
assert.ok(app.includes('Transacties zijn behouden'))
assert.ok(app.includes('portfolioBackups') && app.includes('backupVerifiedAt'))
assert.ok(app.includes('rollbackAnnualRollover') && app.includes('Volledig terugzetten naar back-up'))
assert.ok(app.includes("status:'completed'") && app.includes("status:'rolling-back'"))
assert.ok(rules.includes('match /rolloverOperations/{operationId}') && rules.includes('allow read, create, update, delete: if isAdmin()'))
assert.ok(app.includes('De inzendperiode voor de volgende editie loopt nog'))
assert.ok(game.includes('isFeeFreeTradingPeriod') && game.includes('latest.droppedFromEdition ? 0 : feeFree ? latest.price'))
assert.ok(rules.includes('request.time.month() == 12 || request.time.month() == 1') && rules.includes("'droppedFromEdition' in oldHolding"))
assert.ok(game.includes('payoutRate: latest.droppedFromEdition ? 0 : feeFree ? 1 : 0.9'))
assert.ok(rules.includes('sale.payoutRate == ((') && rules.includes('getAfter(ledgerPath).data.payoutRate == sale.payoutRate'))
assert.ok(rules.includes('mutable display metadata (title/artist) must not invalidate an otherwise valid sale'))
assert.ok(rules.includes('oldHolding.originalPurchasePrice == purchaseLedger.amount'))
assert.ok(game.includes('sameHistoricalRank') && game.includes('aExact = aAt === boughtAt'))
assert.ok(rules.includes('lastSale.payoutRate == request.resource.data.payoutRate'))
assert.ok(app.includes('portfolioHistory', 'editions'))
assert.ok(app.includes('quiz-fab') && app.includes('QuizPanel') && app.includes('quizEnabled') && app.includes("activeTab !== 'market'"))
assert.ok(app.includes('isTestAccount'))
assert.ok(wildcardInbox.includes('collectionGroup(db,\'wildcards\')') && wildcardInbox.includes('WildcardReviewAdmin'))
const indexes = await readJson('../firestore.indexes.json')
assert.ok(indexes.indexes.some(index => index.collectionGroup === 'wildcards' && index.queryScope === 'COLLECTION_GROUP' && index.fields.some(field => field.fieldPath === 'targetYear' && field.order === 'ASCENDING')))
const questionSeeds = await readText('../src/data/question-bank-seed.ts')
assert.ok(!questionSeeds.includes('Hoe heette het eerste liedje dat Harm Agteresch in 1975 schreef?'))
assert.ok(!questionSeeds.includes('Welk nummer van Herman Brood & His Wild Romance staat in de Top 2000 van 2025 op positie 246?'))
assert.ok(questionAdmin.includes('retiredQuestions') && questionAdmin.includes("status: 'archived'"))
assert.ok(wildcardReview.includes('Goedkeuren & belonen'))

assert.ok(quizApi.includes('FIREBASE_SERVICE_ACCOUNT_JSON'))
assert.ok(quizApi.includes('accounts:lookup'))
assert.ok(quizApi.includes('documents:commit') && quizApi.includes('quizAssignments/') && quizApi.includes('quizQuestionClaims/') && quizApi.includes('questionData') && quizApi.includes('quizEnabled'))
assert.ok(quizApi.includes("action==='redeem'"))
assert.ok(quizApi.includes('correctStreak') && quizApi.includes('returnStreak') && quizApi.includes('Editiehistorie'))
assert.ok(quizPanel.includes('100 Quizpunten') && quizPanel.includes('wekelijkse uitdaging'))
assert.ok(rules.includes('match /quizProfiles/{uid}') && rules.includes('allow write: if false'))
assert.ok(rules.includes('function portfolioLimit()') && rules.includes('oldHoldings.size() < portfolioLimit()'))
assert.ok(game.includes('quizProfileSnapshot') && game.includes('portfolioCapacity'))
assert.equal(vercel.functions['api/quiz.ts'].maxDuration, 20)

assert.ok(app.includes("'wikipedia-only'") && app.includes('wikipediaOnly') && genreIndex.includes('wikipediaTags'))
assert.ok(wikipediaGenres.includes('extractGenreField'))
assert.ok(questionAdmin.includes('Goedgekeurde algemene vragen') && questionAdmin.includes('targetRanks'))
assert.ok(wildcardInbox.includes('sort((a,b)=>b.createdAt-a.createdAt)'))
assert.ok(guide.includes('SCHERM 1 VAN 8') && guide.toLowerCase().includes('mijn transacties') && guide.toLowerCase().includes('jaarovergang'))
assert.ok(!guide.includes('Quizpunten') && !guide.includes('Wekelijkse Top 2000 Quiz'))
assert.ok(app.includes('top2000-guide-v21.7.22-') && app.includes('setGuideStep'))

const files = []
async function walk(dir) {
  const { readdir } = await import('node:fs/promises')
  for (const entry of await readdir(new URL(dir, import.meta.url), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`
    if (entry.isDirectory()) await walk(relative)
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) files.push(relative)
  }
}
await walk('../src')
await walk('../api')
for (const file of files) {
  const source = await readText(file)
  const result = ts.transpileModule(source, {
    fileName: file,
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX }
  })
  const errors = (result.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error)
  assert.equal(errors.length, 0, `${file}: ${errors.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')).join('; ')}`)
}

console.log(`Release validation passed: v${pkg.version}; ${historical.years.length} historical years; ${files.length} TypeScript files syntax-checked.`)
