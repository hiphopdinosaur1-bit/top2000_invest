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
const trendCore = await readText('../api/_lib/music-trend-core.ts')
const trendCron = await readText('../api/music-trends-cron.ts')
const albumCovers = await readText('../src/lib/albumCovers.ts')
const coverIds = await readJson('../src/data/cover-identifiers-2025.json')
const coverManifest = await readJson('../public/album-covers/manifest.json')
const cronWorkflow = await readText('../.github/workflows/music-trends.yml')
const vercelConfig = await readJson('../vercel.json')
const gameSource = await readText('../src/lib/game.ts')
const firestoreRules = await readText('../firestore.rules')
const seasonsSource = await readText('../src/lib/seasons.ts')
const coverCollector = await readText('../scripts/collect-album-covers.mjs')
const questionSeedSource = await readText('../src/data/question-bank-seed.ts')
const questionAdminSource = await readText('../src/components/QuestionBankAdmin.tsx')
const guideSource = await readText('../src/components/GuideModal.tsx')
const appSource = await readText('../src/App.tsx')
const artworkSource = await readText('../src/lib/albumCovers.ts')
const wikipediaGenresApi = await readText('../api/wikipedia-genres.ts')
const wikipediaCoverApi = await readText('../api/wikipedia-cover.ts')
const musicNewsApi = await readText('../api/music-news.ts')
const wildcardPanel = await readText('../src/components/WildcardPanel.tsx')
const wildcardReviewAdmin = await readText('../src/components/WildcardReviewAdmin.tsx')
const wildcardScoringSource = await readText('../src/lib/wildcards.ts')
const genreIndexSource = await readText('../src/lib/genreIndex.ts')
const gameLibrarySource = await readText('../src/lib/game.ts')
const tsModule = await import('typescript')
const typescript = tsModule.default ?? tsModule

