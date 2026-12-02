import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToPipeableStream } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { PassThrough } from 'node:stream'
import { createServer } from 'vite'

const storage = new Map([['pp-country', 'pk']])
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
  key: (index) => [...storage.keys()][index] ?? null,
  get length() { return storage.size },
}
globalThis.document = { documentElement: {} }

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' })
try {
  const { default: i18n } = await vite.ssrLoadModule('/src/i18n.js')
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
  const { analyzeRecord, areaUnitKey, getRecord, getRecords, roadAccessEntries, roadSides, searchRecords } = await vite.ssrLoadModule('/src/data/records.js')
  const backup = await vite.ssrLoadModule('/src/data/backup.js')
  const activity = await vite.ssrLoadModule('/src/data/activity.js')
  const { laws } = await vite.ssrLoadModule('/src/data/inheritance/rulesets.js')
  const { show, add, frac } = await vite.ssrLoadModule('/src/data/inheritance/engine.js')
  const { listen } = await vite.ssrLoadModule('/src/audio.js')

  const terms = (record) => analyzeRecord(record).map(({ term }) => term)
  assert.deepEqual(terms(getRecord('pk', 'PK-002')), ['deed', 'boundaries', 'road', 'mortgage', 'history'])
  assert.deepEqual(terms(getRecord('lk', 'LK-002')), ['dispute'])
  assert.deepEqual(terms(getRecord('lk', 'LK-001')), [])
  assert.deepEqual(terms(getRecord('lk', 'LK-003')), [])
  assert.deepEqual(roadSides(getRecord('lk', 'LK-003')), ['north', 'east'])
  assert.equal(searchRecords('pk', '  KHAN ')[0].id, 'PK-001')
  assert.equal(searchRecords('lk', 'temple road')[0].id, 'LK-001')
  assert.equal(searchRecords('lk', 'gunawardena')[0].id, 'LK-001')
  assert.equal(searchRecords('lk', 'DEMO-PK-204').length, 0)
  assert.equal(searchRecords('pk', 'does not exist').length, 0)
  assert.equal(getRecords('invalid').length, 0)
  assert.deepEqual(terms(getRecord('pk', 'PK-003')), [])
  assert.deepEqual(terms(getRecord('pk', 'PK-004')), ['boundaries', 'road', 'mortgage', 'history'])
  assert.deepEqual(terms(getRecord('lk', 'LK-004')), [])
  assert.deepEqual(terms(getRecord('lk', 'LK-005')), ['dispute', 'deed', 'boundaries', 'road'])
  assert.equal(areaUnitKey('pk'), 'marla')
  assert.equal(areaUnitKey('lk'), 'perches')
  const pk2 = analyzeRecord(getRecord('pk', 'PK-002'))
  assert.ok(pk2.find(({ term }) => term === 'mortgage').evidence.some(({ key, lender }) =>
    key === 'mortgageOpen' && lender === 'Sample Lender'))
  assert.ok(pk2.find(({ term }) => term === 'boundaries').evidence[0].sides.includes('west'))
  assert.ok(analyzeRecord(getRecord('pk', 'PK-004')).find(({ term }) => term === 'history')
    .evidence.some(({ key }) => key === 'historyOwnerMismatch'))
  const roadWithoutName = { ...getRecord('pk', 'PK-001'), boundaries: { ...getRecord('pk', 'PK-001').boundaries, north: { type: 'road' } } }
  assert.deepEqual(roadAccessEntries(roadWithoutName), [{ side: 'north', name: null }])
  const mortgageRecord = {
    ownerName: 'A. Owner', deedNumber: 'DEMO-1',
    boundaries: { north: { type: 'road', name: 'Road' }, east: { type: 'land', name: 'East' }, south: { type: 'land', name: 'South' }, west: { type: 'land', name: 'West' } },
    history: [
      { year: 2010, type: 'sale', from: 'B. Seller', to: 'A. Owner' },
      { year: 2011, type: 'mortgage', to: 'Sample Bank' },
      { year: 2012, type: 'mortgage', to: 'Sample Bank' },
      { year: 2013, type: 'mortgageRelease', from: 'Sample Bank' },
    ],
  }
  assert.deepEqual(terms(mortgageRecord), ['mortgage'])
  assert.equal(analyzeRecord(mortgageRecord).find(({ term }) => term === 'mortgage').evidence.length, 1)
  mortgageRecord.history.push({ year: 2014, type: 'mortgageRelease', from: 'Sample Bank' })
  assert.deepEqual(terms(mortgageRecord), [])
  console.log('PASS sample records, search, assistant evidence, unit labels, and mortgage matching')

  assert.deepEqual(activity.toggleBookmark('pk', 'PK-002'), ['PK-002'])
  assert.deepEqual(activity.bookmarks('lk'), [])
  activity.saveProgress('pk', 'PK-002', ['deed', 'invalid', 'deed'])
  assert.deepEqual(activity.getProgress('pk', 'PK-002'), ['deed'])
  assert.deepEqual(activity.getProgress('pk', 'PK-001'), [])
  assert.deepEqual(activity.getProgress('lk', 'PK-002'), [])
  activity.saveProgress('lk', undefined, ['road'])
  assert.deepEqual(activity.getProgress('lk'), ['road'])
  storage.set('pp-check-lk', '{broken')
  assert.deepEqual(activity.getProgress('lk'), [])
  activity.rememberSearch('pk', 'Khan')
  assert.deepEqual(activity.rememberSearch('pk', 'khan'), ['khan'])
  for (const query of ['1', '2', '3', '4', '5', '6']) activity.rememberSearch('pk', query)
  assert.deepEqual(activity.recentSearches('pk'), ['6', '5', '4', '3', '2'])
  assert.deepEqual(activity.recentSearches('lk'), [])
  activity.rememberRecord('pk', 'PK-001')
  activity.rememberRecord('pk', 'PK-002')
  activity.rememberRecord('pk', 'PK-001')
  assert.deepEqual(activity.recentRecords('pk'), ['PK-001', 'PK-002'])
  assert.deepEqual(activity.recentRecords('lk'), [])
  console.log('PASS bookmarking, checklist isolation, legacy progress, recent searches, and recent records')

  const result = laws['lk-general'].run({ spouse: true, children: 2, childDied: false })
  assert.deepEqual(result.rows.map((row) => show(row.each)), ['1/2', '1/4'])
  assert.equal(show(result.rows.reduce((total, row) => add(total, row.total), frac(0))), '1')
  assert.equal(laws['lk-general'].run({ spouse: true, children: 1, childDied: true }).status, 'review')
  assert.equal(laws['pk-shia'].form, null)
  const sunni = laws['pk-sunni'].run({ gender: 'male', wives: 1, sons: 1, daughters: 1, father: false, mother: false })
  assert.equal(sunni.status, 'ok')
  assert.equal(show(sunni.rows.reduce((total, row) => add(total, row.total), frac(0))), '1')
  const applications = JSON.parse(await readFile(new URL('../src/data/applications.json', import.meta.url), 'utf8'))
  assert.equal(applications.find(({ id }) => id === 'PP-1002').stage, 4)
  assert.equal(applications.find(({ id }) => id === 'PP-1003').actionNeeded, 'document')
  console.log('PASS inheritance examples and tracker fixtures')

  globalThis.Audio = class {
    play() { return Promise.reject(new Error('No clip')) }
    pause() {}
  }
  const fallback = await new Promise((resolve, reject) =>
    listen({ pieces: ['Test narration.'], lang: 'ur', onEnd: reject, onProblem: resolve }))
  assert.equal(fallback, 'unsupported')
  let stopped = 0
  const cancel = listen({ pieces: ['Test narration.'], lang: 'ur',
    onEnd: assert.fail, onProblem: assert.fail, onStop: () => { stopped += 1 } })
  cancel()
  cancel()
  assert.equal(stopped, 1)
  console.log('PASS narration fallback and cancellation with a simulated audio device')

  function render(path) {
    return new Promise((resolve, reject) => {
      const output = new PassThrough()
      let html = ''
      output.setEncoding('utf8').on('data', (chunk) => { html += chunk }).on('end', () => resolve(html))
      const stream = renderToPipeableStream(createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)), {
        onAllReady: () => stream.pipe(output),
        onError: reject,
      })
    })
  }

  const pages = [
    ['/', /Select|English/], ['/welcome', /Skip walkthrough/], ['/country', /Sri Lanka/],
    ['/home', /Guided mode/], ['/guide', /Choose a task/], ['/search?q=Khan', /A\. Khan/],
    ['/search?q=Ahmed&road=1', /0 results/], ['/record/PK-002', /The deed number is missing/],
    ['/record/PK-001', /marla/],
    ['/record/invalid', /Record not found/], ['/summary?record=PK-002', /Prepare for a lawyer/],
    ['/summary?record=PK-002', /Mortgage to Sample Lender in 2017/],
    ['/summary?record=PK-004', /Ownership history in this sample/],
    ['/summary', /Checklist summary/], ['/summary?record=invalid', /Record not found/],
    ['/compare?a=PK-001&b=PK-002', /Comparison ready/],
    ['/compare?a=PK-001&b=PK-001', /different second record/], ['/saved', /S\. Ahmed/],
    ['/check?record=PK-002&guided=1&item=deed', /1 of 9 steps done/],
    ['/help?q=mortgage', /Mortgage/], ['/help#road', /id="road" open/], ['/calculator', /Review answers/],
    ['/track', /This is a simulation/], ['/track?id=PP-1001', /still processing/],
    ['/track?id=PP-1002', /Keep a copy/], ['/track?id=pp-1003', /which document is missing/],
    ['/track?id=unknown', /No application found/], ['/settings', /High contrast/], ['/settings', /Backup and restore/], ['/bad-route', /couldn’t find/],
  ]
  for (const [path, expected] of pages) assert.match(await render(path), expected, path)
  storage.set('pp-country', 'lk')
  assert.match(await render('/record/LK-001'), /perches/, '/record/LK-001')
  storage.set('pp-country', 'pk')
  console.log(`PASS ${pages.length} route rendering scenarios`)

  const locale = async (lang) => JSON.parse(await readFile(new URL(`../src/locales/${lang}/product.json`, import.meta.url), 'utf8'))
  const leaves = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) =>
    typeof child === 'string' ? [prefix + key] : leaves(child, prefix + key + '.'))
  const base = leaves(await locale('en')).sort()
  for (const lang of ['ur', 'si', 'ta']) {
    assert.deepEqual(leaves(await locale(lang)).sort(), base, `${lang} locale coverage`)
    await i18n.changeLanguage(lang)
    assert.equal(document.documentElement.dir, lang === 'ur' ? 'rtl' : 'ltr')
    assert.match(await render('/record/PK-002'), new RegExp(i18n.t('product.assistant')))
  }
  const summaryLocale = async (lang) => JSON.parse(await readFile(new URL(`../src/locales/${lang}/summary.json`, import.meta.url), 'utf8'))
  const summaryBase = leaves(await summaryLocale('en')).sort()
  for (const lang of ['ur', 'si', 'ta']) {
    assert.deepEqual(leaves(await summaryLocale(lang)).sort(), summaryBase, `${lang} summary locale coverage`)
  }
  const checkLocale = async (lang) => JSON.parse(await readFile(new URL(`../src/locales/${lang}/check.json`, import.meta.url), 'utf8'))
  const checkBase = leaves(await checkLocale('en')).sort()
  for (const lang of ['ur', 'si', 'ta']) {
    assert.deepEqual(leaves(await checkLocale(lang)).sort(), checkBase, `${lang} checklist locale coverage`)
  }
  const settingsLocale = async (lang) => JSON.parse(await readFile(new URL(`../src/locales/${lang}/trackSettings.json`, import.meta.url), 'utf8'))
  const settingsBase = leaves(await settingsLocale('en')).sort()
  for (const lang of ['ur', 'si', 'ta']) {
    assert.deepEqual(leaves(await settingsLocale(lang)).sort(), settingsBase, `${lang} settings locale coverage`)
  }
  assert.deepEqual(activity.toggleBookmark('pk', 'PK-002'), [])
  activity.clearSearches('pk')
  assert.deepEqual(activity.recentSearches('pk'), [])
  activity.toggleBookmark('pk', 'PK-001')
  activity.saveProgress('pk', 'PK-001', ['deed'])
  activity.rememberSearch('pk', 'Plot 24')
  activity.rememberRecord('pk', 'PK-001')
  activity.clearActivity()
  assert.deepEqual(activity.bookmarks('pk'), [])
  assert.deepEqual(activity.getProgress('pk', 'PK-001'), [])
  assert.deepEqual(activity.recentSearches('pk'), [])
  assert.deepEqual(activity.recentRecords('pk'), [])
  console.log('PASS translated assistant, locale key parity, language direction, clearing saved state, and clearing all activity')

  storage.set('pp-bookmarks-pk', '["PK-001"]')
  storage.set('pp-settings', '{"text":"large","contrast":true,"audio":false}')
  const backupText = backup.serializeBackup()
  const parsedBackup = JSON.parse(backupText)
  assert.equal(parsedBackup.app, 'pattapehchan')
  assert.equal(parsedBackup.version, 1)
  assert.equal(parsedBackup.data['pp-bookmarks-pk'], '["PK-001"]')
  storage.delete('pp-bookmarks-pk')
  storage.set('pp-settings', '{}')
  assert.equal(backup.importBackup(backupText), Object.keys(parsedBackup.data).length)
  assert.deepEqual(activity.bookmarks('pk'), ['PK-001'])
  assert.equal(JSON.parse(storage.get('pp-settings')).text, 'large')
  assert.throws(() => backup.importBackup('{broken'))
  assert.throws(() => backup.importBackup(JSON.stringify({ app: 'pattapehchan', version: 1, data: { 'bad-key': 'x' } })))
  console.log('PASS backup export and validated import')
} finally {
  await vite.close()
}
