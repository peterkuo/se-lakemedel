'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SeLakemedelCalc !== 'undefined' ? SeLakemedelCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('SeLakemedelCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  getStockholmTodayIso,
  isLawReviewDue,
  KOSTNADSTAK_2026_ORE,
  T4_CEIL_ORE,
  MAX_ELIGIBLE_GROSS_ORE,
  MAX_EXTRA_ORE,
  VALID_PATIENT_CATEGORIES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtSekOre,
  formatOreForInput,
  parseSekOreStrict,
  parseStrictIsoCalendarDate,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeSeLakemedel,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'se-lakemedel.storageOptIn';
  const OPTIN_GEN_KEY = 'se-lakemedel.storageOptInGen';
  const STORAGE_V2_KEY = 'se-lakemedel.state.v2';
  const STORAGE_V1_KEY = 'se-lakemedel.state.v1';
  const STORAGE_MIRROR_KEY = 'se-lakemedel.state.v2.mirror';
  const LANG_KEY = 'se-lakemedel.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barThisPayVal', 'barSubsidyVal', 'barCumPayVal', 'barRemainVal',
    'eligiblePayOut', 'eligiblePaySub',
    'subsidyOut', 'subsidySub',
    'remainPayOut', 'remainPaySub',
    'remainGrossOut', 'remainGrossSub',
    'rowPriorGrossOut', 'rowNewGrossOut', 'rowCumPayOut', 'rowExtraOut', 'rowPeriodOut',
    'traceRuleVal'
  ]);

  const stateSchema = CK.createStrictStateSchema({
    patientCategory: { type: 'enum', options: [...VALID_PATIENT_CATEGORIES], default: DEFAULT_STATE.patientCategory },
    priorEligibleGrossOre: { type: 'int', min: 0, max: MAX_ELIGIBLE_GROSS_ORE, default: DEFAULT_STATE.priorEligibleGrossOre, v2String: true },
    currentEligibleGrossOre: { type: 'int', min: 0, max: MAX_ELIGIBLE_GROSS_ORE, default: DEFAULT_STATE.currentEligibleGrossOre, v2String: true },
    declinedGenericDiffOre: { type: 'int', min: 0, max: MAX_EXTRA_ORE, default: DEFAULT_STATE.declinedGenericDiffOre, v2String: true },
    nonBenefitDrugOre: { type: 'int', min: 0, max: MAX_EXTRA_ORE, default: DEFAULT_STATE.nonBenefitDrugOre, v2String: true },
    periodStartDateYmd: { type: 'optionalInt', min: 20250701, max: 20261231, default: '' }
  });

  function isoToYmd(iso) {
    if (!iso) return '';
    return Number(String(iso).replaceAll('-', ''));
  }

  function ymdToIso(ymd) {
    if (ymd === '' || ymd === null || ymd === undefined) return '';
    const s = String(ymd);
    if (!/^\d{8}$/.test(s)) return null;
    const iso = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
    return parseStrictIsoCalendarDate(iso) ? iso : null;
  }

  function runtimeToStorageV2(rt) {
    return stateSchema.runtimeToV2({
      patientCategory: rt.patientCategory,
      priorEligibleGrossOre: rt.priorEligibleGrossOre,
      currentEligibleGrossOre: rt.currentEligibleGrossOre,
      declinedGenericDiffOre: rt.declinedGenericDiffOre,
      nonBenefitDrugOre: rt.nonBenefitDrugOre,
      periodStartDateYmd: isoToYmd(rt.periodStartDate)
    });
  }

  function parseStorageV2ToRuntime(parsed) {
    if (!stateSchema.isValidV2(parsed)) return null;
    const rawRt = stateSchema.v2ToRuntime(parsed);
    const iso = ymdToIso(rawRt.periodStartDateYmd);
    if (iso === null) return null;
    return {
      patientCategory: rawRt.patientCategory,
      priorEligibleGrossOre: rawRt.priorEligibleGrossOre,
      currentEligibleGrossOre: rawRt.currentEligibleGrossOre,
      declinedGenericDiffOre: rawRt.declinedGenericDiffOre,
      nonBenefitDrugOre: rawRt.nonBenefitDrugOre,
      periodStartDate: iso
    };
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['sv'])
    : 'sv';
  let storageOptIn = false;
  let optInGen = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.sv)) || {};
    return dict[key] ?? key;
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  // Guardrail #3: safeGetStorageItem(key) returning { ok, value }
  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Guardrail #4 & P1-02: Delete DATA keys first, then opt-in/generation keys last; NEVER delete .state.v2.lock
  function clearAllAppStorage() {
    let ok = true;
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY, OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        ok = false;
      }
    }
    return ok;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen) return { ok: false, reason: 'no-gen' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        try {
          localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(v2Obj));
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  // Guardrail #6: Subsequent save QuotaExceededError keeps optInGen intact, pauses storageOptIn, shows visible toastSaveFailed
  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(runtimeToStorageV2(state));
    if (!res.ok && res.reason === 'stale-gen') {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      // Keep optInGen intact so Clear Saved still recognizes ownership and deletes all 4 own keys!
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      corruptSeenGen = null;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      // Guardrail #7: Capture corruptSeenGen BEFORE JSON.parse() on boot
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const bootGen = genRes.ok ? genRes.value : null;
      storageOptIn = true;
      optInGen = bootGen || newGenToken();

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'sv' || langRes.value === 'en')) {
        currentLang = langRes.value;
      }

      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      if (!rawRes.ok) {
        storageCorruptError = true;
        corruptSeenGen = bootGen;
        updateStorageBanner('corrupt');
      } else if (rawRes.value !== null) {
        try {
          const parsed = JSON.parse(rawRes.value);
          const candidate = parseStorageV2ToRuntime(parsed);
          if (candidate) {
            const liveDate = getStockholmTodayIso(new Date());
            const checkDate = (liveDate >= '2026-01-01' && liveDate <= '2026-12-31') ? liveDate : '2026-06-15';
            if (computeSeLakemedel(candidate, { evaluationDate: checkDate }).ok) {
              state = candidate;
            } else {
              storageCorruptError = true;
              corruptSeenGen = bootGen;
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            corruptSeenGen = bootGen;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          corruptSeenGen = bootGen;
          updateStorageBanner('corrupt');
        }
      }
    }

    const liveDate = getStockholmTodayIso(new Date());
    const hashDate = (liveDate >= '2026-01-01' && liveDate <= '2026-12-31') ? liveDate : '2026-06-15';
    const initHash = parseScenarioHashStatus(location.hash, hashDate);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['band1To2Transition', 'presetBand12Btn'],
    ['band3To4HighCost', 'presetBand34Btn'],
    ['frikortWithRefusal', 'presetFrikortBtn'],
    ['childUnder18Free', 'presetChildBtn']
  ];

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function syncControlsFromState() {
    if (el('patientCategoryIn')) el('patientCategoryIn').value = state.patientCategory;

    const syncMoney = (domId, draftKey, valOre) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatOreForInput(valOre);
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };
    syncMoney('priorEligibleGrossIn', 'priorEligibleGrossSek', state.priorEligibleGrossOre);
    syncMoney('currentEligibleGrossIn', 'currentEligibleGrossSek', state.currentEligibleGrossOre);
    syncMoney('declinedGenericDiffIn', 'declinedGenericDiffSek', state.declinedGenericDiffOre);
    syncMoney('nonBenefitDrugIn', 'nonBenefitDrugSek', state.nonBenefitDrugOre);

    const pInp = el('periodStartDateIn');
    if (pInp) {
      if (editingDomId !== 'periodStartDateIn' && !Object.prototype.hasOwnProperty.call(drafts, 'periodStartDate')) {
        pInp.value = state.periodStartDate || '';
      }
      pInp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, 'periodStartDate'));
    }

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barThisPayFill', 'barSubsidyFill', 'barCumPayFill', 'barRemainFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'invalid-period-start-date': return t('errInvalidPeriodDate');
      case 'legacy-pre-reform-period': return t('errLegacyPeriod');
      case 'period-outside-2026-window': return t('errPeriodOutside2026');
      case 'future-period-start-date': return t('errFuturePeriod');
      case 'period-expired': return t('errPeriodExpired');
      case 'date-outside-all-rulesets':
      case 'out-of-effective-window':
      case 'no-matching-rule-set': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    // Guardrail #9: Always pass live Europe/Stockholm evaluationDate into evaluateRuntimeWithDrafts
    const liveDate = getStockholmTodayIso(new Date());
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = o => fmtSekOre(o, currentLang);
    const extraTotal = res.declinedGenericDiffOre + res.nonBenefitDrugOre;
    const patientPct = 100 - res.activeSubsidyPct;

    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.totalOutOfPocketThisPurchaseOre);
    if (el('heroSubOut')) {
      if (res.isExemptCategory) {
        el('heroSubOut').textContent = currentLang === 'sv'
          ? `19 § kostnadsfri kategori · 100 % rabatt på förmånspris (${f(state.currentEligibleGrossOre)})`
          : `19 § statutory free category · 100% subsidy on eligible price (${f(state.currentEligibleGrossOre)})`;
      } else if (res.frikortReached) {
        el('heroSubOut').textContent = currentLang === 'sv'
          ? `Steg 5 · Frikort aktivt (100 % rabatt · 0 % egenandel)`
          : `Band 5 · Frikort active (100% subsidy · 0% patient)`;
      } else {
        el('heroSubOut').textContent = currentLang === 'sv'
          ? `Steg ${res.activeBand} · ${res.activeSubsidyPct} % rabatt (${patientPct} % egenandel)`
          : `Band ${res.activeBand} · ${res.activeSubsidyPct}% subsidy (${patientPct}% patient)`;
      }
    }

    const pill = el('statusPill');
    if (pill) {
      if (res.isExemptCategory) {
        pill.textContent = t('statusExempt');
        pill.dataset.status = 'ok';
      } else if (res.frikortReached) {
        pill.textContent = t('statusFrikort');
        pill.dataset.status = 'ok';
      } else if (res.roundedCapReached) {
        pill.textContent = t('statusRoundedCap');
        pill.dataset.status = 'info';
      } else {
        pill.textContent = t('statusStaircase');
        pill.dataset.status = 'info';
      }
    }

    const maxBar = Math.max(KOSTNADSTAK_2026_ORE, res.thisPurchaseEligiblePayOre, res.thisPurchaseSubsidyOre, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barThisPayFill')) el('barThisPayFill').style.width = pct(res.thisPurchaseEligiblePayOre);
    if (el('barSubsidyFill')) el('barSubsidyFill').style.width = pct(res.thisPurchaseSubsidyOre);
    if (el('barCumPayFill')) el('barCumPayFill').style.width = pct(res.newPatientPayOre);
    if (el('barRemainFill')) el('barRemainFill').style.width = pct(res.remainingPatientToFrikortOre);

    if (el('barThisPayVal')) el('barThisPayVal').textContent = f(res.thisPurchaseEligiblePayOre);
    if (el('barSubsidyVal')) el('barSubsidyVal').textContent = f(res.thisPurchaseSubsidyOre);
    if (el('barCumPayVal')) el('barCumPayVal').textContent = f(res.newPatientPayOre);
    if (el('barRemainVal')) el('barRemainVal').textContent = f(res.remainingPatientToFrikortOre);

    if (el('eligiblePayOut')) el('eligiblePayOut').textContent = f(res.thisPurchaseEligiblePayOre);
    if (el('eligiblePaySub')) {
      el('eligiblePaySub').textContent = currentLang === 'sv'
        ? `Utanför skydd: ${f(extraTotal)}`
        : `Outside cap: ${f(extraTotal)}`;
    }

    if (el('subsidyOut')) el('subsidyOut').textContent = f(res.thisPurchaseSubsidyOre);
    if (el('subsidySub')) {
      el('subsidySub').textContent = currentLang === 'sv'
        ? `Förmånspris: ${f(state.currentEligibleGrossOre)}`
        : `Eligible price: ${f(state.currentEligibleGrossOre)}`;
    }

    if (el('remainPayOut')) el('remainPayOut').textContent = f(res.remainingPatientToFrikortOre);
    if (el('remainPaySub')) {
      el('remainPaySub').textContent = currentLang === 'sv'
        ? `Tak: ${f(KOSTNADSTAK_2026_ORE)}`
        : `Cap: ${f(KOSTNADSTAK_2026_ORE)}`;
    }

    if (el('remainGrossOut')) el('remainGrossOut').textContent = f(res.remainingGrossToFrikortOre);
    if (el('remainGrossSub')) {
      el('remainGrossSub').textContent = currentLang === 'sv'
        ? `Gräns: ${f(T4_CEIL_ORE)}`
        : `Threshold: ${f(T4_CEIL_ORE)}`;
    }

    if (el('rowPriorGrossOut')) el('rowPriorGrossOut').textContent = f(res.priorEligibleGrossOre);
    if (el('rowNewGrossOut')) el('rowNewGrossOut').textContent = f(res.newEligibleGrossOre);
    if (el('rowCumPayOut')) el('rowCumPayOut').textContent = f(res.newPatientPayOre);
    if (el('rowExtraOut')) el('rowExtraOut').textContent = f(extraTotal);
    if (el('rowPeriodOut')) {
      el('rowPeriodOut').textContent = res.periodStartDate && res.periodEndDate
        ? `${res.periodStartDate} – ${res.periodEndDate}`
        : (currentLang === 'sv' ? 'Aktiv 2026-period (antagen)' : 'Active 2026 period (assumed)');
    }
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isExemptCategory) {
        pNotice.textContent = t('exemptNotice');
        pNotice.hidden = false;
      } else if (res.roundedCapReached && !res.frikortReached) {
        pNotice.textContent = t('roundedCapNotice');
        pNotice.hidden = false;
      } else if (res.periodAssumedActive) {
        pNotice.textContent = t('assumedPeriodNotice');
        pNotice.hidden = false;
      } else {
        pNotice.hidden = true;
      }
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  // Bind category select
  el('patientCategoryIn')?.addEventListener('change', e => {
    clearHashErrorOnUserAction();
    commitState({ ...state, patientCategory: e.target.value });
  });

  // Bind money inputs
  const bindMoney = (domId, draftKey, oreKey, maxOre) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatOreForInput(state[oreKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = inp.value;
      const parsed = parseSekOreStrict(raw, maxOre);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [oreKey]: parsed.ore });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };
  bindMoney('priorEligibleGrossIn', 'priorEligibleGrossSek', 'priorEligibleGrossOre', MAX_ELIGIBLE_GROSS_ORE);
  bindMoney('currentEligibleGrossIn', 'currentEligibleGrossSek', 'currentEligibleGrossOre', MAX_ELIGIBLE_GROSS_ORE);
  bindMoney('declinedGenericDiffIn', 'declinedGenericDiffSek', 'declinedGenericDiffOre', MAX_EXTRA_ORE);
  bindMoney('nonBenefitDrugIn', 'nonBenefitDrugSek', 'nonBenefitDrugOre', MAX_EXTRA_ORE);

  // Bind optional periodStartDate input
  const pInp = el('periodStartDateIn');
  if (pInp) {
    pInp.addEventListener('focus', () => { editingDomId = 'periodStartDateIn'; });
    pInp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, 'periodStartDate')) {
        pInp.value = state.periodStartDate || '';
      }
    });
    pInp.addEventListener('input', () => {
      clearHashErrorOnUserAction();
      const raw = pInp.value.trim();
      if (raw === '' || parseStrictIsoCalendarDate(raw)) {
        delete drafts.periodStartDate;
        commitState({ ...state, periodStartDate: raw });
      } else {
        drafts.periodStartDate = raw;
        render();
      }
    });
  }

  // Presets
  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearHashErrorOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  // Guardrail #6: #resetBtn never overwrites toastSaveFailed with toastReset
  function performReset() {
    clearHashErrorOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) {
      showToast(t('toastReset'), { withUndo: true });
    }
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    state = { ...toastUndoSnapshot.state };
    drafts = { ...toastUndoSnapshot.drafts };
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = { ...prev.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = { ...next.drafts };
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  // Bilingual language toggle (sv <-> en)
  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'sv' ? 'en' : 'sv';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  // Mobile tabs
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab || 'result';
      const grid = document.querySelector('.workbench-grid');
      if (grid) grid.dataset.activeTab = tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Guardrail #9: Re-evaluate live Stockholm date at the start of EVERY action handler
  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = o => fmtSekOre(o, currentLang);
    return [
      `${t('appTitle')} (2026 · Lag 2002:160 5 §)`,
      `Rule: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('heroLabel')}: ${f(r.totalOutOfPocketThisPurchaseOre)}`,
      `${t('kpiEligiblePayLabel')}: ${f(r.thisPurchaseEligiblePayOre)}`,
      `${t('kpiSubsidyLabel')}: ${f(r.thisPurchaseSubsidyOre)}`,
      `${t('rowCumPayLabel')}: ${f(r.newPatientPayOre)}`,
      `${t('kpiRemainPayLabel')}: ${f(r.remainingPatientToFrikortOre)}`,
      `${t('kpiRemainGrossLabel')}: ${f(r.remainingGrossToFrikortOre)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_SEK', 'RuleSet', 'EvaluationDate'],
      ['Total_Out_Of_Pocket_This_Purchase', formatOreForInput(r.totalOutOfPocketThisPurchaseOre), r.ruleSetId, r.evaluationDate],
      ['This_Purchase_Eligible_Pay', formatOreForInput(r.thisPurchaseEligiblePayOre), r.ruleSetId, r.evaluationDate],
      ['This_Purchase_Subsidy', formatOreForInput(r.thisPurchaseSubsidyOre), r.ruleSetId, r.evaluationDate],
      ['Declined_Generic_Diff', formatOreForInput(r.declinedGenericDiffOre), r.ruleSetId, r.evaluationDate],
      ['Non_Benefit_Drug', formatOreForInput(r.nonBenefitDrugOre), r.ruleSetId, r.evaluationDate],
      ['Prior_Eligible_Gross', formatOreForInput(r.priorEligibleGrossOre), r.ruleSetId, r.evaluationDate],
      ['New_Eligible_Gross', formatOreForInput(r.newEligibleGrossOre), r.ruleSetId, r.evaluationDate],
      ['New_Cumulative_Patient_Pay', formatOreForInput(r.newPatientPayOre), r.ruleSetId, r.evaluationDate],
      ['Kostnadstak_2026', formatOreForInput(r.kostnadstakOre), r.ruleSetId, r.evaluationDate],
      ['Remaining_Patient_To_Frikort', formatOreForInput(r.remainingPatientToFrikortOre), r.ruleSetId, r.evaluationDate],
      ['Remaining_Gross_To_Frikort', formatOreForInput(r.remainingGrossToFrikortOre), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `se-lakemedel-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  // Help dialog
  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  // Guardrail #4, #5, P1-01, P1-02, P1-03: Initial opt-in & opt-out
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (!liveGenRes.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const canDelete = !liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen);
      if (!canDelete) {
        handleCrossTabRevoke();
        return;
      }
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastSavedClear'));
      return;
    }

    // P1-03: Re-evaluate live Stockholm date BEFORE initial opt-in (0 writes if crossed into 2027)
    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }

    const nextGen = newGenToken();
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      localStorage.setItem(OPTIN_KEY, '1');
      localStorage.setItem(STORAGE_V2_KEY, JSON.stringify(runtimeToStorageV2(state)));
      localStorage.setItem(LANG_KEY, currentLang);
      storageOptIn = true;
      optInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      // P1-02: Check rollback boolean; if rollback fails, retain optInGen = nextGen so Clear Saved can safely retry
      const rbGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      let rollbackOk = false;
      if (rbGenRes.ok && (rbGenRes.value === nextGen || rbGenRes.value === null)) {
        rollbackOk = clearAllAppStorage();
      }
      storageOptIn = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      if (rollbackOk) {
        optInGen = null;
        showToast(t('toastQuotaFail'));
      } else {
        optInGen = nextGen;
        showToast(t('toastClearFailed'));
      }
    }
  });

  // Guardrail #4, #7 & P2-02: clearSaved() keeps ownership on removeItem failure and calls render() on success
  el('clearSavedBtn')?.addEventListener('click', () => {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const canDelete = liveGenRes.ok && (!liveGenRes.value || (optInGen !== null && liveGenRes.value === optInGen));
    if (!canDelete) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    storageOptIn = false;
    optInGen = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    render();
    showToast(t('toastSavedClear'));
  });

  // P1-01: recoverStorageBtn aborts if getItem throws or another tab owns storage
  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    if (!liveGenRes.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (!canDelete) {
      handleCrossTabRevoke();
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      showToast(t('toastClearFailed'));
      return;
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    storageOptIn = false;
    optInGen = null;
    updateStorageBanner('none');
    render();
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (storageOptIn && (!liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen)) {
        handleCrossTabRevoke();
      }
    }
  });

  // Guardrail #9 & P1-03: Re-evaluate live Stockholm date on visibilitychange, focus & beforeprint
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());
  window.addEventListener('beforeprint', () => render());

  window.addEventListener('hashchange', () => {
    const liveDate = getStockholmTodayIso(new Date());
    const hashDate = (liveDate >= '2026-01-01' && liveDate <= '2026-12-31') ? liveDate : '2026-06-15';
    const h = parseScenarioHashStatus(location.hash, hashDate);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      state = { ...h.state };
    } else {
      activeHashError = null;
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