assert.equal(packageJson.version, '21.3.1', 'Projectversie moet 21.3.1 zijn')
assert.equal(historical.years.length, 27, 'Historische bron moet 27 jaargangen bevatten')
assert.ok(historical.rows.length >= 4000, 'Historische bron lijkt onvolledig')
assert.ok(historical.rows.every(row => Array.isArray(row[3]) && row[3].length === historical.years.length), 'Elke historische rij moet voor ieder jaar een rangveld hebben')
assert.ok(forecastSource.includes('export function getForecastBacktest()'), 'Walk-forward backtest ontbreekt')
assert.ok(forecastSource.includes('export function forecastTrack('), 'Trackprognose ontbreekt')
assert.ok(forecastPanel.includes('cross-source-chart-presence-v2'), 'Nieuw chartscoremodel ontbreekt in de prognose')
assert.ok(trendCore.includes("model: 'cross-source-chart-presence-v2'"), 'Trendservice retourneert niet het nieuwe model')
assert.ok(trendCore.includes('weight: 0.5') && trendCore.includes('sourceAvailable.apple') && trendCore.includes('sourceAvailable.deezer'), 'Chartscore moet Apple en Deezer gelijk wegen')
assert.ok(!trendCore.includes('googleMatches.length > 0 ? 1'), 'Google Trends mag niet in de chartscore worden gewogen')
assert.ok(trendCron.includes('MUSIC_TRENDS_CRON_TOKEN') && trendCron.includes('FIREBASE_SERVICE_ACCOUNT_JSON'), 'Beveiligde geplande trendservice mist geheimen')
assert.ok(cronWorkflow.includes("timezone: 'Europe/Vienna'") && cronWorkflow.includes("'15 6 * * *'") && cronWorkflow.includes("'15 13 * * *'") && cronWorkflow.includes("'15 20 * * *'"), 'Automatische trendplanning ontbreekt of gebruikt geen Oostenrijkse tijdzone')
assert.ok(cronWorkflow.includes('actions/checkout@v7') && cronWorkflow.includes('actions/setup-node@v7') && cronWorkflow.includes("node-version: '24'") && cronWorkflow.includes('secrets.MUSIC_TRENDS_CRON_TOKEN'), 'GitHub-workflow moet broncode ophalen, Node 24 instellen en een repositorysecret gebruiken')
assert.equal(vercelConfig.functions['api/music-trends-cron.ts'].maxDuration, 60, 'Trendfunctie moet een veilige uitvoertijd van maximaal 60 seconden krijgen')
assert.ok(!forecastPanel.includes('Trends bijwerken') && !forecastPanel.includes('refreshMusicTrends'), 'Handmatige trendknop mag niet in het spelersdashboard staan')
assert.ok(forecastPanel.includes('forecast-portfolio-total') && forecastPanel.includes('forecast-chart-primary') && forecastPanel.includes('forecast-chart-momentum'), 'Prognose moet de portfoliototaalwaarde, centrale grafiek en geïntegreerd momentum tonen')
assert.ok(forecastPanel.includes('forecast-method-details') && !forecastPanel.includes('forecast-section-tabs'), 'Technische uitleg moet uitklapbaar zijn; afzonderlijke prognosetabs mogen niet terugkeren')
assert.ok(albumCovers.includes('/album-covers/manifest.json') && albumCovers.includes('findCachedAlbumCover'), 'Centrale albumhoesindex ontbreekt')
assert.ok(appSource.includes('/api/wikipedia-cover') && wikipediaCoverApi.includes('Infobox') && wikipediaCoverApi.includes('cover_art'), 'Wikipedia-albumhoesfallback moet alleen expliciete albumhoesvelden accepteren')
assert.ok(appSource.includes('/api/wikipedia-genres') && wikipediaGenresApi.includes('extractGenreField') && genreIndexSource.includes("'wikipedia'"), 'Wikipedia-genre fallback ontbreekt')
assert.ok(forecastPanel.includes('/api/music-news') && forecastPanel.includes('forecast-news-panel') && musicNewsApi.includes("timespan: '14d'"), 'Actuele nieuwscontext in de prognose ontbreekt')
assert.equal(coverIds.tracks.length, 1901, 'Verwacht 1.901 vooraf gekoppelde MusicBrainz-opname-ID’s')
assert.equal(coverIds.unmatched.length, 99, 'Verwacht 99 nummers zonder vooraf gekoppelde opname-ID')
assert.equal(new Set([...coverIds.tracks, ...coverIds.unmatched].map(track => track.rank)).size, 2000, 'Albumhoesidentifier-export moet alle 2.000 unieke posities bevatten')
assert.equal(Object.keys(coverManifest.covers).length, 0, 'Startmanifest moet nieuwe albumhoezen leeg houden totdat de aparte verzamelactie draait')
assert.ok(firestoreRules.includes("match /musicTrendSnapshots/{editionId}"), 'Firestore-regel voor trendmomentopname ontbreekt')
assert.ok(firestoreRules.includes('newHoldings.diff(oldHoldings).affectedKeys()') && firestoreRules.includes('oldHoldings.diff(newHoldings).affectedKeys()'), 'Firestore moet wijzigingen aan andere holdings blokkeren')
assert.ok((firestoreRules.match(/existsAfter\(ledgerPath\)/g) || []).length === 2, 'Aankoop en verkoop moeten atomair aan een transactierecord gekoppeld zijn')
assert.ok(firestoreRules.includes('getAfter(ledgerPath).data.originalPrice == purchaseLedger.amount'), 'Verkoopledger moet de geverifieerde betaalde aankoopprijs vastleggen')
assert.ok(firestoreRules.includes("purchaseLedger.type == 'buy'") && firestoreRules.includes('sale.originalPrice == purchaseLedger.amount'), 'Verkoop moet zijn gekoppeld aan een oorspronkelijke kooptransactie')
assert.ok(firestoreRules.includes('purchaseLedger.title == oldHolding.title') && firestoreRules.includes('purchaseLedger.artist == oldHolding.artist') && firestoreRules.includes('oldHolding.purchaseTransactionId == sale.purchaseTransactionId'), 'Legacy-verkoop moet dezelfde track identificeren en nieuwe posities aan hun onveranderlijke koop-ID koppelen')
assert.ok(firestoreRules.includes('oldHolding.originalPurchasePrice == purchaseLedger.amount') && firestoreRules.includes('purchaseLedger.at <= oldHolding.boughtAt'), 'Legacy-verkoop moet aankoopbedrag verifiëren en oudere millisecondeverschillen veilig ondersteunen')
assert.ok(gameLibrarySource.includes('Number(record.at) <= boughtAt') && gameLibrarySource.includes('Number(record.amount) === recordedPaidAmount') && gameLibrarySource.includes('record.title === current.title'), 'Legacy-verkoop moet op oorspronkelijke betaalde prijs, titel/artiest en aankoopdatum matchen')
assert.ok(firestoreRules.includes('oldHolding.purchaseTransactionId == sale.purchaseTransactionId') && gameSource.includes('purchaseTransactionId: transactionRef.id'), 'Nieuwe posities moeten een vaste koppeling naar hun oorspronkelijke kooptransactie bewaren')
assert.ok(gameSource.includes('purchaseRecord.amount') && gameSource.includes('return salePrice'), 'Verkoop moet 90% van de geverifieerde transactieprijs teruggeven')
assert.ok(firestoreRules.includes('lastPurchase.transactionId == transactionId') && firestoreRules.includes('lastSale.transactionId == transactionId'), 'Transactie-ID moet gekoppeld zijn aan de portfolio-mutatie')
assert.ok(firestoreRules.includes('offSeasonThroughDecemberDay') && firestoreRules.includes('request.time.day()'), 'Decembertoeslag moet door Firestore zelf op daggrens worden gecontroleerd')
assert.ok(gameSource.includes('boughtAt: at') && gameSource.includes('salePrice = Math.floor(originalPrice * 0.9)'), 'Aankoopdatum of 90%-verkoopregel komt niet overeen')
assert.ok(coverCollector.includes('MusicBrainz-ID komt niet exact overeen') && coverCollector.includes('.sort((a, b) => a.rank - b.rank)'), 'Albumhoes-export moet exacte matches valideren en op notering verwerken')
assert.ok(questionAdminSource.includes('new Set()') && questionAdminSource.includes('Toon antwoord en uitleg'), 'Antwoorden moeten standaard verborgen zijn')
assert.ok(firestoreRules.includes("match /questionBank/{questionId}") && firestoreRules.includes('allow read, create, update, delete: if isAdmin()'), 'Vragenbank is niet strikt beheer-only')
assert.ok(questionAdminSource.includes('...expandedQuestionSeeds') && questionAdminSource.includes('writeBatch(db)'), 'Uitgebreide conceptset of batchimport ontbreekt')
assert.ok(questionAdminSource.includes('question-swipe-card') && questionAdminSource.includes('reviewQuestion') && questionAdminSource.includes('scopeFilter'), 'Swipebeoordeling of onderscheid tussen altijd- en editievragen ontbreekt')
assert.ok(questionAdminSource.includes('listFingerprint') && questionAdminSource.includes('generateEditionQuestions'), 'Editievragen moeten aan een specifieke lijstversie gekoppeld kunnen worden')
assert.ok(appSource.includes('questionBatch.set') && appSource.includes('auto-${editionId}-${spec.key}') && appSource.includes('listFingerprint'), 'Bij een nieuwe editie moeten conceptvragen aan de exacte lijstversie worden gekoppeld')
assert.ok(guideSource.includes('guide-visual-portfolio') || guideSource.includes('guide-visual-${page.visual}') && guideSource.includes('guide-visual-forecast'), 'Introductie mist visuele illustraties')
assert.ok(appSource.includes("activeTab === 'wildcard'") && appSource.includes('saveWildcardSubmissionState'), 'Wildcard-tab of beheerinstelling ontbreekt')
assert.ok(wildcardPanel.includes('players') && wildcardPanel.includes('wildcards') && wildcardPanel.includes('predictedRank'), 'Wildcard moet per speler één voorspelling met verwachte positie bewaren')
assert.ok(wildcardPanel.includes('matchesCurrentList') && wildcardPanel.includes('submissionsOpen'), 'Wildcard moet huidige lijst controleren en inzendingen kunnen sluiten')
assert.ok(appSource.includes('WildcardReviewAdmin') && appSource.includes('wildcardReviewPending!==0'), 'Jaarovergang moet wachten tot de wildcardcontrole geladen en afgerond is')
assert.ok(wildcardReviewAdmin.includes("collectionGroup(db, 'wildcards')") && wildcardReviewAdmin.includes('Goedkeuren & belonen'), 'Admin moet wildcardinzendingen uit alle spelersaccounts ophalen en handmatig laten goedkeuren')
assert.ok(wildcardReviewAdmin.includes('wildcardReward') && wildcardScoringSource.includes('distance <= 50') && wildcardScoringSource.includes('distance <= 25') && wildcardScoringSource.includes('distance <= 10'), 'Wildcardbeloningstaffel ontbreekt of wijkt af')
assert.ok(wildcardReviewAdmin.includes('runTransaction(db') && wildcardReviewAdmin.includes('prior.exists()'), 'Wildcardbeloning moet atomair en maximaal één keer worden uitgekeerd')
assert.ok(firestoreRules.includes('match /wildcardResults/{resultId}'), 'Firestore-regels voor wildcardresultaten ontbreken')
assert.ok(appSource.includes('admin-settings-group') && appSource.includes('Seizoensregeling') && appSource.includes('Wildcard & editie'), 'Spel & markt moet in duidelijke beheergroepen zijn verdeeld')
assert.ok(firestoreRules.includes('match /wildcards/{yearId}') && firestoreRules.includes('wildcardSubmissionsOpen(yearId)') && firestoreRules.includes('documents/settings/wildcard;') && firestoreRules.includes('get(settingsPath).data.targetYear == yearId') && firestoreRules.includes('get(settingsPath).data.open == true') && firestoreRules.includes('allow delete: if false'), 'Wildcard moet privé, aan precies één ingesteld doeljaar gekoppeld en server-side sluitbaar zijn')
assert.ok(appSource.includes('if (isAdmin)') && appSource.includes('setWildcardSubmissionsOpen(false)'), 'Wildcard moet gesloten blijven totdat beheer het doeljaar initialiseert')
assert.ok(firestoreRules.includes("'wildcard'"), 'Wildcard-pagina ontbreekt in presence-regels')
assert.ok(genreIndexSource.includes('normalizeManualGenreSelection') && genreIndexSource.includes('toggleManualGenreSelection'), 'Handmatige genre-normalisatie ontbreekt')
for (const [fileName, source] of [['App.tsx', appSource], ['WildcardPanel.tsx', wildcardPanel]]) {
  const syntaxCheck = typescript.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: { target: typescript.ScriptTarget.ES2022, module: typescript.ModuleKind.ESNext, jsx: typescript.JsxEmit.ReactJSX, strict: true }
  })
  const syntaxErrors = (syntaxCheck.diagnostics || []).filter(diagnostic => diagnostic.category === typescript.DiagnosticCategory.Error)
  assert.equal(syntaxErrors.length, 0, `${fileName}: TS/JSX-syntaxfout: ${syntaxErrors.map(d => typescript.flattenDiagnosticMessageText(d.messageText, '\n')).join('; ')}`)
}
assert.ok(appSource.includes('normalizeManualGenreSelection(genreEditSelectedGenres)') && appSource.includes('toggleManualGenreSelection(current,genre,e.target.checked)'), 'Admin-editor moet onbekend automatisch vervangen door het gekozen genre')
assert.ok(appSource.includes("!manual && (entry?.status === 'error'") && appSource.includes("!entry?.manualGenres?.length && (entry?.status==='error'"), 'Handmatig gecorrigeerde tracks mogen niet terugkeren in fout- of retrywachtrijen')
assert.ok(appSource.includes('trackGenreKey(track)') && genreIndexSource.includes('trackGenreIdentity'), 'Genre-index moet via stabiele titel/artiest-identiteit aan volgende edities gekoppeld blijven')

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


