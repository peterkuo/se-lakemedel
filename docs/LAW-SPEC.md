# LAW-SPEC — `se-lakemedel` (`Sweden` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `se-lakemedel`
- **Primary Model / Region**: `M20` (L2) · `SE` (`timeZone`: `Europe/Stockholm`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Single-Year Statutory Reference (`2026`)*: Evaluates the 2026 Swedish statutory prescription drug high-cost protection (*högkostnadsskydd för läkemedel*) staircase (*högkostnadstrappa*), per-purchase patient co-payment, subsidy, and countdown to *frikort* under **Lag (2002:160) om läkemedelsförmåner m.m.** (`5 §`, `6 §`, `18 §`, `19 §`, `21 §`, `21 a §`) as reformed by **Lag (2025:578)** (effective `2025-07-01`, *prop. 2024/25:144*), **Förordning (2002:687)** (`2 §`, `11 §`), and indexed to the **2026 *prisbasbelopp*** (`SEK 59,200`) under **Förordning (2025:872)**.
  - *Scheduled 2027 Indexation Note*: Under **Förordning (2026:1779)** (`2027` *prisbasbelopp* `SEK 59,600`), *kostnadstaket* rises by `SEK 50` from `SEK 3,800` to `SEK 3,850` effective `2027-01-01` (`floor(0.06463 × 59,600 / 50) × 50 = 3,850`). A *frikort* already achieved before `2027-01-01` remains valid until the end of its 12-month period. Out of scope for the 2026 statutory window; triggers mandatory annual review on `reviewDue: 2026-12-31`.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `se-lakemedel-hogkostnadsskydd-2026` (`v2026.01.01`, in-force `2026-01-01`–`2026-12-31`, `Lag (2002:160)` `5 §` [as amended by `Lag (2025:578)`], `6 §`, `18 §`, `19 §`, `21 §`, `21 a §`, `Förordning (2002:687)` `2 §` & `11 §`, `Förordning (2025:872)`):
    - **2026 *Prisbasbelopp* (`Förordning (2025:872)` `1 §`)**: **`SEK 59,200`** (`5,920,000n` öre).
    - **2026 *Kostnadstak* (`5 §` st. 3)**: `floor((0.06463 × 59,200) / 50) × 50 = floor(3,826.096 / 50) × 50` = **`SEK 3,800.00`** (`380,000n` öre) maximum patient out-of-pocket for eligible benefit-list (*läkemedelsförmånerna*) purchases during a personal 12-month rolling *högkostnadsperiod* starting on the date of the first eligible purchase.
    - **2026 Statutory *Högkostnadstrappa* (`5 §` st. 4–5 & PRIS/HKDB, post-`2025-07-01` reform)**:
      - **Band 1 (`0%` subsidy / `100%` patient)**: `SEK 0` up to `0.52632 × 3,800` = **`SEK 2,000.016`** (rounded display band: `0 – 2 000 kr`).
      - **Band 2 (`25%` subsidy / `75%` patient — reformed from pre-July 2025 `50%`)**: above `0.52632 × 3,800` up to `0.94383 × 3,800` = **`SEK 3,586.554`** (rounded display band: `2 001 – 3 586 kr`).
      - **Band 3 (`75%` subsidy / `25%` patient)**: above `0.94383 × 3,800` up to `1.39482 × 3,800` = **`SEK 5,300.316`** (rounded display band: `3 587 – 5 300 kr`).
      - **Band 4 (`90%` subsidy / `10%` patient)**: above `1.39482 × 3,800` up to `1.87282 × 3,800` = **`SEK 7,116.716`** (rounded display band: `5 301 – 7 117 kr`).
      - **Band 5 (`100%` subsidy / `0%` patient — *Frikort*)**: strictly above `1.87282 × 3,800` (`> SEK 7,116.716`, i.e., integer öre `>= SEK 7,116.72`).
      - *Exact Algebraic Identity*: `1.00 × 0.52632 + 0.75 × (0.94383 - 0.52632) + 0.25 × (1.39482 - 0.94383) + 0.10 × (1.87282 - 1.39482) = 1.0000000`, yielding **exact `SEK 3,800.00`** cumulative patient pay at `T4 = SEK 7,116.716` with zero drift.
      - *Statutory Frikort vs Rounded Cap Distinction*: Per `5 §` st. 5 (*"överstiger ... 1,87282 gånger kostnadstaket"*), `frikortReached` is strictly `newEligibleGrossOre * 10n > T4` (`>= SEK 7,116.72`). Between `SEK 7,116.67` and `SEK 7,116.71`, exact cumulative patient pay (`SEK 3,799.9954`–`3,799.9994`) rounds half-up to `SEK 3,800.00` (`roundedCapReached = true`, `remainingPatientToFrikort = SEK 0.00`) while `frikortReached = false`, Band 4 remains active, and `remainingGrossToFrikort = SEK 0.05`–`0.01`.
    - **12-Month Rolling *Högkostnadsperiod* (`5 §` st. 2 & `Lag (2025:578)` Transition Guard)**:
      - Runs individually per person for 12 months from the first eligible purchase date (`periodStartDate` through `periodEndDate` = 1 year later minus 1 day, inclusive).
      - When `periodStartDate` is supplied, the calculator **enforces**: `2025-07-01 <= periodStartDate <= evaluationDate <= periodEndDate` (rejecting legacy pre-`2025-07-01` periods governed by the old `2,900` / `2,950 kr` transition rule, future start dates, and already-expired periods). When omitted, the calculator assumes an active post-`2025-07-01` period within `2026`.
    - **Statutory Full Exemptions (`19 §` & `5 §` st. 6) & Mixed-Basket Separation**:
      - **Children `< 18` years (`19 §` st. 1)**: `SEK 0.00` patient co-pay for all `15–18 §§` benefit-list items (note: on the 18th birthday, adult rules apply immediately).
      - **Contraceptives `< 21` years (`18 § 1` + `19 §` st. 2)**: `SEK 0.00` patient co-pay for benefit-list prescription contraceptives if under age 21 at purchase (on the 21st birthday, adult rules apply).
      - **Medication-Delivery & Self-Monitoring Consumables (`18 § 3` + `19 §` st. 3)**: `SEK 0.00` patient co-pay at any age (e.g., insulin needles, blood-glucose test strips). *Stoma supplies (`18 § 2`) follow the adult staircase.*
      - Per `5 §` st. 6, `19 §` free items do not advance (and do not erase) existing `5 §` cumulative progress. For a mixed pharmacy basket containing both regular adult benefit-list medicines and `19 §` free items, separate the `19 §` free items from `currentEligibleGross` first.
    - **Generic Substitution (*Utbyte på apotek*, `21 §` & `21 a §`) & Non-Benefit Drugs**:
      - Accepting cheapest interchangeable generic (*periodens vara*, or lower-priced parallel-imported drug under `21 §` st. 2) enters `100%` of its price into `currentEligibleGross`.
      - Even when a prescription is originally written for an off-benefit brand, `21 a §` may require pharmacy substitution to an interchangeable **in-benefit** drug (which then enters `currentEligibleGross`).
      - Voluntarily declining substitution to keep the prescribed in-benefit brand (`21 §` st. 3 p. 3) requires paying the price difference (*mellanskillnad*) out-of-pocket: excluded from *högkostnadsskyddet* and NOT waived by *frikort*, `<18`, or `<21` status.
      - Prescriber medical opposition (`21 §` st. 3 p. 1) or pharmacist substantial-inconvenience opposition (`21 §` st. 3 p. 2) places the full prescribed in-benefit price into `currentEligibleGross` (`declinedGenericDiff = SEK 0.00`).
      - Drugs remaining outside *läkemedelsförmånerna*, a 3rd interchangeable drug chosen by the patient (`21 §` st. 4), or non-exempt excess/early refills are paid `100%` out-of-pocket (`nonBenefitDrug`).
  - **Scope Exclusions**:
    - Separate regional **outpatient healthcare visit cap (*högkostnadsskydd för öppenvård*, `SEK 1,450` national ceiling)** — governed by *Hälso- och sjukvårdslagen (2017:30)*.
    - Legacy pre-`2025-07-01` transition periods (`Lag (2025:578)` transition rule 2: `SEK 2,900` in 2025 / `SEK 2,950` in 2026 if *frikort* not yet reached, all expired by `2026-06-30`).
    - Special medical nutrition for children `< 16` (`20 §`, `SEK 120`/dispensing, excluded from `15/18 §§` staircase).
    - Communicable-disease free medicines (`7 kap. 1 § smittskyddslagen (2004:168)`), regional contraceptive subsidies for ages `21–25`, EEA cross-border credits (`5 a §`), and pharmacy installment plans (*delbetalning*).
  - **Input Validation**: Refuse calculation and retract outputs on negative/non-numeric amounts (`priorEligibleGross`, `currentEligibleGross`, `declinedGenericDiff`, `nonBenefitDrug`), invalid `patientCategory`, or invalid / out-of-scope `periodStartDate` (`< 2025-07-01`, `> 2026-12-31`, `> evaluationDate`, or `periodEndDate < evaluationDate`).
- **Review**: Independently audited against Swedish primary legislation (`riksdagen.se`), TLV (`tlv.se`), E-hälsomyndigheten PRIS/HKDB & 2026/2027 guidance (`ehalsomyndigheten.se`), and 1177 (`1177.se`) + Codex R0 dual-audit (`01a2c79d-e59b-7aa1-8061-d15e69d5b42f`). All 4 P1 and 4 P2 findings resolved.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Sveriges riksdag (`riksdagen.se`) — **Lag (2002:160) om läkemedelsförmåner m.m.** (`5 §` as amended by `Lag (2025:578)`: `0.06463 × PBB` floored to `50 kr`, multipliers `0.52632 / 0.94383 / 1.39482 / 1.87282` and `25% / 75% / 90% / 100%` cost reductions; `6 §`, `18 §`, `19 §`, `20 §`, `21 §`, `21 a §`; `2025:578` transition rule) | `2025-07-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2002160-om-lakemedelsformaner-m-m_sfs-2002-160/ |
| S2 | Sveriges riksdag (`riksdagen.se`) — **Förordning (2025:872) om prisbasbelopp och förhöjt prisbasbelopp för år 2026** (`1 §`: 2026 *prisbasbelopp* = **`59 200 kronor`**) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forordning-2025872-om-prisbasbelopp-och-forhojt_sfs-2025-872/ |
| S3 | Sveriges riksdag (`riksdagen.se`) — **Förordning (2002:687) om läkemedelsförmåner m.m.** (`2 §`, `11 §`: 90-day supply & two-thirds refill rules, closest-larger-pack rule, *särskilda skäl* exceptions, `18 § 1` contraceptive exception, applicability to `19 §` free items) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forordning-2002687-om-lakemedelsformaner-m-m_sfs-2002-687/ |
| S4 | Sveriges riksdag (`riksdagen.se`) — **Regeringens proposition 2024/25:144** (*Uppdaterat högkostnadsskydd för läkemedel* — before/after staircase comparison table & legislative intent for `Lag (2025:578)`) | `2025-07-01` – `2026-12-31` | `in-force` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/uppdaterat-hogkostnadsskydd-for-lakemedel_hc03144/ |
| S5 | E-hälsomyndigheten (`ehalsomyndigheten.se`) — **PRIS / HKDB Technical Spec: Faktorer som påverkar prisberäkningen (PRIS)** (Confirms exact statutory `5 §` multipliers `0.52632 / 0.94383 / 1.39482 / 1.87282` and `25% / 75% / 90% / 100%` reductions in pharmacy pricing engine) | `2025-07-01` – `2026-12-31` | `in-force` | https://samarbetsyta.ehalsomyndigheten.se/handboken/latest/utveckla-mot-e-haelsomyndighetens-tjaenster/information-stoed-och-krav-per-delsystem/prisberaekningsmodulen-pris-och-hoegkostnadsdatabasen-hkdb/faktorer-som-paverkar-prisberaekningen-pris |
| S6 | Tandvårds- och läkemedelsförmånsverket (`tlv.se`) — **Högkostnadsskyddet** & **Så fungerar högkostnadsskyddet** & **Generiskt utbyte** (2026 `3 800 kr` cap, `<18` / `<21` / `18 § 3` free rules, generic substitution & *mellanskillnad*, *särskilda skäl* refill exceptions: https://www.tlv.se/apotek/hogkostnadsskyddet/sa-fungerar-hogkostnadsskyddet.html, https://www.tlv.se/apotek/generiskt-utbyte.html) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.tlv.se/apotek/hogkostnadsskyddet.html |
| S7 | E-hälsomyndigheten (`ehalsomyndigheten.se`) — **2026 Transition Factsheet (PDF)** (`2 950 kr` legacy pre-`2025-07-01` cap vs `3 800 kr` reformed cap, *frikort* preservation) & **Högkostnadsskydd för läkemedel** (https://www.ehalsomyndigheten.se/privatperson/hogkostnadsskydd/) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.ehalsomyndigheten.se/siteassets/ehm/1_privatperson/hogkostnadsskydd/hojt-tak-i-hogkostnadsskyddet-1-januari-2026/faktablad-hojt-tak-i-hogkostnadsskyddet-den-1-januari-2026.pdf |
| S8 | Sveriges riksdag (`riksdagen.se`) — **Förordning (2026:1779) om prisbasbelopp för år 2027** (`59 600 kr` → `3 850 kr` cap eff. `2027-01-01`) & E-hälsomyndigheten 2027 Notice (https://www.ehalsomyndigheten.se/privatperson/hogkostnadsskydd/hojt-tak-i-hogkostnadsskyddet-den-1-januari-2027/) | `2027-01-01` – `2027-12-31` | `enacted-future` | https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forordning-20261779-om-prisbasbelopp-och_sfs-2026-1779/ |
| S9 | 1177 Vårdguiden (`1177.se`) — **Högkostnadsskydd för öppenvård** (Separate regional outpatient healthcare visit cap, up to `1 450 kr` per 12 months — cited to document scope boundary exclusion) | `2026-01-01` – `2026-12-31` | `in-force` | https://www.1177.se/sa-fungerar-varden/kostnader-och-ersattningar/hogkostnadsskydd-for-oppenvard/ |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

| Parameter | `2026` Statutory Value | Exact `BigInt` (`öre` / `tenth-öre`) | Rounded Display Band | Statutory Basis |
|---|---|---|---|---|
| **Effective Calendar Year** | `2026-01-01` to `2026-12-31` | — | `2026` | S1, S2 |
| **2026 *Prisbasbelopp* (PBB)** | **`SEK 59,200.00`** | `5920000n` öre | `59 200 kr` | S2 (`1 §`) |
| **2026 *Kostnadstak* (`C`)** | `floor(0.06463 × 59,200 / 50) × 50` = **`SEK 3,800.00`** | `380000n` öre | `3 800 kr` | S1 (`5 §` st. 3), S2, S6 |
| **Band 1 Upper Threshold (`T1`)** *(0% subsidy / 100% patient)* | `0.52632 × 3,800` = **`SEK 2,000.016`** | `2000016n` tenth-öre (`1 öre = 10n`) | `0 – 2 000 kr` | S1 (`5 §` st. 4), S5 |
| **Band 2 Upper Threshold (`T2`)** *(25% subsidy / 75% patient)* | `0.94383 × 3,800` = **`SEK 3,586.554`** | `3586554n` tenth-öre | `2 001 – 3 586 kr` | S1 (`5 §` st. 4 p. 1), S5 |
| **Band 3 Upper Threshold (`T3`)** *(75% subsidy / 25% patient)* | `1.39482 × 3,800` = **`SEK 5,300.316`** | `5300316n` tenth-öre | `3 587 – 5 300 kr` | S1 (`5 §` st. 4 p. 2), S5 |
| **Band 4 Upper Threshold (`T4`, *Frikort*)** *(90% subsidy / 10% patient)* | `1.87282 × 3,800` = **`SEK 7,116.716`** | `7116716n` tenth-öre | `5 301 – 7 117 kr` | S1 (`5 §` st. 4 p. 3 & st. 5), S5 |
| **Band 5 (*Frikort* Active)** *(100% subsidy / 0% patient)* | Strictly `> SEK 7,116.716` (min integer öre: `SEK 7,116.72`) | `> 7116716n` tenth-öre | `> 7 117 kr` | S1 (`5 §` st. 5), S5 |
| **Rolling *Högkostnadsperiod*** | `12 months` from first eligible purchase (`>= 2025-07-01`) | — | `12 månader` | S1 (`5 §` st. 2), S7 |
| **Children `< 18` Years** | `0%` patient / `100%` subsidy on `15–18 §§` items | `0n` öre | `0 kr` | S1 (`19 §` st. 1), S6 |
| **Contraceptives `< 21` Years** | `0%` patient / `100%` subsidy on `18 § 1` items | `0n` öre | `0 kr` | S1 (`19 §` st. 2), S6 |
| **Delivery / Monitoring Consumables (`18 § 3`)** | `0%` patient / `100%` subsidy (any age) | `0n` öre | `0 kr` | S1 (`19 §` st. 3), S6 |

### 3.2 Formula, Calculation Order & Exact BigInt Rational Rounding

All monetary arithmetic uses **exact `BigInt` integer öre** (`SEK 1.00 = 100n` öre; zero IEEE-754 floats). Because the statutory `5 §` thresholds `coeff × 3,800.00 kr` have exact 1/10-öre precision (`coeff × 38n` tenth-öre, where `1 öre = 10n` tenth-öre), all band slicing is performed in exact tenth-öre with zero intermediate truncation, and converted to integer öre only at the final cumulative patient-pay step.

1. **Exact Rounding & Clamp Primitives (Product Estimation Policy)**:
   - `roundHalfUp(num, den) = (num * 2n + den) / (den * 2n)` for `num >= 0n, den > 0n` (half-up to nearest integer öre).
   - `clamp(v, lo, hi) = v < lo ? lo : (v > hi ? hi : v)`.
   - *Product Estimation Policy*: While E-hälsomyndigheten PRIS/HKDB (S5) confirms the exact statutory `5 §` multipliers (`0.52632`, `0.94383`, `1.39482`, `1.87282`), publicly available PRIS documentation does not specify final öre-rounding tie-breaking or per-transaction vs cumulative rounding order. This calculator adopts cumulative half-up öre rounding (`cumPatientPayOre(new) - cumPatientPayOre(prior)`) as a transparent estimation policy; actual pharmacy POS receipts (including cash *öresavrundning* under *Lag (1970:1029)*) may differ slightly across split purchases.
2. **Statutory Cap Derivation (`5 §` st. 3)**:
   - `kostnadstakSek = ((59200n * 6463n) / (100000n * 50n)) * 50n` = `3800n` SEK → `CAP_ORE = 380000n` öre.
   - `T1 = 52632n * 38n` (`2000016n`), `T2 = 94383n * 38n` (`3586554n`), `T3 = 139482n * 38n` (`5300316n`), `T4 = 187282n * 38n` (`7116716n`).
3. **Cumulative Eligible Patient Pay Function `cumPatientPayOre(grossOre)` (`5 §` st. 4–5)**:
   - Given cumulative eligible benefit-list gross cost `grossOre >= 0n`:
   - `gu = grossOre * 10n` (in tenth-öre).
   - `b1 = clamp(gu, 0n, T1)` (Band 1: `100%` patient / `0%` subsidy)
   - `b2 = clamp(gu - T1, 0n, T2 - T1)` (Band 2: `75%` patient / `25%` subsidy)
   - `b3 = clamp(gu - T2, 0n, T3 - T2)` (Band 3: `25%` patient / `75%` subsidy)
   - `b4 = clamp(gu - T3, 0n, T4 - T3)` (Band 4: `10%` patient / `90%` subsidy)
   - `exactNum = b1 * 100n + b2 * 75n + b3 * 25n + b4 * 10n` (exact numerator over `den = 1000n` öre).
   - Return `roundHalfUp(exactNum, 1000n)` (guaranteed `0n <= result <= 380000n`).
4. **Per-Purchase Calculation (`5 §` st. 2, `19 §`, `21 §`)**:
   - **Branch A — Statutory Full Exemption (`patientCategory ∈ {'child_under_18', 'contraceptive_under_21', 'free_consumables_18_3'}`)**:
     - `thisPurchaseEligiblePayOre = 0n`
     - `thisPurchaseSubsidyOre = currentEligibleGrossOre`
     - Per `5 §` st. 6, exempt `19 §` items neither advance nor erase prior `5 §` cumulative progress:
       - `newEligibleGrossOre = priorEligibleGrossOre`
       - `priorPatientOre = cumPatientPayOre(priorEligibleGrossOre)`
       - `newPatientOre = priorPatientOre`
     - `totalOutOfPocketThisPurchaseOre = declinedGenericDiffOre + nonBenefitDrugOre`
   - **Branch B — Standard Adult Staircase (`patientCategory === 'adult'`)**:
     - `newEligibleGrossOre = priorEligibleGrossOre + currentEligibleGrossOre`
     - `priorPatientOre = cumPatientPayOre(priorEligibleGrossOre)`
     - `newPatientOre = cumPatientPayOre(newEligibleGrossOre)`
     - `thisPurchaseEligiblePayOre = newPatientOre - priorPatientOre`
     - `thisPurchaseSubsidyOre = currentEligibleGrossOre - thisPurchaseEligiblePayOre`
     - `totalOutOfPocketThisPurchaseOre = thisPurchaseEligiblePayOre + declinedGenericDiffOre + nonBenefitDrugOre`
   - **Statutory *Frikort* Threshold vs Rounded Patient Cap (P1-01 Aligned)**:
     - `newGrossU = newEligibleGrossOre * 10n`.
     - `frikortReached = newGrossU > T4` (strictly `>` per `5 §` st. 5; for integer öre, `newEligibleGrossOre >= 711672n` = `SEK 7,116.72`).
     - `roundedCapReached = newPatientOre >= CAP_ORE` (`true` starting at `SEK 7,116.67` due to half-up öre rounding of `SEK 3,799.9954`).
     - `remainingPatientToFrikortOre = CAP_ORE > newPatientOre ? CAP_ORE - newPatientOre : 0n`.
     - `remainingGrossToFrikortOre = newGrossU > T4 ? 0n : (T4 - newGrossU + 10n) / 10n` (note: since `T4 = 7116716n` is not divisible by `10n`, `(T4 - newGrossU + 9n) / 10n` and `(T4 - newGrossU + 10n) / 10n` are identical for all integer öre `newEligibleGrossOre <= 711671n` and equal `711672n - newEligibleGrossOre`!).
     - Active staircase band after purchase (`newGrossU`):
       - `newGrossU <= T1` → Band 1 (`0%` subsidy / `100%` patient)
       - `T1 < newGrossU <= T2` → Band 2 (`25%` subsidy / `75%` patient)
       - `T2 < newGrossU <= T3` → Band 3 (`75%` subsidy / `25%` patient)
       - `T3 < newGrossU <= T4` → Band 4 (`90%` subsidy / `10%` patient)
       - `newGrossU > T4` → Band 5 (*Frikort*: `100%` subsidy / `0%` patient)
   - **Optional 12-Month Rolling Period Validation (`periodStartDate`)**:
     - If provided (`YYYY-MM-DD`): compute `periodEndDate` = 1 calendar year later minus 1 day (e.g., `2026-03-15` → `2027-03-14`, inclusive).
     - Validate: `periodStartDate >= '2025-07-01'` (reject legacy pre-reform periods), `periodStartDate <= '2026-12-31'`, `periodStartDate <= evaluationDate`, and `periodEndDate >= evaluationDate` (reject expired periods).

### 3.3 Eligibility, Exceptions & Exclusions

- **Who Qualifies (`4 §` & TLV S6)**: Residents of Sweden (*bosatt i Sverige*), certain employed non-residents working in Sweden, and EEA/Switzerland visitors under EU coordination rules, with a valid Swedish prescription carrying an *arbetsplatskod* (`6 §`).
- **90-Day Dispensing & Two-Thirds Refill Rule (`Förordning (2002:687)` `2 §` & `11 §`, S3 & S6)**:
  - Standard limit: up to a 90-day supply per dispensing within *högkostnadsskyddet*, and subsidized refills permitted after two-thirds (`2/3`) of the prior dispensing's consumption period has elapsed.
  - **Statutory Exceptions**: (a) if no suitable 90-day pack exists, the closest larger package is allowed; (b) pharmacist/prescriber may approve larger quantities or early refills for special reasons (*särskilda skäl*, e.g., extended travel); (c) `18 § 1` contraceptives have broader dispensing allowances. Note that quantity/refill rules also apply to `19 §` free items. Non-exempt excess/early refills are paid `100%` out-of-pocket outside the staircase.
- **Generic Substitution (*Utbyte på apotek*, `21 §` & `21 a §`, S1 & S6)**:
  - Accepting *periodens vara* (cheapest interchangeable generic) or lower-priced parallel-imported drug (`21 §` st. 2): `100%` enters `currentEligibleGross`.
  - Off-benefit prescription substituted to an interchangeable in-benefit drug (`21 a §`): the substituted in-benefit drug enters `currentEligibleGross` (do not assume every originally off-benefit prescription is automatically 100% out-of-pocket).
  - Patient refuses substitution to keep prescribed in-benefit brand (`21 §` st. 3 p. 3): cheapest generic price enters `currentEligibleGross`; price difference (`prescribed − cheapest`) enters `declinedGenericDiff` (never counts toward *högkostnadsskydd*, never waived by *frikort* or `<18`/`<21`).
  - Patient chooses a 3rd interchangeable drug (`21 §` st. 4): entire cost enters `nonBenefitDrug` (`100%` out-of-pocket).
  - Prescriber or pharmacist opposes substitution (`21 §` st. 3 p. 1–2): full prescribed in-benefit price enters `currentEligibleGross` (`declinedGenericDiff = 0`).
- **Mixed Baskets**: If one pharmacy visit includes both regular adult benefit-list medicines and `19 §` free items (e.g., insulin needles `18 § 3`), separate the `19 §` free items out of `currentEligibleGross`; `19 §` items cost `SEK 0` and neither advance nor erase prior `5 §` progress.
- **Exclusions**: Regional outpatient care cap (*högkostnadsskydd för öppenvård*, up to `SEK 1,450`, S9), legacy pre-`2025-07-01` transition periods (`SEK 2,900` / `SEK 2,950`, S7), `20 §` `<16` special medical nutrition (`SEK 120`/dispensing), `smittskyddslagen` free drugs, regional `21–25` contraceptive discounts, EEA cross-border credits (`5 a §`), and pharmacy installment plans.

---

## 4. Independent Ground-Truth Spot Checks（9 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text (`5 §`, `18 §`, `19 §`, `21 §` of `Lag (2002:160)` as amended by `Lag (2025:578)` + `Förordning (2025:872)`) BEFORE coding:

1. **Case 1 (Adult, Band 1 — 100% Patient / 0% Subsidy, First Purchase)**: `patientCategory = adult`, `priorEligibleGross = SEK 0.00`, `currentEligibleGross = SEK 1,250.00`, `declinedGenericDiff = SEK 0.00`, `nonBenefitDrug = SEK 0.00` → `newEligibleGross = SEK 1,250.00 <= T1 (SEK 2,000.016)` → `thisPurchaseEligiblePay = SEK 1,250.00`, `thisPurchaseSubsidy = SEK 0.00`, `totalOutOfPocket = SEK 1,250.00`, `newPatientPay = SEK 1,250.00`, `remainingPatientToFrikort = SEK 2,550.00`, `remainingGrossToFrikort = SEK 5,866.72`, `frikortReached = false`, `roundedCapReached = false` (Band 1).
2. **Case 2 (Adult, Spanning Band 1 → Band 2 — 0% to 25% Subsidy)**: `patientCategory = adult`, `priorEligibleGross = SEK 1,500.00` (`priorPatientPay = SEK 1,500.00`), `currentEligibleGross = SEK 1,500.00` (`newEligibleGross = SEK 3,000.00`) → Band 1 slice `500.016 × 100% = 500.016` + Band 2 slice `999.984 × 75% = 749.988` → `exact cumPay = 2,750.004 kr` → rounds half-up to `newPatientPay = SEK 2,750.00`, `thisPurchaseEligiblePay = SEK 1,250.00`, `thisPurchaseSubsidy = SEK 250.00`, `remainingPatientToFrikort = SEK 1,050.00`, `remainingGrossToFrikort = SEK 4,116.72` (Band 2).
3. **Case 3 (Adult, Spanning Band 2 → Band 3 — 25% to 75% Subsidy)**: `patientCategory = adult`, `priorEligibleGross = SEK 3,000.00` (`priorPatientPay = SEK 2,750.00`), `currentEligibleGross = SEK 1,500.00` (`newEligibleGross = SEK 4,500.00`) → `cumPay(4,500) = 2,000.016 + 1,586.538 × 0.75 + 913.446 × 0.25 = 3,418.281 kr` → `newPatientPay = SEK 3,418.28`, `thisPurchaseEligiblePay = SEK 668.28`, `thisPurchaseSubsidy = SEK 831.72`, `remainingPatientToFrikort = SEK 381.72`, `remainingGrossToFrikort = SEK 2,616.72` (Band 3).
4. **Case 4 (Adult, Spanning Band 3 → Band 4 — 75% to 90% Subsidy)**: `patientCategory = adult`, `priorEligibleGross = SEK 4,500.00` (`priorPatientPay = SEK 3,418.28`), `currentEligibleGross = SEK 1,500.00` (`newEligibleGross = SEK 6,000.00`) → `cumPay(6,000) = 3,618.360 + 699.684 × 0.10 = 3,688.3284 kr` → rounds half-up to `newPatientPay = SEK 3,688.33`, `thisPurchaseEligiblePay = SEK 270.05`, `thisPurchaseSubsidy = SEK 1,229.95`, `remainingPatientToFrikort = SEK 111.67`, `remainingGrossToFrikort = SEK 1,116.72` (Band 4).
5. **Case 5 (Adult, Crossing Frikort Ceiling `T4 = SEK 7,116.716` in One Purchase)**: `patientCategory = adult`, `priorEligibleGross = SEK 6,000.00` (`priorPatientPay = SEK 3,688.33`), `currentEligibleGross = SEK 2,000.00` (`newEligibleGross = SEK 8,000.00 > T4`) → `newPatientPay = SEK 3,800.00` (exact cap), `thisPurchaseEligiblePay = SEK 111.67`, `thisPurchaseSubsidy = SEK 1,888.33`, `remainingPatientToFrikort = SEK 0.00`, `remainingGrossToFrikort = SEK 0.00`, `frikortReached = true`, `roundedCapReached = true` (Band 5 Frikort).
6. **Case 6 (Adult, Already on Frikort + Generic Substitution Refusal Mellanskillnad `21 §` + Non-Benefit Drug)**: `patientCategory = adult`, `priorEligibleGross = SEK 7,500.00` (`priorPatientPay = SEK 3,800.00`), `currentEligibleGross = SEK 900.00`, `declinedGenericDiff = SEK 145.50`, `nonBenefitDrug = SEK 320.00` → `thisPurchaseEligiblePay = SEK 0.00`, `thisPurchaseSubsidy = SEK 900.00`, `totalOutOfPocket = SEK 465.50` (`SEK 145.50 + SEK 320.00`; neither waived by Frikort), `frikortReached = true`.
7. **Case 7 (Child `< 18` Years under `19 §` st. 1 With Generic Substitution Refusal)**: `patientCategory = child_under_18`, `priorEligibleGross = SEK 0.00`, `currentEligibleGross = SEK 1,850.00`, `declinedGenericDiff = SEK 85.00`, `nonBenefitDrug = SEK 0.00` → `thisPurchaseEligiblePay = SEK 0.00`, `thisPurchaseSubsidy = SEK 1,850.00`, `totalOutOfPocket = SEK 85.00` (voluntary *mellanskillnad* still charged per `21 §` st. 3 p. 3 & TLV S6; `19 §` purchase does not advance `5 §` staircase).
8. **Case 8 (Contraceptives `< 21` Years under `18 § 1` + `19 §` st. 2 & Free `18 § 3` Consumables under `19 §` st. 3)**: `patientCategory = contraceptive_under_21`, `priorEligibleGross = SEK 1,000.00`, `currentEligibleGross = SEK 420.00`, `declinedGenericDiff = SEK 0.00`, `nonBenefitDrug = SEK 0.00` → `thisPurchaseEligiblePay = SEK 0.00`, `thisPurchaseSubsidy = SEK 420.00`, `totalOutOfPocket = SEK 0.00`, `newEligibleGross = SEK 1,000.00` (preserves prior `5 §` progress without advancing it; identical `SEK 0.00` patient pay applies to `free_consumables_18_3` at any age).
9. **Case 9 (Exact Frikort Boundary Separation `7,116.66 / 7,116.67 / 7,116.71 / 7,116.72` & Single-Purchase Full Sweep `SEK 10,000.00`)**: `patientCategory = adult`, `priorEligibleGross = SEK 0.00` → at `SEK 7,116.66`: `newPatientPay = SEK 3,799.99`, `frikortReached = false`, `roundedCapReached = false`, `remainingGrossToFrikort = SEK 0.06` (Band 4); at `SEK 7,116.67`: `newPatientPay = SEK 3,800.00`, `frikortReached = false`, `roundedCapReached = true`, `remainingGrossToFrikort = SEK 0.05` (Band 4); at `SEK 7,116.71`: `newPatientPay = SEK 3,800.00`, `frikortReached = false`, `roundedCapReached = true`, `remainingGrossToFrikort = SEK 0.01` (Band 4); at `SEK 7,116.72` (`> T4 = SEK 7,116.716`): `newPatientPay = SEK 3,800.00`, `frikortReached = true`, `roundedCapReached = true`, `remainingGrossToFrikort = SEK 0.00` (Band 5); at `SEK 10,000.00`: `thisPurchaseEligiblePay = SEK 3,800.00`, `thisPurchaseSubsidy = SEK 6,200.00`, `frikortReached = true`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research + Codex R0 dual-audit (`01a2c79d-e59b-7aa1-8061-d15e69d5b42f`) fixes: P1-01 strict `>` `T4` `frikortReached` vs `roundedCapReached` separation (`7,116.66 / 7,116.67 / 7,116.71 / 7,116.72`), P1-02 `Förordning (2002:687)` `2 §`/`11 §` 90-day & 2/3 refill statutory exceptions, P1-03 `periodStartDate` validation guarding against legacy pre-`2025-07-01` & expired/future periods, P1-04 transparent product estimation rounding policy without unproven `±0.01 SEK` bound, P2-01..04 PRIS/HKDB tech spec, `21 §` st. 2/`21 a §` substitution, mixed-basket separation, and `Förordning (2026:1779)` 2027 indexation | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7, S8, S9 | Updated `docs/LAW-SPEC.md`, marked `R0-VERIFIED`; cleared for build |
