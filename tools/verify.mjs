import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getStockholmTodayIso,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtSekOre,
  formatOreForInput,
  parseSekOreStrict,
  computePeriodEndIso,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeSeLakemedel
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, zero inline style attrs, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="sv"[^>]*\bdata-region="SE"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes for strict CSP');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual sv + en dictionary completeness and safe fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'sv']);
  const svKeys = Object.keys(messages.sv).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, svKeys);
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of svKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
  }
  assert.equal(matchLanguage('sv-SE'), 'sv');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fi-FI']), 'sv');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeSeLakemedel AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 30, 'Must have 30+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeSeLakemedel(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeSeLakemedel failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('P1-03 periodStartDate guards, out-of-window retraction, and strict input validation', () => {
  // Active 12-month period starting in 2025-07-01..2026-06-15
  const validP = computeSeLakemedel({ periodStartDate: '2025-07-01' }, { evaluationDate: '2026-06-15' });
  assert.equal(validP.ok, true);
  assert.equal(validP.periodEndDate, '2026-06-30');
  assert.equal(validP.periodAssumedActive, false);

  // Legacy pre-2025-07-01 period rejected
  const legacy = computeSeLakemedel({ periodStartDate: '2025-06-15' }, { evaluationDate: '2026-03-01' });
  assert.equal(legacy.ok, false);
  assert.equal(legacy.reason, 'legacy-pre-reform-period');

  // Expired period rejected (2025-07-01 -> 2026-06-30 evaluated on 2026-07-01)
  const expired = computeSeLakemedel({ periodStartDate: '2025-07-01' }, { evaluationDate: '2026-07-01' });
  assert.equal(expired.ok, false);
  assert.equal(expired.reason, 'period-expired');

  // Future periodStartDate rejected
  const future = computeSeLakemedel({ periodStartDate: '2026-08-01' }, { evaluationDate: '2026-06-15' });
  assert.equal(future.ok, false);
  assert.equal(future.reason, 'future-period-start-date');

  // Invalid calendar date rejected
  const badDate = computeSeLakemedel({ periodStartDate: '2026-02-30' }, { evaluationDate: '2026-06-15' });
  assert.equal(badDate.ok, false);
  assert.equal(badDate.reason, 'invalid-period-start-date');

  // Out-of-window 2027-01-01 retracts immediately
  const oow = computeSeLakemedel({}, { evaluationDate: '2027-01-01' });
  assert.equal(oow.ok, false);
  assert.equal(oow.actionsAllowed, false);

  // Conflicting Sek + Ore rejected
  assert.equal(computeSeLakemedel({ priorEligibleGrossSek: '1500.00', priorEligibleGrossOre: 150000 }, { evaluationDate: '2026-06-15' }).ok, false);

  // Unknown key, Symbol key, non-enumerable key rejected
  assert.equal(computeSeLakemedel({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeSeLakemedel({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'patientCategory', { value: 'adult', enumerable: false });
  assert.equal(computeSeLakemedel(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip, invalid hash rejection, formatters & directory names', () => {
  const hash = encodeScenarioHash(DEFAULT_STATE);
  const parsed = parseScenarioHash(hash, '2026-06-15');
  assert.deepEqual(parsed, DEFAULT_STATE);
  assert.equal(parseScenarioHashStatus('#bad=1', '2026-06-15').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#ps=2025-06-15', '2026-03-01').status, 'invalid');

  assert.equal(fmtSekOre(125000, 'sv'), '1\u00a0250,00\u00a0kr');
  assert.equal(fmtSekOre(125000, 'en'), 'SEK 1,250.00');
  assert.equal(formatOreForInput(711672), '7116.72');
  assert.equal(parseSekOreStrict('7116.72').ore, 711672);
  assert.equal(parseSekOreStrict('7,116.72').ok, false);
  assert.equal(computePeriodEndIso('2026-03-15'), '2027-03-14');
  assert.equal(computePeriodEndIso('2024-02-29'), '2025-02-28');

  assert.equal(typeof getStockholmTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-06-15T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), true);

  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { priorEligibleGrossSek: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('P0-01 & P1-01..03 & P2-01..02 DOM/localStorage lifecycle regression (save->reload->edit->reload, fault injection, 2027 crossing)', async () => {
  const vm = await import('node:vm');

  function makeMockDom(storageMap, { nowIso = '2026-06-15T12:00:00Z', hooks = {} } = {}) {
    const nodes = new Map();
    const listeners = new Map();
    const makeEl = (id, initVal = '') => {
      const elListeners = new Map();
      const attrs = new Map();
      const classes = new Set();
      const node = {
        id,
        value: initVal,
        textContent: '',
        hidden: ['storageBanner', 'errorBanner', 'lawReview', 'validationMsg', 'policyNotice', 'undoBtn'].includes(id),
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          add: c => classes.add(c),
          remove: c => classes.delete(c),
          toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
          contains: c => classes.has(c)
        },
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: k => (attrs.has(k) ? attrs.get(k) : null),
        addEventListener: (ev, fn) => {
          if (!elListeners.has(ev)) elListeners.set(ev, []);
          elListeners.get(ev).push(fn);
        },
        click: () => { for (const fn of (elListeners.get('click') || [])) fn({ target: node }); },
        dispatchInput: val => { node.value = val; for (const fn of (elListeners.get('input') || [])) fn({ target: node }); },
        dispatchChange: val => { node.value = val; for (const fn of (elListeners.get('change') || [])) fn({ target: node }); }
      };
      nodes.set(id, node);
      return node;
    };

    const allIds = [
      'heroTotalOut', 'heroSubOut', 'statusPill', 'barThisPayFill', 'barSubsidyFill', 'barCumPayFill', 'barRemainFill',
      'barThisPayVal', 'barSubsidyVal', 'barCumPayVal', 'barRemainVal',
      'eligiblePayOut', 'eligiblePaySub', 'subsidyOut', 'subsidySub', 'remainPayOut', 'remainPaySub',
      'remainGrossOut', 'remainGrossSub', 'rowPriorGrossOut', 'rowNewGrossOut', 'rowCumPayOut', 'rowExtraOut', 'rowPeriodOut',
      'traceRuleVal', 'validationMsg', 'policyNotice', 'lawReview', 'storageBanner', 'storageBannerText', 'recoverStorageBtn',
      'errorBanner', 'errorReset', 'toast', 'toastText', 'undoBtn', 'undoStepBtn', 'redoStepBtn', 'langToggleBtn',
      'copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn', 'share', 'shareIncludeScenarioBtn', 'help', 'closeHelpBtn',
      'saveLocalBtn', 'clearSavedBtn', 'resetBtn',
      'presetBand12Btn', 'presetBand34Btn', 'presetFrikortBtn', 'presetChildBtn',
      'patientCategoryIn', 'priorEligibleGrossIn', 'currentEligibleGrossIn', 'declinedGenericDiffIn', 'nonBenefitDrugIn', 'periodStartDateIn'
    ];
    for (const id of allIds) makeEl(id);

    const localStorage = {
      getItem: k => {
        if (hooks.onGetItem) hooks.onGetItem(k);
        return storageMap.has(k) ? storageMap.get(k) : null;
      },
      setItem: (k, v) => {
        if (hooks.onSetItem) hooks.onSetItem(k, v);
        storageMap.set(k, String(v));
      },
      removeItem: k => {
        if (hooks.onRemoveItem) hooks.onRemoveItem(k);
        storageMap.delete(k);
      }
    };

    const RealDate = Date;
    let fakeNowMs = RealDate.parse(nowIso);
    class FakeDate extends RealDate {
      constructor(...args) {
        if (args.length === 0) super(fakeNowMs);
        else super(...args);
      }
      static now() { return fakeNowMs; }
    }

    const winListeners = new Map();
    const docListeners = new Map();
    const ctx = {
      Date: FakeDate,
      Intl,
      BigInt,
      URLSearchParams,
      Set,
      Map,
      Object,
      Array,
      Number,
      String,
      Boolean,
      Math,
      JSON,
      Error,
      TypeError,
      RegExp,
      console,
      crypto: globalThis.crypto,
      setTimeout: () => 0,
      clearTimeout: () => {},
      navigator: { languages: ['sv-SE'] },
      location: { origin: 'https://example.test', pathname: '/', search: '', hash: '' },
      history: { state: null, replaceState: () => {} },
      localStorage,
      window: {
        addEventListener: (ev, fn) => {
          if (!winListeners.has(ev)) winListeners.set(ev, []);
          winListeners.get(ev).push(fn);
        },
        print: () => {}
      },
      document: {
        documentElement: { lang: 'sv' },
        visibilityState: 'visible',
        getElementById: id => nodes.get(id) || null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: (ev, fn) => {
          if (!docListeners.has(ev)) docListeners.set(ev, []);
          docListeners.get(ev).push(fn);
        }
      }
    };
    vm.createContext(ctx);
    for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
      vm.runInContext(read(file), ctx, { filename: file });
    }
    return {
      nodes,
      setNow: iso => { fakeNowMs = RealDate.parse(iso); },
      fireWindow: ev => { for (const fn of (winListeners.get(ev) || [])) fn({}); }
    };
  }

  // 1. P0-01: Save -> Reload -> Restore (empty date + non-default child <18) -> Edit (valid date + adult) -> Reload
  const store1 = new Map();
  const s1 = makeMockDom(store1);
  s1.nodes.get('presetChildBtn').click();
  s1.nodes.get('saveLocalBtn').click();
  assert.equal(store1.get('se-lakemedel.storageOptIn'), '1');
  assert.ok(store1.get('se-lakemedel.state.v2'), 'V2 state must be saved');

  const s2 = makeMockDom(store1);
  assert.equal(s2.nodes.get('storageBanner').hidden, true, 'Reloading saved state with empty date must NOT flag corrupt');
  assert.equal(s2.nodes.get('patientCategoryIn').value, 'child_under_18');
  assert.equal(s2.nodes.get('heroTotalOut').textContent, '0,00\u00a0kr');

  // Edit to adult with valid periodStartDate and reload again
  s2.nodes.get('patientCategoryIn').dispatchChange('adult');
  s2.nodes.get('periodStartDateIn').dispatchInput('2026-01-15');
  const s3 = makeMockDom(store1);
  assert.equal(s3.nodes.get('storageBanner').hidden, true, 'Reloading saved state with valid periodStartDate must NOT flag corrupt');
  assert.equal(s3.nodes.get('patientCategoryIn').value, 'adult');
  assert.equal(s3.nodes.get('periodStartDateIn').value, '2026-01-15');
  assert.equal(s3.nodes.get('rowPeriodOut').textContent, '2026-01-15 – 2027-01-14');

  // 2. P1-01: Opt-out when getItem(OPTIN_GEN_KEY) throws must abort, retain keys, and show toastClearFailed
  let failGetGen = true;
  const s4 = makeMockDom(store1, {
    hooks: {
      onGetItem: k => { if (failGetGen && k === 'se-lakemedel.storageOptInGen') throw new Error('storage read fail'); }
    }
  });
  failGetGen = false;
  // Boot cleanly first, then enable fault before clicking opt-out
  const s4Clean = makeMockDom(store1, {
    hooks: {
      onGetItem: k => { if (failGetGen && k === 'se-lakemedel.storageOptInGen') throw new Error('storage read fail'); }
    }
  });
  failGetGen = true;
  s4Clean.nodes.get('saveLocalBtn').click();
  assert.equal(store1.get('se-lakemedel.storageOptIn'), '1', 'Opt-out must NOT claim cleared when getItem throws');
  assert.equal(s4Clean.nodes.get('toastText').textContent, messages.sv.toastClearFailed);
  failGetGen = false;
  s4Clean.nodes.get('saveLocalBtn').click();
  assert.equal(store1.size, 0, 'Retry opt-out after transient getItem failure must clear all keys');

  // 3. P1-02: Initial opt-in fails on LANG_KEY + removeItem fails on V2 -> retains ownership so Clear Saved retry deletes all keys
  const store2 = new Map();
  let failLangWrite = true;
  let failV2Remove = true;
  const s5 = makeMockDom(store2, {
    hooks: {
      onSetItem: k => { if (failLangWrite && k === 'se-lakemedel.language') throw new Error('QuotaExceededError'); },
      onRemoveItem: k => { if (failV2Remove && k === 'se-lakemedel.state.v2') throw new Error('remove fail'); }
    }
  });
  s5.nodes.get('saveLocalBtn').click();
  assert.equal(s5.nodes.get('toastText').textContent, messages.sv.toastClearFailed, 'Failed rollback must warn user');
  assert.ok(store2.has('se-lakemedel.state.v2'), 'V2 key still present after failed rollback');
  failV2Remove = false;
  s5.nodes.get('clearSavedBtn').click();
  assert.equal(store2.size, 0, 'Clear Saved retry must succeed using retained ownership token');

  // 4. P1-03 & P2-01: Live Stockholm crossing into 2027-01-01 blocks Save Local (0 writes) & beforeprint retracts with errOutOfWindow
  const store3 = new Map();
  const s6 = makeMockDom(store3, { nowIso: '2026-12-31T22:59:00Z' }); // 23:59 CET
  assert.equal(s6.nodes.get('validationMsg').hidden, true);
  s6.setNow('2026-12-31T23:01:00Z'); // 2027-01-01 00:01 CET in Europe/Stockholm!
  s6.nodes.get('saveLocalBtn').click();
  assert.equal(store3.size, 0, 'Save Local after crossing into 2027 Stockholm time must write 0 keys');
  assert.equal(s6.nodes.get('validationMsg').hidden, false);
  assert.equal(s6.nodes.get('validationMsg').textContent, messages.sv.errOutOfWindow);
  s6.fireWindow('beforeprint');
  assert.equal(s6.nodes.get('heroTotalOut').textContent, '—');

  // 5. P2-02: Clear Saved from corrupt storage state re-renders valid UI
  const store4 = new Map([
    ['se-lakemedel.storageOptIn', '1'],
    ['se-lakemedel.storageOptInGen', 'gen-corrupt-1'],
    ['se-lakemedel.state.v2', '{corrupt']
  ]);
  const s7 = makeMockDom(store4);
  assert.equal(s7.nodes.get('storageBanner').hidden, false);
  assert.equal(s7.nodes.get('heroTotalOut').textContent, '—');
  s7.nodes.get('clearSavedBtn').click();
  assert.equal(store4.size, 0);
  assert.equal(s7.nodes.get('storageBanner').hidden, true);
  assert.notEqual(s7.nodes.get('heroTotalOut').textContent, '—', 'Clear Saved from corrupt state must re-render valid output');
});
