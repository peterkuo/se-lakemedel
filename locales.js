'use strict';

// Bilingual Swedish (sv-SE) + English (en) dictionary for Sweden 2026 Högkostnadsskydd för läkemedel.
const messages = {
  sv: {
    appTitle: 'Högkostnadsskydd för läkemedel',
    regionBadge: 'SE · 2026 Lag (2002:160)',
    langToggleLabel: 'EN',
    lawReviewText: 'Obs: Giltighetsperioden för 2026 (2026-01-01–2026-12-31, tak 3 800 kr) löper ut eller har passerat. Från 2027-01-01 höjs taket till 3 850 kr (Förordning 2026:1779).',
    storageRecoveryMsg: 'Sparade uppgifter var oläsbara eller från en nyare version. Standardvärden används.',
    storageConflictMsg: 'En annan flik ändrade lokalt sparande. Lokal sparning i denna flik har pausats.',
    storageRecoverBtn: 'Återställ lagring',
    storageDismissBtn: 'Stäng',
    errorRecovery: 'Oväntat fel. Återställ inmatningen eller ladda om sidan.',
    reset: 'Återställ',
    tabResult: 'Resultat',
    tabInput: 'Inmatning',
    tabDetail: 'Trappa',
    heroLabel: 'Att betala för detta inköp (totalt)',
    statusFrikort: 'Frikort uppnått (100 % rabatt)',
    statusRoundedCap: 'Avrundat tak 3 800 kr (nära frikort)',
    statusExempt: 'Kostnadsfri kategori (19 §)',
    statusStaircase: 'Aktiv högkostnadstrappa',
    statusInvalid: 'Ogiltig inmatning',
    barThisPayLabel: 'Detta köp (förmån)',
    barSubsidyLabel: 'Statlig rabatt',
    barCumPayLabel: 'Betalt i perioden',
    barRemainLabel: 'Kvar till 3 800 kr',
    kpiEligiblePayLabel: 'Egenavgift (förmån)',
    kpiSubsidyLabel: 'Rabatt på detta köp',
    kpiRemainPayLabel: 'Kvar till frikort (egenavgift)',
    kpiRemainGrossLabel: 'Kvar till frikort (brutto)',
    compareTitle: 'Högkostnadstrappan 2026 (5 § Lag 2002:160)',
    traceLabel: 'Aktiv regel',
    rowPriorGrossLabel: 'Tidigare bruttosumma i perioden',
    rowNewGrossLabel: 'Ny sammanlagd bruttosumma',
    rowCumPayLabel: 'Sammanlagd egenavgift (max 3 800 kr)',
    rowExtraLabel: 'Utanför skyddet (mellanskillnad + ej förmån)',
    rowPeriodLabel: '12-månadersperiod',
    copySummary: 'Kopiera sammanfattning',
    exportCsv: 'Exportera CSV',
    printBtn: 'Skriv ut A4',
    shareBtn: 'Dela',
    shareIncludeLabel: 'Inkludera värden',
    inputsTitle: 'Kategori, inköpsbelopp & utbyte på apotek',
    presetBand12: 'Steg 1→2 (25 %)',
    presetBand34: 'Steg 3→4 (90 %)',
    presetFrikort: 'Frikort + utbyte',
    presetChild: 'Barn < 18 år',
    categoryLabel: 'Patient- / varukategori',
    catAdult: 'Vuxen ≥ 18 år (trappa 5 §)',
    catChild18: 'Barn < 18 år (0 kr, 19 §)',
    catContra21: 'Preventivmedel < 21 år (0 kr)',
    catConsum183: 'Förbrukning 18 § 3 (0 kr)',
    priorGrossLabel: 'Tidigare förmånsbrutto i perioden (kr)',
    currentGrossLabel: 'Detta köp — förmånspris (kr)',
    declinedDiffLabel: 'Mellanskillnad vid nekat generiskt utbyte (kr)',
    nonBenefitLabel: 'Läkemedel utanför förmånen / 3:e alternativ (kr)',
    periodStartLabel: 'Startdatum 12-månadersperiod (valfritt, ÅÅÅÅ-MM-DD)',
    legalNote: 'Beräkning för 2026 enligt Lag (2002:160) 5 § (Lag 2025:578) och Förordning (2025:872) (PBB 59 200 kr → kostnadstak 3 800 kr). Trappa: 0 % / 25 % / 75 % / 90 % / 100 % rabatt. Gäller ej högkostnadsskydd för öppenvård (1 450 kr), övergångsperioder före 2025-07-01 eller 20 § livsmedel (<16 år). Kontrollera exakt saldo i Läkemedelskollen.',
    assumedPeriodNotice: 'Inget startdatum angett — beräkningen förutsätter en aktiv 12-månadersperiod startad från och med 2025-07-01 inom 2026.',
    exemptNotice: 'Kostnadsfria varor enligt 19 § (barn <18 år, preventivmedel <21 år, förbrukningsartiklar 18 § 3) avancerar inte 5 §-trappan men frivillig mellanskillnad vid utbyte (21 §) betalas alltid själv.',
    roundedCapNotice: 'Avrundad egenavgift når 3 800,00 kr, men den lagstadgade bruttogränsen för frikort (7 116,716 kr → 7 116,72 kr) har ännu inte överskridits.',
    errInvalidInput: 'Kontrollera inmatade belopp (endast icke-negativa tal med högst 2 decimaler, t.ex. 1500.00).',
    errInvalidPeriodDate: 'Ogiltigt kalenderdatum för periodstart (använd ÅÅÅÅ-MM-DD).',
    errLegacyPeriod: 'Startdatum före 2025-07-01 omfattas av äldre övergångsregler (tak 2 900 / 2 950 kr) som inte ingår i 2026-modellen.',
    errPeriodOutside2026: 'Startdatum efter 2026-12-31 tillhör 2027 års prisbasbelopp (tak 3 850 kr).',
    errFuturePeriod: 'Periodstart kan inte ligga efter dagens datum.',
    errPeriodExpired: 'Den angivna 12-månadersperioden har löpt ut; nästa köp startar en ny period.',
    errOutOfWindow: 'Dagens datum ligger utanför giltighetsfönstret 2026-01-01–2026-12-31. Utskrifter har låsts.',
    errCorruptStorage: 'Sparad data är skadad. Återställ lagringen ovan för att fortsätta.',
    errInvalidHash: 'Delningslänken innehåller ogiltiga eller inkompatibla parametrar. Ändra valfritt fält eller återställ.',
    undoBtn: 'Ångra',
    toastReset: 'Återställt till standardvärden',
    copied: 'Sammanfattning kopierad',
    csvDownloaded: 'CSV nedladdad',
    shareCopied: 'Länk kopierad',
    shareFailed: 'Kunde inte kopiera till urklipp',
    toastSavedClear: 'Lokalt sparade data rensade',
    toastQuotaFail: 'Kunde inte spara lokalt (lagringsutrymme saknas)',
    toastSaveFailed: 'Kunde inte spara ändringen lokalt (lagring full). Sparande pausat.',
    toastClearFailed: 'Kunde inte rensa lokal lagring. Försök igen.',
    helpTitle: 'Hjälp, officiella källor (SE 2026) & integritet',
    sourcesHeading: 'Officiella rättskällor 2026',
    sourcesBody: 'Lag (2002:160) om läkemedelsförmåner m.m. (5 § enligt Lag 2025:578: 0,06463 × PBB nedåt till 50 kr = 3 800 kr; multiplikatorer 0,52632 / 0,94383 / 1,39482 / 1,87282 → 0 % / 25 % / 75 % / 90 % / 100 % rabatt; 18 §, 19 §, 21 §, 21 a §); Förordning (2025:872) (2026 PBB 59 200 kr); Förordning (2002:687) (2 §, 11 § 90-dagars- och 2/3-regel med undantag vid särskilda skäl); E-hälsomyndigheten PRIS/HKDB & TLV.',
    assumptionsHeading: 'Beräkningsmodell & avgränsningar',
    assumptionsBody: 'Exakt BigInt-aritmetik i öre och tiondels öre med kumulativ half-up-avrundning som uppskattningsmodell (faktiskt apotekskvitto och kontant öresavrundning kan avvika marginellt). Vid blandad varukorg separeras 19 §-fria varor från förmånsbeloppet. Öppenvårdens högkostnadsskydd (1 450 kr) ingår inte.',
    saveLocalLabel: 'Spara inmatning lokalt på denna enhet (standard: av)',
    saveLocalBtn: 'Spara lokalt',
    clearSavedBtn: 'Rensa sparade data',
    updates: 'Uppdateringar & offline',
    updateBtn: 'Uppdatera appen',
    browserUpdates: 'Appen söker automatiskt efter uppdateringar när du är online.',
    downloadOffline: 'Ladda ner offline-HTML',
    downloadHelp: 'Spara en fristående HTML-fil som fungerar helt offline.',
    fixedVersion: 'Fristående offline-version — inga nätverksanrop.',
    author: "TaiOne låter som Taiwan. Om de här små verktygen gör din vardag lite enklare hoppas jag att de för Taiwan lite närmare ditt hjärta."
  },
  en: {
    appTitle: 'Sweden Prescription Drug Cap (Högkostnadsskydd)',
    regionBadge: 'SE · 2026 Lag (2002:160)',
    langToggleLabel: 'SV',
    lawReviewText: 'Notice: The 2026 statutory window (2026-01-01–2026-12-31, SEK 3,800 cap) is ending or expired. Effective 2027-01-01 the cap rises to SEK 3,850 (Förordning 2026:1779).',
    storageRecoveryMsg: 'Saved data was unreadable or from a newer version. Defaults are active.',
    storageConflictMsg: 'Another tab changed local storage. Local saving in this tab has been paused.',
    storageRecoverBtn: 'Reset storage',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    reset: 'Reset',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Staircase',
    heroLabel: 'Total Out-of-Pocket for This Purchase',
    statusFrikort: 'Frikort Reached (100% Subsidy)',
    statusRoundedCap: 'Rounded Cap SEK 3,800 (Near Frikort)',
    statusExempt: 'Statutory Free Category (§ 19)',
    statusStaircase: 'Active High-Cost Staircase',
    statusInvalid: 'Invalid Input',
    barThisPayLabel: 'This Buy (Benefit)',
    barSubsidyLabel: 'State Subsidy',
    barCumPayLabel: 'Paid in Period',
    barRemainLabel: 'Left to SEK 3,800',
    kpiEligiblePayLabel: 'Benefit Co-Pay',
    kpiSubsidyLabel: 'Subsidy This Buy',
    kpiRemainPayLabel: 'Remaining to Cap',
    kpiRemainGrossLabel: 'Gross Left to Frikort',
    compareTitle: '2026 High-Cost Staircase (5 § Lag 2002:160)',
    traceLabel: 'Active Rule',
    rowPriorGrossLabel: 'Prior Eligible Gross in Period',
    rowNewGrossLabel: 'New Cumulative Eligible Gross',
    rowCumPayLabel: 'Cumulative Patient Co-Pay (Max SEK 3,800)',
    rowExtraLabel: 'Outside Cap (Refused Generic + Non-Benefit)',
    rowPeriodLabel: '12-Month Rolling Period',
    copySummary: 'Copy Summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include Scenario',
    inputsTitle: 'Category, Prescription Costs & Pharmacy Substitution',
    presetBand12: 'Band 1→2 (25%)',
    presetBand34: 'Band 3→4 (90%)',
    presetFrikort: 'Frikort + Diff',
    presetChild: 'Child < 18',
    categoryLabel: 'Patient / Item Category',
    catAdult: 'Adult ≥ 18 yrs (5 § staircase)',
    catChild18: 'Child < 18 yrs (SEK 0, 19 §)',
    catContra21: 'Contraceptives < 21 yrs (SEK 0)',
    catConsum183: 'Consumables 18 § 3 (SEK 0)',
    priorGrossLabel: 'Prior Eligible Gross in Period (SEK)',
    currentGrossLabel: 'This Purchase — Eligible Price (SEK)',
    declinedDiffLabel: 'Declined Generic Substitution Diff (SEK)',
    nonBenefitLabel: 'Non-Benefit Drug / 3rd Generic Choice (SEK)',
    periodStartLabel: '12-Month Period Start Date (Optional, YYYY-MM-DD)',
    legalNote: '2026 statutory reference under Lag (2002:160) 5 § (Lag 2025:578) & Förordning (2025:872) (2026 PBB SEK 59,200 → SEK 3,800 cap). Bands: 0% / 25% / 75% / 90% / 100% subsidy. Excludes regional outpatient visit cap (SEK 1,450), pre-2025-07-01 legacy periods, and § 20 child medical foods (<16). Check exact balance in Läkemedelskollen.',
    assumedPeriodNotice: 'No start date entered — assumes an active 12-month period started on or after 2025-07-01 within 2026.',
    exemptNotice: 'Items free under 19 § (children <18, contraceptives <21, delivery/monitoring consumables 18 § 3) do not advance the 5 § staircase, but voluntary generic substitution refusal diff (21 §) is still paid out-of-pocket.',
    roundedCapNotice: 'Rounded patient co-pay reaches SEK 3,800.00, but the strict statutory Frikort gross threshold (SEK 7,116.716 → SEK 7,116.72) is not yet exceeded.',
    errInvalidInput: 'Check entered amounts (non-negative numbers with at most 2 decimals, e.g., 1500.00).',
    errInvalidPeriodDate: 'Invalid calendar date for period start (use YYYY-MM-DD).',
    errLegacyPeriod: 'Start dates before 2025-07-01 follow legacy transition rules (SEK 2,900 / 2,950 cap), outside this 2026 model.',
    errPeriodOutside2026: 'Start dates after 2026-12-31 belong to the 2027 PBB regime (SEK 3,850 cap).',
    errFuturePeriod: 'Period start date cannot be in the future.',
    errPeriodExpired: 'The entered 12-month period has expired; the next eligible purchase starts a new period.',
    errOutOfWindow: 'Current date is outside the 2026-01-01–2026-12-31 statutory window. Outputs have been retracted.',
    errCorruptStorage: 'Saved data is corrupted. Reset storage above to continue.',
    errInvalidHash: 'The shared link contains invalid or incompatible parameters. Edit any field or reset.',
    undoBtn: 'Undo',
    toastReset: 'Reset to default values',
    copied: 'Summary copied',
    csvDownloaded: 'CSV downloaded',
    shareCopied: 'Link copied',
    shareFailed: 'Could not copy to clipboard',
    toastSavedClear: 'Locally saved data cleared',
    toastQuotaFail: 'Could not save locally (storage unavailable or full)',
    toastSaveFailed: 'Could not save change locally (storage full). Saving paused.',
    toastClearFailed: 'Could not clear local storage. Please try again.',
    helpTitle: 'Help, Official Sources (SE 2026) & Privacy',
    sourcesHeading: 'Official 2026 Statutory Sources',
    sourcesBody: 'Lag (2002:160) om läkemedelsförmåner m.m. (5 § as amended by Lag 2025:578: 0.06463 × PBB floored to SEK 50 = SEK 3,800; multipliers 0.52632 / 0.94383 / 1.39482 / 1.87282 → 0% / 25% / 75% / 90% / 100% subsidy; 18 §, 19 §, 21 §, 21 a §); Förordning (2025:872) (2026 PBB SEK 59,200); Förordning (2002:687) (2 §, 11 § 90-day & 2/3 refill rules with special-reason exceptions); E-hälsomyndigheten PRIS/HKDB & TLV.',
    assumptionsHeading: 'Calculation Policy & Scope',
    assumptionsBody: 'Exact BigInt integer öre and tenth-öre arithmetic using cumulative half-up rounding as a transparent estimation policy (actual pharmacy POS receipts and cash öresavrundning may vary slightly). Separate 19 § free items from adult benefit-list items in mixed baskets. Regional outpatient visit cap (SEK 1,450) is excluded.',
    saveLocalLabel: 'Save inputs locally on this device (default: off)',
    saveLocalBtn: 'Save locally',
    clearSavedBtn: 'Clear saved data',
    updates: 'Updates & Offline',
    updateBtn: 'Update app',
    browserUpdates: 'The app checks for updates automatically when online.',
    downloadOffline: 'Download offline HTML',
    downloadHelp: 'Save a single self-contained HTML file that works completely offline.',
    fixedVersion: 'Standalone offline edition — zero network calls.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart."
  }
};

function matchLanguage(code) {
  if (!code || typeof code !== 'string') return null;
  const lc = code.toLowerCase();
  if (lc === 'sv' || lc.startsWith('sv-')) return 'sv';
  if (lc === 'en' || lc.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  const arr = Array.isArray(list) ? list : [list];
  for (const item of arr) {
    const m = matchLanguage(item);
    if (m) return m;
  }
  return 'sv';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
