'use strict';

// Single-source-of-truth adapter delegating all Sweden 2026 Högkostnadsskydd för läkemedel
// (Lag (2002:160) 5 § [Lag (2025:578)], 18 §, 19 §, 21 §, 21 a §; Förordning (2025:872))
// exact BigInt calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const SeLakemedelCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const SE_2026 = DESCRIPTOR.params.se2026;

const LAW_META = Object.freeze({
  region: 'SE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getStockholmTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getStockholmTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Stockholm',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = getStockholmTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const PRISBASBELOPP_2026_ORE = Number(SE_2026.prisbasbeloppOre); // 5920000 (SEK 59,200.00)
const KOSTNADSTAK_2026_ORE = Number(SE_2026.kostnadstakOre); // 380000 (SEK 3,800.00)
const T4_CEIL_ORE = Number(SE_2026.t4CeilOre); // 711672 (SEK 7,116.72)
const MAX_ELIGIBLE_GROSS_ORE = Number(SE_2026.maxEligibleGrossOre); // 50000000 (SEK 500,000.00)
const MAX_EXTRA_ORE = Number(SE_2026.maxExtraOre); // 10000000 (SEK 100,000.00)

const VALID_PATIENT_CATEGORIES = Object.freeze([
  'adult',
  'child_under_18',
  'contraceptive_under_21',
  'free_consumables_18_3'
]);

const DEFAULT_STATE = Object.freeze({
  patientCategory: 'adult',
  priorEligibleGrossOre: 150000,
  currentEligibleGrossOre: 150000,
  declinedGenericDiffOre: 0,
  nonBenefitDrugOre: 0,
  periodStartDate: ''
});

const SCENARIO_PRESETS = Object.freeze({
  band1To2Transition: Object.freeze({ ...DEFAULT_STATE }),
  band3To4HighCost: Object.freeze({
    ...DEFAULT_STATE,
    patientCategory: 'adult',
    priorEligibleGrossOre: 450000,
    currentEligibleGrossOre: 150000,
    declinedGenericDiffOre: 0,
    nonBenefitDrugOre: 0,
    periodStartDate: ''
  }),
  frikortWithRefusal: Object.freeze({
    ...DEFAULT_STATE,
    patientCategory: 'adult',
    priorEligibleGrossOre: 750000,
    currentEligibleGrossOre: 90000,
    declinedGenericDiffOre: 14550,
    nonBenefitDrugOre: 32000,
    periodStartDate: ''
  }),
  childUnder18Free: Object.freeze({
    ...DEFAULT_STATE,
    patientCategory: 'child_under_18',
    priorEligibleGrossOre: 0,
    currentEligibleGrossOre: 185000,
    declinedGenericDiffOre: 0,
    nonBenefitDrugOre: 0,
    periodStartDate: ''
  })
});

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'priorEligibleGrossSek',
  'currentEligibleGrossSek',
  'declinedGenericDiffSek',
  'nonBenefitDrugSek',
  'periodStartDate'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const MONEY_FIELDS = Object.freeze([
  { sekKey: 'priorEligibleGrossSek', oreKey: 'priorEligibleGrossOre', max: MAX_ELIGIBLE_GROSS_ORE },
  { sekKey: 'currentEligibleGrossSek', oreKey: 'currentEligibleGrossOre', max: MAX_ELIGIBLE_GROSS_ORE },
  { sekKey: 'declinedGenericDiffSek', oreKey: 'declinedGenericDiffOre', max: MAX_EXTRA_ORE },
  { sekKey: 'nonBenefitDrugSek', oreKey: 'nonBenefitDrugOre', max: MAX_EXTRA_ORE }
]);

const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.sekKey),
  'evaluationDate'
]);