for (const [label, source, jsx] of [['trend core', trendCore, false], ['trend cron endpoint', trendCron, false], ['trend admin endpoint', trendApi, false], ['seizoensberekening', seasonsSource, false], ['App', appSource, true], ['wildcardinvoer', wildcardPanel, true], ['wildcardcontrole', wildcardReviewAdmin, true], ['wildcardscore', wildcardScoringSource, false], ['prognosedashboard', forecastPanel, true], ['vragenbankbeheer', questionAdminSource, true], ['albumhoesindex', artworkSource, false], ['Wikipedia-genres API', wikipediaGenresApi, false], ['Wikipedia-cover API', wikipediaCoverApi, false], ['muzieknieuws API', musicNewsApi, false], ['handelslogica', gameLibrarySource, false]]) {
  const result = typescript.transpileModule(source, { compilerOptions: { target: typescript.ScriptTarget.ES2022, module: typescript.ModuleKind.ESNext, strict: true, ...(jsx ? { jsx: typescript.JsxEmit.ReactJSX } : {}) }, reportDiagnostics: true })
  const errors = (result.diagnostics || []).filter(diagnostic => diagnostic.category === typescript.DiagnosticCategory.Error)
  assert.equal(errors.length, 0, `${label}: TypeScript-syntaxisfout: ${errors.map(e => typescript.flattenDiagnosticMessageText(e.messageText, '\n')).join('; ')}`)
}

