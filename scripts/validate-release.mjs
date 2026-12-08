import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
const readText = path => readFile(new URL(path, import.meta.url), 'utf8')

const packageJson = await readJson('../package.json')
const historical = await readJson('../src/data/top2000-historical.json')
const forecastSource = await readText('../src/lib/forecast.ts')
const forecastPanel = await readText('../src/components/ForecastPanel.tsx')
const trendApi = await readText('../api/music-trends.ts')
const firestoreRules = await readText('../firestore.rules')
const questionSeedSource = await readText('../src/data/question-bank-seed.ts')
const questionAdminSource = await readText('../src/components/QuestionBankAdmin.tsx')
const tsModule = await import('typescript')
const typescript = tsModule.default ?? tsModule

assert.equal(packageJson.version, '20.2.0', 'Projectversie moet 20.2.0 zijn')
assert.equal(historical.years.length, 27, 'Historische bron moet 27 jaargangen bevatten')
assert.ok(historical.rows.length >= 4000, 'Historische bron lijkt onvolledig')
assert.ok(historical.rows.every(row => Array.isArray(row[3]) && row[3].length === historical.years.length), 'Elke historische rij moet voor ieder jaar een rangveld hebben')
assert.ok(forecastSource.includes('export function getForecastBacktest()'), 'Walk-forward backtest ontbreekt')
assert.ok(forecastSource.includes('export function forecastTrack('), 'Trackprognose ontbreekt')
assert.ok(forecastPanel.includes('cross-source-chart-presence-v2'), 'Nieuw chartscoremodel ontbreekt in de prognose')
assert.ok(trendApi.includes("model: 'cross-source-chart-presence-v2'"), 'Trendservice retourneert niet het nieuwe model')
assert.ok(trendApi.includes('const sourceWeights = { apple: 0.5, deezer: 0.5 }'), 'Chartscore moet Apple en Deezer gelijk wegen')
assert.ok(!trendApi.includes('sourceWeights.google'), 'Google Trends mag niet in de chartscore worden gewogen')
assert.ok(firestoreRules.includes("match /musicTrendSnapshots/{editionId}"), 'Firestore-regel voor trendmomentopname ontbreekt')
assert.ok(firestoreRules.includes("match /questionBank/{questionId}") && firestoreRules.includes('allow read, create, update, delete: if isAdmin()'), 'Vragenbank is niet strikt beheer-only')
assert.ok(questionAdminSource.includes('...expandedQuestionSeeds') && questionAdminSource.includes('writeBatch(db)'), 'Uitgebreide conceptset of batchimport ontbreekt')

// Execute the question seed module and validate every new record before bundling it.
const questionSeedJavascript = typescript.transpileModule(questionSeedSource, {
  compilerOptions: {
    target: typescript.ScriptTarget.ES2022,
    module: typescript.ModuleKind.CommonJS,
    strict: true
  }
}).outputText
const questionSeedExports = {}
vm.runInNewContext(questionSeedJavascript, { exports: questionSeedExports }, { timeout: 10000 })
const questionSeeds = questionSeedExports.expandedQuestionSeeds
assert.equal(questionSeeds.length, 142, 'De uitgebreide vragenbank moet 142 nieuwe vragen bevatten')
assert.equal(new Set(questionSeeds.map(q => q.question.trim().toLocaleLowerCase('nl-NL'))).size, questionSeeds.length, 'Dubbele vraagteksten in de nieuwe set')
for (const [index, q] of questionSeeds.entries()) {
  assert.ok(q.question && q.explanation && q.sourceTitle, `Vraag ${index + 1}: inhoud ontbreekt`)
  assert.equal(q.options.length, 4, `Vraag ${index + 1}: verwacht vier antwoordopties`)
  assert.equal(new Set(q.options).size, 4, `Vraag ${index + 1}: antwoordopties zijn niet uniek`)
  assert.ok(q.options.includes(q.correctAnswer), `Vraag ${index + 1}: juiste antwoord staat niet tussen de opties`)
  assert.ok(q.sourceUrl.startsWith('https://'), `Vraag ${index + 1}: bron-URL is geen HTTPS`)
  assert.equal(q.status, 'draft', `Vraag ${index + 1}: nieuwe vraag moet concept blijven`)
}
assert.equal(questionSeeds.length + 12, 154, 'Importset moet 154 vragen bevatten inclusief de eerste 12')