function formatOreForInput(ore) {
  const n = typeof ore === 'bigint' ? Number(ore) : Number(ore);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function fmtSekOre(ore, lang = 'sv') {
  const bi = typeof ore === 'bigint' ? ore : BigInt(Math.round(Number(ore || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'en' ? ',' : '\u00a0';
  const dec = lang === 'en' ? '.' : ',';
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = neg ? '−' : '';
  return lang === 'en' ? `${sign}SEK ${grouped}${dec}${frac}` : `${sign}${grouped}${dec}${frac}\u00a0kr`;
}

function fmtSek(ore, lang = 'sv') {
  return fmtSekOre(ore, lang);
}

function parseSekOreStrict(raw, maxOre = MAX_ELIGIBLE_GROSS_ORE) {
  if (typeof raw !== 'string') return { ok: false, ore: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, ore: null, reason: 'empty' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return { ok: false, ore: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: 0n,
    max: BigInt(maxOre)
  });
  if (parsed.status !== 'ok') return { ok: false, ore: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, ore: Number(parsed.value), reason: null };
}

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
}

function computePeriodEndIso(startIso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startIso);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  // 12-month rolling period runs from startIso through (same date next year minus 1 day).
  // For leap day Feb 29 in a non-leap next year, Date.UTC(y+1, 1, 29) -> Mar 1, minus 1 day -> Feb 28.
  const dt = new Date(Date.UTC(y + 1, mo - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  const ey = dt.getUTCFullYear();
  const em = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const ed = String(dt.getUTCDate()).padStart(2, '0');
  return `${ey}-${em}-${ed}`;
}

function parseStrictIsoCalendarDate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function validatePeriodStartDate(periodStartDate, evalDate) {
  if (periodStartDate === '' || periodStartDate === null || periodStartDate === undefined) {
    return { ok: true, periodEndDate: null, periodAssumedActive: true };
  }
  if (typeof periodStartDate !== 'string' || !parseStrictIsoCalendarDate(periodStartDate)) {
    return { ok: false, reason: 'invalid-period-start-date', errorField: 'periodStartDate' };
  }
  if (periodStartDate < '2025-07-01') {
    return { ok: false, reason: 'legacy-pre-reform-period', errorField: 'periodStartDate' };
  }
  if (periodStartDate > '2026-12-31') {
    return { ok: false, reason: 'period-outside-2026-window', errorField: 'periodStartDate' };
  }
  if (periodStartDate > evalDate) {
    return { ok: false, reason: 'future-period-start-date', errorField: 'periodStartDate' };
  }
  const periodEndDate = computePeriodEndIso(periodStartDate);
  if (!periodEndDate || periodEndDate < evalDate) {
    return { ok: false, reason: 'period-expired', errorField: 'periodStartDate' };
  }
  return { ok: true, periodEndDate, periodAssumedActive: false };
}

function computeSeLakemedel(rawInput = {}, options = {}) {
  const keyCheck = checkPlainKeysOnly(rawInput, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return rejectResult(keyCheck.reason, keyCheck.errorField);

  if (options && typeof options !== 'object') {
    return rejectResult('invalid-options', null);
  }
  if (Object.prototype.hasOwnProperty.call(rawInput, 'evaluationDate') && options && options.evaluationDate !== undefined) {
    if (rawInput.evaluationDate !== options.evaluationDate) {
      return rejectResult('conflicting-evaluation-date', 'evaluationDate');
    }
  }
  const evalDate = options?.evaluationDate ?? rawInput.evaluationDate ?? getStockholmTodayIso();
  if (typeof evalDate !== 'string' || !parseStrictIsoCalendarDate(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const s = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(rawInput, 'patientCategory')) {
    const v = rawInput.patientCategory;
    if (typeof v !== 'string' || !VALID_PATIENT_CATEGORIES.includes(v)) {
      return rejectResult('invalid-enum', 'patientCategory');
    }
    s.patientCategory = v;
  }

  for (const { sekKey, oreKey, max } of MONEY_FIELDS) {
    const hasSek = Object.prototype.hasOwnProperty.call(rawInput, sekKey);
    const hasOre = Object.prototype.hasOwnProperty.call(rawInput, oreKey);
    if (hasSek && hasOre) {
      return rejectResult('conflicting-sek-and-ore', sekKey);
    }
    if (hasSek) {
      const p = parseSekOreStrict(rawInput[sekKey], max);
      if (!p.ok) return rejectResult(p.reason, sekKey);
      s[oreKey] = p.ore;
    } else if (hasOre) {
      const v = rawInput[oreKey];
      if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > max) {
        return rejectResult('invalid-ore', oreKey);
      }
      s[oreKey] = v;
    }
  }

  if (Object.prototype.hasOwnProperty.call(rawInput, 'periodStartDate')) {
    const pv = rawInput.periodStartDate;
    if (typeof pv !== 'string') {
      return rejectResult('invalid-period-start-date', 'periodStartDate');
    }
    s.periodStartDate = pv.trim();
  }

  // Validate optional 12-month rolling period start date (P1-03 guard)
  const periodCheck = validatePeriodStartDate(s.periodStartDate, evalDate);
  if (!periodCheck.ok) {
    return rejectResult(periodCheck.reason, periodCheck.errorField);
  }

  const kitInputs = {
    patientCategory: s.patientCategory,
    priorEligibleGrossSek: formatOreForInput(s.priorEligibleGrossOre),
    currentEligibleGrossSek: formatOreForInput(s.currentEligibleGrossOre),
    declinedGenericDiffSek: formatOreForInput(s.declinedGenericDiffOre),
    nonBenefitDrugSek: formatOreForInput(s.nonBenefitDrugOre)
  };

  const res = kitEngine.evaluate(kitInputs, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return rejectResult(res.reason || 'engine-retracted', res.errorField || null);
  }

  const out = res.snapshot.outputs;
  const toNum = v => (typeof v === 'bigint' ? Number(v) : v);

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    periodStartDate: s.periodStartDate || null,
    periodEndDate: periodCheck.periodEndDate,
    periodAssumedActive: periodCheck.periodAssumedActive,
    state: s,
    kostnadstakOre: toNum(out.kostnadstakOre),
    isExemptCategory: Boolean(out.isExemptCategory),
    priorEligibleGrossOre: toNum(out.priorEligibleGrossOre),
    newEligibleGrossOre: toNum(out.newEligibleGrossOre),
    priorPatientPayOre: toNum(out.priorPatientPayOre),
    newPatientPayOre: toNum(out.newPatientPayOre),
    thisPurchaseEligiblePayOre: toNum(out.thisPurchaseEligiblePayOre),
    thisPurchaseSubsidyOre: toNum(out.thisPurchaseSubsidyOre),
    declinedGenericDiffOre: toNum(out.declinedGenericDiffOre),
    nonBenefitDrugOre: toNum(out.nonBenefitDrugOre),
    totalOutOfPocketThisPurchaseOre: toNum(out.totalOutOfPocketThisPurchaseOre),
    frikortReached: Boolean(out.frikortReached),
    roundedCapReached: Boolean(out.roundedCapReached),
    remainingPatientToFrikortOre: toNum(out.remainingPatientToFrikortOre),
    remainingGrossToFrikortOre: toNum(out.remainingGrossToFrikortOre),
    activeBand: toNum(out.activeBand),
    activeSubsidyPct: toNum(out.activeSubsidyPct)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const stCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!stCheck.ok) return rejectResult(stCheck.reason, stCheck.errorField);
  const drCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!drCheck.ok) return rejectResult(drCheck.reason, drCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft', firstKey);
  }
  const evalDate = options?.evaluationDate ?? getStockholmTodayIso();
  return computeSeLakemedel(stateObj, { evaluationDate: evalDate });
}

function normalizeStateRuntime(candidate) {
  const r = computeSeLakemedel(candidate, { evaluationDate: '2026-06-15' });
  return r.ok ? { ...r.state } : { ...DEFAULT_STATE };
}

function encodeScenarioHash(s) {
  const p = new URLSearchParams();
  p.set('cat', s.patientCategory);
  p.set('pr', formatOreForInput(s.priorEligibleGrossOre));
  p.set('cu', formatOreForInput(s.currentEligibleGrossOre));
  p.set('gd', formatOreForInput(s.declinedGenericDiffOre));
  p.set('nb', formatOreForInput(s.nonBenefitDrugOre));
  if (s.periodStartDate) p.set('ps', s.periodStartDate);
  return '#' + p.toString();
}

const HASH_KEY_MAP = Object.freeze({
  cat: 'patientCategory',
  pr: 'priorEligibleGrossSek',
  cu: 'currentEligibleGrossSek',
  gd: 'declinedGenericDiffSek',
  nb: 'nonBenefitDrugSek',
  ps: 'periodStartDate'
});

function parseScenarioHashStatus(hashStr, evaluationDate = '2026-06-15') {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };
  const params = new URLSearchParams(raw);
  const input = {};
  const seen = new Set();
  for (const [k, v] of params.entries()) {
    if (!Object.prototype.hasOwnProperty.call(HASH_KEY_MAP, k) || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'unknown-or-duplicate-hash-param' };
    }
    seen.add(k);
    input[HASH_KEY_MAP[k]] = v;
  }
  const check = computeSeLakemedel(input, { evaluationDate });
  if (!check.ok) {
    return { status: 'invalid', state: null, reason: check.reason || 'invalid-hash' };
  }
  return { status: 'valid', state: check.state, reason: null };
}

function parseScenarioHash(hashStr, evaluationDate = '2026-06-15') {
  const r = parseScenarioHashStatus(hashStr, evaluationDate);
  return r.status === 'valid' ? r.state : null;
}

const api = Object.freeze({
  LAW_META,
  getStockholmTodayIso,
  isLawReviewDue,
  PRISBASBELOPP_2026_ORE,
  KOSTNADSTAK_2026_ORE,
  T4_CEIL_ORE,
  MAX_ELIGIBLE_GROSS_ORE,
  MAX_EXTRA_ORE,
  VALID_PATIENT_CATEGORIES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtSek,
  fmtSekOre,
  formatOreForInput,
  parseSekOreStrict,
  computePeriodEndIso,
  parseStrictIsoCalendarDate,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeSeLakemedel,
  evaluateRuntimeWithDrafts
});

if (isNodeCjs) {
  module.exports = api;
}
return api;
})();