// Verify that an empty upstream chart response preserves the previously saved source values.
const trendJavascript = typescript.transpileModule(trendCore, {
  compilerOptions: { target: typescript.ScriptTarget.ES2022, module: typescript.ModuleKind.CommonJS, strict: true }
}).outputText
const trendExports = {}
const trendSandbox = {
  exports: trendExports,
  AbortSignal: globalThis.AbortSignal,
  URLSearchParams: globalThis.URLSearchParams,
  Date: globalThis.Date,
  process: { env: {} },
  fetch: async url => {
    const address = String(url)
    if (address.includes('rss.marketingtools.apple.com')) return { ok: true, json: async () => ({ feed: { results: [] } }) }
    if (address.includes('api.deezer.com')) return { ok: true, json: async () => ({ data: [{ title_short: 'Bohemian Rhapsody', artist: { name: 'Queen' } }] }) }
    if (address.includes('trends.google.com')) return { ok: true, text: async () => '<rss><channel><item><title><![CDATA[Bohemian Rhapsody Queen]]></title><ht:approx_traffic>50000+</ht:approx_traffic></item></channel></rss>' }
    throw new Error(`Onverwachte trendbron: ${address}`)
  }
}
vm.runInNewContext(trendJavascript, trendSandbox, { timeout: 10000 })
const preservedTrend = await trendExports.buildMusicTrendSnapshot('top-2000-2025', [{ rank: 1, title: 'Bohemian Rhapsody', artist: 'Queen' }], {
  editionId: 'top-2000-2025', generatedAt: 1, model: 'cross-source-chart-presence-v2', availableSources: 2,
  sources: {
    apple: { name: 'Apple Music NL', available: true, chartCount: 100, matchedTracks: 1, error: null },
    deezer: { name: 'Deezer Global', available: true, chartCount: 100, matchedTracks: 1, error: null },
    google: { name: 'Google Trends', available: true, chartCount: 1, matchedTracks: 1, error: null }
  },
  rows: [{ rank: 1, title: 'Bohemian Rhapsody', artist: 'Queen', appleRank: 8, deezerRank: 20, googleTrend: true, googleTerms: [], googleTraffic: '50000+', score: 86, sourceCount: 2 }]
})
assert.equal(preservedTrend.rows[0].appleRank, 8, 'Lege Apple-respons mag de vorige Apple-score niet wissen')
assert.equal(preservedTrend.sources.apple.stale, true, 'Een lege Apple-respons moet als verouderde bron zichtbaar zijn')
assert.equal(preservedTrend.rows[0].deezerRank, 1, 'Een werkende Deezer-bron moet wel worden bijgewerkt')
assert.equal(preservedTrend.rows[0].score, 97, 'De chartscore moet Apple en Deezer elk voor exact 50% meetellen')