// Verify every history-derived answer against the exact row/year values in the
// historical dataset, not merely against the answer-options schema.
let verifiedHistoricalQuestions = 0
const presentYears = ranks => historical.years.filter((year, index) => ranks[index] !== null && ranks[index] > 0)
const same = (left, right) => String(left).trim().toLocaleLowerCase('nl-NL') === String(right).trim().toLocaleLowerCase('nl-NL')
for (const q of questionSeeds) {
  let match
  if ((match = q.question.match(/^Welk nummer en welke artiest stonden op positie (\d+) in de Top 2000 van 2025\?$/))) {
    const position = Number(match[1])
    const rows = historical.rows.filter(row => row[3][0] === position)
    assert.equal(rows.length, 1, `Positie ${position} uit 2025 moet precies één historisch record hebben`)
    assert.equal(q.correctAnswer, `${rows[0][1]} — ${rows[0][0]}`, `Positievraag ${position}: antwoord wijkt af van de historische dataset`)
    verifiedHistoricalQuestions++
  } else if ((match = q.question.match(/^In welk jaar kwam “(.+?)” van (.+?) voor het eerst voor in de beschikbare Top 2000-historie/))) {
    const [, title, artist] = match
    const rows = historical.rows.filter(row => same(row[1], title) && same(row[0], artist))
    assert.equal(rows.length, 1, `Eerste-verschijningsvraag ${title} / ${artist}: track moet uniek zijn`)
    const years = presentYears(rows[0][3])
    assert.ok(years.length, `Eerste-verschijningsvraag ${title}: geen lijstjaren gevonden`)
    assert.equal(Number(q.correctAnswer), Math.min(...years), `Eerste-verschijningsvraag ${title} / ${artist}: jaar wijkt af van dataset`)
    assert.ok(q.explanation.includes(title) && q.explanation.includes(artist) && q.explanation.includes(String(Math.min(...years))), `Eerste-verschijningsvraag ${title}: uitleg wijkt af van vraag/antwoord`)
    verifiedHistoricalQuestions++
  } else if ((match = q.question.match(/^In hoeveel opeenvolgende edities van 1999 tot en met 2025 staat [“"](.*?)[”"] van (.*?) volgens het historische overzicht\?$/))) {
    const [, title, artist] = match
    const rows = historical.rows.filter(row => same(row[1], title) && same(row[0], artist))
    assert.equal(rows.length, 1, `Doorlopende-editievraag ${title} / ${artist}: track moet uniek zijn`)
    assert.equal(Number(q.correctAnswer), presentYears(rows[0][3]).length, `Doorlopende-editievraag ${title} / ${artist}: aantal edities wijkt af`)
    assert.equal(presentYears(rows[0][3]).length, 27, `Doorlopende-editievraag ${title} / ${artist}: track staat niet in alle 27 edities`)
    verifiedHistoricalQuestions++
  } else if ((match = q.question.match(/^Welke artiest of act is gekoppeld aan het nummer [“"](.*?)[”"]\?$/))) {
    const title = match[1]
    const rows = historical.rows.filter(row => same(row[1], title))
    assert.equal(rows.length, 1, `Artiest-/nummerkoppeling ${title}: titel is niet uniek; specificeer de versie`)
    assert.equal(q.correctAnswer, rows[0][0], `Artiest-/nummerkoppeling ${title}: artiest wijkt af van dataset`)
    verifiedHistoricalQuestions++
  } else if (q.question.includes('versie uit 1966 van “The Sound Of Silence”')) {
    const rows = historical.rows.filter(row => same(row[1], 'The Sound Of Silence') && row[2] === 1966)
    assert.equal(rows.length, 1, 'De versie uit 1966 van The Sound Of Silence moet uniek zijn')
    assert.equal(q.correctAnswer, rows[0][0], 'De artiest voor de versie uit 1966 van The Sound Of Silence klopt niet')
    verifiedHistoricalQuestions++
  } else if ((match = q.question.match(/^Welk nummer van (.*?) was in de Top 2000 van 2025 het hoogst genoteerd\?$/))) {
    const artist = match[1]
    const rows = historical.rows.filter(row => same(row[0], artist) && row[3][0] !== null && row[3][0] > 0).sort((a, b) => a[3][0] - b[3][0])
    assert.ok(rows.length, `Hoogst-genoteerde-trackvraag ${artist}: geen 2025-notering in dataset`)
    assert.equal(q.correctAnswer, rows[0][1], `Hoogst-genoteerde-trackvraag ${artist}: antwoord wijkt af van dataset`)
    verifiedHistoricalQuestions++
  }
}
assert.equal(verifiedHistoricalQuestions, 125, 'Niet alle historische kennisvragen zijn tegen de brondata gecontroleerd')