// Exercise the approved wildcard reward schedule at every boundary.
const wildcardJavascript = typescript.transpileModule(wildcardScoringSource, {
  compilerOptions: { target: typescript.ScriptTarget.ES2022, module: typescript.ModuleKind.CommonJS, strict: true }
}).outputText
const wildcardExports = {}
vm.runInNewContext(wildcardJavascript, { exports: wildcardExports }, { timeout: 10000 })
assert.equal(wildcardExports.wildcardReward(100, 100), 500, 'Exacte wildcardpositie moet 500 pt opleveren')
assert.equal(wildcardExports.wildcardReward(100, 110), 250, 'Tien plaatsen verschil moet 250 pt opleveren')
assert.equal(wildcardExports.wildcardReward(100, 125), 150, '25 plaatsen verschil moet 150 pt opleveren')
assert.equal(wildcardExports.wildcardReward(100, 150), 100, '50 plaatsen verschil moet 100 pt opleveren')
assert.equal(wildcardExports.wildcardReward(100, 151), 50, 'Meer dan 50 plaatsen verschil moet de basisbeloning opleveren')
assert.equal(wildcardExports.wildcardReward(100, null), 0, 'Een nummer buiten de lijst moet 0 pt opleveren')

// Exercise the exact client-side season and price helpers against agreed edge cases.
const seasonJavascript = typescript.transpileModule(seasonsSource, {
  compilerOptions: { target: typescript.ScriptTarget.ES2022, module: typescript.ModuleKind.CommonJS, strict: true }
}).outputText
const seasonExports = {}
vm.runInNewContext(seasonJavascript, { exports: seasonExports }, { timeout: 10000 })
const seasonAt = (year, month, day) => seasonExports.getSeasonStatus(new Date(Date.UTC(year, month - 1, day)), 'auto', 14).phase
assert.equal(seasonExports.DEFAULT_PURCHASE_PERCENTAGES.offSeason, 150, 'Buiten-seizoenpercentage moet als standaard 150% zijn')
assert.equal(seasonAt(2026, 3, 1), 'off-season', '1 maart moet buiten seizoen zijn')
assert.equal(seasonAt(2026, 11, 30), 'off-season', '30 november moet buiten seizoen zijn')
assert.equal(seasonAt(2026, 12, 14), 'off-season', '14 december moet nog buiten seizoen zijn')
assert.equal(seasonAt(2026, 12, 15), 'active', '15 december moet actief seizoen starten')
assert.equal(seasonAt(2027, 2, 1), 'final-month', 'Februari moet laatste handelsmaand zijn')
assert.equal(seasonExports.calculatePurchasePrice(1000, 150), 1500, '150%-aankoop van 1.000 moet 1.500 kosten')
assert.equal(Math.floor(seasonExports.calculatePurchasePrice(1000, 150) * 0.9), 1350, 'Verkoop moet 90% van de werkelijk betaalde 1.500 opleveren')

// Exercise the manual genre selector: a concrete genre must displace the placeholder 'onbekend'.
const genreJavascript = typescript.transpileModule(genreIndexSource, {
  compilerOptions: { target: typescript.ScriptTarget.ES2022, module: typescript.ModuleKind.CommonJS, strict: true }
}).outputText
const genreExports = {}
vm.runInNewContext(genreJavascript, { exports: genreExports }, { timeout: 10000 })
assert.deepEqual(Array.from(genreExports.toggleManualGenreSelection(['onbekend'], 'rock', true)), ['rock'], 'Een werkelijk genre moet onbekend automatisch vervangen')
assert.deepEqual(Array.from(genreExports.toggleManualGenreSelection(['rock', 'pop'], 'onbekend', true)), ['onbekend'], 'Onbekend mag niet naast concrete genres blijven staan')
assert.deepEqual(Array.from(genreExports.normalizeManualGenreSelection(['onbekend', 'rock', 'pop'])), ['rock', 'pop'], 'Opslaan mag onbekend nooit naast een echte genrecorrectie bewaren')
assert.equal(genreExports.trackGenreKey({ title: 'The Song', artist: 'The Artist' }), genreExports.trackGenreKey({ title: ' THE SONG ', artist: 'the artist' }), 'Genre-ID moet onafhankelijk zijn van rang, jaar en hoofdlettergebruik')

console.log('VALIDATIE GESLAAGD')
console.log(`Project: v${packageJson.version}`)
console.log(`Vragenbank: ${questionSeeds.length + 12} conceptvragen · ${questionSeeds.length} nieuwe seeds · ${verifiedHistoricalQuestions} historische antwoorden rij-voor-rij geverifieerd`)
console.log(`Historische dataset: ${historical.rows.length.toLocaleString('nl-NL')} nummers · ${historical.years.length} jaargangen (${Math.min(...historical.years)}–${Math.max(...historical.years)})`)
console.log(`Walk-forward: ${backtest.startYear}–${backtest.endYear} · ${backtest.targetPresentTrackYears.toLocaleString('nl-NL')} doeljaarobservaties`)
for (const [name, metric] of Object.entries({ baseline: backtest.baseline, recent: backtest.recent, allTime: backtest.allTime })) {
  console.log(`${name}: MAE ${metric.meanAbsoluteError} · mediaan ${metric.medianAbsoluteError} · binnen 250: ${metric.within250}% · n=${metric.samples}`)
}
console.log('Trendmodel: Apple Music 50% + Deezer 50%; Google Trends uitsluitend context')
console.log(`Automatische trends: 3× per dag Europe/Vienna · ${coverIds.tracks.length.toLocaleString('nl-NL')} bestaande MusicBrainz-ID’s voor albumhoeszoekactie`)
console.log('Beveiliging: één positie per transactie, verplichte gekoppelde ledger en geen wijzigingen aan overige posities')
console.log('Wildcard: één privévoorspelling per speler/jaargang; handmatige admincontrole, 50–500 pt beloning en eenmalige saldo-uitbetaling')
console.log('Genre-index: onbekend wordt bij handmatige classificatie vervangen; bestaande Firestore-index blijft editie-overstijgend behouden')
console.log('Seizoensprijs: 150% buiten seizoen (instelbaar), toeslag t/m 14 december; verkoop 90% van geverifieerde werkelijk betaalde aankoopprijs')