// Run the actual TypeScript forecast module without requiring the full Vite app.
const javascript = typescript.transpileModule(forecastSource, {
  compilerOptions: {
    target: typescript.ScriptTarget.ES2022,
    module: typescript.ModuleKind.CommonJS,
    esModuleInterop: true,
    strict: true
  }
}).outputText
const exportsObject = {}
const sandbox = {
  exports: exportsObject,
  require: specifier => {
    if (specifier === '../data/top2000-historical.json') return historical
    if (specifier === '../types') return {}
    throw new Error(`Onverwachte import in forecast-module: ${specifier}`)
  }
}
vm.runInNewContext(javascript, sandbox, { timeout: 10000 })
const backtest = exportsObject.getForecastBacktest()
const knownTrack = exportsObject.forecastTrack({ title: 'Bohemian Rhapsody', artist: 'Queen', rank: 1, rankHistory: {} }, 'Top 2000 – 2025')
const unmatchedTrack = exportsObject.forecastTrack({ title: 'Fictief Nummer', artist: 'Onbekende Artiest', rank: 777, rankHistory: {} }, 'Top 2000 – 2025')

assert.equal(knownTrack.currentYear, 2025, 'Jaargang wordt niet correct uit de editie gelezen')
assert.equal(knownTrack.targetYear, 2026, 'Doeljaar wordt niet correct bepaald')
assert.equal(knownTrack.matchedHistoricalData, true, 'Bekende voorbeeldtrack moet exact matchen')
assert.ok(knownTrack.points.every(point => point.year <= 2025), 'De trackprognose gebruikt onbedoeld toekomstige gegevens')
assert.equal(unmatchedTrack.matchedHistoricalData, false, 'Onbekende voorbeeldtrack mag geen historische match krijgen')
assert.equal(unmatchedTrack.allTime.observations, 1, 'Onbekende track mag geen niet-bestaande historie krijgen')

assert.equal(backtest.startYear, 2016, 'Backtest moet de laatste tien beschikbare jaargangen testen')
assert.equal(backtest.endYear, 2025, 'Backtest moet eindigen bij 2025')
assert.ok(backtest.targetPresentTrackYears > 15000, 'Backtest heeft opvallend weinig doeljaarobservaties')
assert.ok(backtest.baseline.samples > 10000, 'Basismodel heeft te weinig testgevallen')
assert.ok(backtest.recent.samples > 10000, 'Recente regressie heeft te weinig testgevallen')
assert.ok(backtest.allTime.samples > 10000, 'Langetermijnregressie heeft te weinig testgevallen')
for (const [name, metric] of Object.entries({ baseline: backtest.baseline, recent: backtest.recent, allTime: backtest.allTime })) {
  assert.ok(Number.isFinite(metric.meanAbsoluteError) && metric.meanAbsoluteError > 0, `${name}: gemiddelde fout ongeldig`)
  assert.ok(Number.isFinite(metric.medianAbsoluteError) && metric.medianAbsoluteError > 0, `${name}: mediane fout ongeldig`)
  assert.ok(metric.within250 >= 0 && metric.within250 <= 100, `${name}: 250-positiescore ongeldig`)
}

console.log('VALIDATIE GESLAAGD')
console.log(`Project: v${packageJson.version}`)
console.log(`Vragenbank: ${questionSeeds.length + 12} conceptvragen · ${questionSeeds.length} nieuwe seeds · ${verifiedHistoricalQuestions} historische antwoorden rij-voor-rij geverifieerd`)
console.log(`Historische dataset: ${historical.rows.length.toLocaleString('nl-NL')} nummers · ${historical.years.length} jaargangen (${Math.min(...historical.years)}–${Math.max(...historical.years)})`)
console.log(`Walk-forward: ${backtest.startYear}–${backtest.endYear} · ${backtest.targetPresentTrackYears.toLocaleString('nl-NL')} doeljaarobservaties`)
for (const [name, metric] of Object.entries({ baseline: backtest.baseline, recent: backtest.recent, allTime: backtest.allTime })) {
  console.log(`${name}: MAE ${metric.meanAbsoluteError} · mediaan ${metric.medianAbsoluteError} · binnen 250: ${metric.within250}% · n=${metric.samples}`)
}
console.log('Trendmodel: Apple Music 50% + Deezer 50%; Google Trends uitsluitend context')
