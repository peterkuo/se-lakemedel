'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "se-lakemedel",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "C"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SE",
    "jurisdiction": "Sweden",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Sveriges riksdag / TLV / E-hälsomyndigheten — Lag (2002:160) om läkemedelsförmåner m.m. (5 §, 6 §, 18 §, 19 §, 21 §, 21 a §; Lag 2025:578), Förordning (2002:687) (2 §, 11 §), Förordning (2025:872) (2026 Prisbasbelopp 59 200 kr)",
    "officialUrl": "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-2002160-om-lakemedelsformaner-m-m_sfs-2002-160/",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Stockholm",
    "sources": [
      "riksdagen.se — Lag (2002:160) om läkemedelsförmåner m.m. (5 § as amended by Lag (2025:578): 0.06463 × PBB floored to 50 kr = 3 800 kr, multipliers 0.52632 / 0.94383 / 1.39482 / 1.87282, reductions 25% / 75% / 90% / 100%; 18 §, 19 §, 21 §, 21 a §).",
      "riksdagen.se — Förordning (2025:872) om prisbasbelopp för år 2026 (59 200 kr); Förordning (2002:687) (2 §, 11 § 90-day & 2/3 refill rules with statutory exceptions); Prop. 2024/25:144; Förordning (2026:1779) (scheduled 2027 PBB 59 600 kr → 3 850 kr).",
      "samarbetsyta.ehalsomyndigheten.se — PRIS/HKDB technical spec confirming exact 5 § statutory multipliers; ehalsomyndigheten.se — 2026 transition factsheet & 2027 notice.",
      "tlv.se — Högkostnadsskyddet, Så fungerar högkostnadsskyddet, Generiskt utbyte; 1177.se — Högkostnadsskydd för öppenvård (separate 1 450 kr outpatient cap)."
    ],
    "exclusions": [
      "Excludes the separate regional outpatient healthcare visit cap (högkostnadsskydd för öppenvård, up to SEK 1,450 per 12 months).",
      "Excludes legacy pre-2025-07-01 transition periods (SEK 2,900 / SEK 2,950 cap under Lag (2025:578) transition rule 2), special medical nutrition for children under 16 (20 §, SEK 120/dispensing), communicable-disease free medicines (smittskyddslagen), regional 21–25 contraceptive subsidies, EEA cross-border credits (5 a §), and pharmacy installment plans.",
      "Scheduled 2027 indexation (Förordning 2026:1779: SEK 3,850 cap effective 2027-01-01) is outside this 2026 statutory window."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt integer öre (and exact tenth-öre for statutory 5 § thresholds) with cumulative half-up öre rounding (cumPatientPayOre(new) - cumPatientPayOre(prior)) as a transparent product estimation policy; actual pharmacy POS receipts (including cash öresavrundning under Lag 1970:1029) may differ slightly across split purchases.",
      "When periodStartDate is omitted, the purchase is assumed to fall within an active post-2025-07-01 12-month högkostnadsperiod in 2026.",
      "For mixed pharmacy baskets combining adult benefit-list medicines with 19 § free items, enter only regular adult benefit-list items in currentEligibleGrossSek; 19 § free items cost SEK 0 and neither advance nor erase prior 5 § progress."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "se-lakemedel-hogkostnadsskydd-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "se2026"
    }
  ],
  "format": {
    "currency": "SEK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": " ",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "patientCategory",
      "type": "enum",
      "options": [
        "adult",
        "child_under_18",
        "contraceptive_under_21",
        "free_consumables_18_3"
      ],
      "default": "adult",
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorEligibleGrossSek",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "currentEligibleGrossSek",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "declinedGenericDiffSek",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nonBenefitDrugSek",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "band1To2Transition",
      "kind": "official",
      "values": {
        "patientCategory": "adult",
        "priorEligibleGrossSek": "1500.00",
        "currentEligibleGrossSek": "1500.00",
        "declinedGenericDiffSek": "0.00",
        "nonBenefitDrugSek": "0.00"
      }
    },
    {
      "id": "band3To4HighCost",
      "kind": "official",
      "values": {
        "patientCategory": "adult",
        "priorEligibleGrossSek": "4500.00",
        "currentEligibleGrossSek": "1500.00",
        "declinedGenericDiffSek": "0.00",
        "nonBenefitDrugSek": "0.00"
      }
    },
    {
      "id": "frikortWithRefusal",
      "kind": "official",
      "values": {
        "patientCategory": "adult",
        "priorEligibleGrossSek": "7500.00",
        "currentEligibleGrossSek": "900.00",
        "declinedGenericDiffSek": "145.50",
        "nonBenefitDrugSek": "320.00"
      }
    },
    {
      "id": "childUnder18Free",
      "kind": "official",
      "values": {
        "patientCategory": "child_under_18",
        "priorEligibleGrossSek": "0.00",
        "currentEligibleGrossSek": "1850.00",
        "declinedGenericDiffSek": "0.00",
        "nonBenefitDrugSek": "0.00"
      }
    }
  ],
  "params": {
    "se2026": {
      "prisbasbeloppOre": "5920000",
      "kostnadstakOre": "380000",
      "t1TenthOre": "2000016",
      "t2TenthOre": "3586554",
      "t3TenthOre": "5300316",
      "t4TenthOre": "7116716",
      "t4CeilOre": "711672",
      "b2WidthTenthOre": "1586538",
      "b3WidthTenthOre": "1713762",
      "b4WidthTenthOre": "1816400",
      "maxEligibleGrossOre": "50000000",
      "maxExtraOre": "10000000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "two",
      "op": "const",
      "value": {
        "int": "2"
      }
    },
    {
      "id": "three",
      "op": "const",
      "value": {
        "int": "3"
      }
    },
    {
      "id": "four",
      "op": "const",
      "value": {
        "int": "4"
      }
    },
    {
      "id": "five",
      "op": "const",
      "value": {
        "int": "5"
      }
    },
    {
      "id": "ten",
      "op": "const",
      "value": {
        "int": "10"
      }
    },
    {
      "id": "twentyFive",
      "op": "const",
      "value": {
        "int": "25"
      }
    },
    {
      "id": "seventyFive",
      "op": "const",
      "value": {
        "int": "75"
      }
    },
    {
      "id": "ninety",
      "op": "const",
      "value": {
        "int": "90"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "thousand",
      "op": "const",
      "value": {
        "int": "1000"
      }
    },
    {
      "id": "isAdult",
      "op": "logic.eq",
      "args": [
        "$in.patientCategory",
        "adult"
      ]
    },
    {
      "id": "isExemptCategory",
      "op": "logic.not",
      "args": [
        "$n.isAdult"
      ]
    },
    {
      "id": "sumGrossOre",
      "op": "math.add",
      "args": [
        "$in.priorEligibleGrossSek",
        "$in.currentEligibleGrossSek"
      ]
    },
    {
      "id": "newEligibleGrossOre",
      "op": "logic.if",
      "args": [
        "$n.isAdult",
        "$n.sumGrossOre",
        "$in.priorEligibleGrossSek"
      ]
    },
    {
      "id": "priorU",
      "op": "math.mul",
      "args": [
        "$in.priorEligibleGrossSek",
        "$n.ten"
      ]
    },
    {
      "id": "pB1",
      "op": "math.min",
      "args": [
        "$n.priorU",
        "$p.t1TenthOre"
      ]
    },
    {
      "id": "pRem1",
      "op": "math.sub",
      "args": [
        "$n.priorU",
        "$p.t1TenthOre"
      ]
    },
    {
      "id": "pRem1Pos",
      "op": "math.max",
      "args": [
        "$n.pRem1",
        "$n.zero"
      ]
    },
    {
      "id": "pB2",
      "op": "math.min",
      "args": [
        "$n.pRem1Pos",
        "$p.b2WidthTenthOre"
      ]
    },
    {
      "id": "pRem2",
      "op": "math.sub",
      "args": [
        "$n.priorU",
        "$p.t2TenthOre"
      ]
    },
    {
      "id": "pRem2Pos",
      "op": "math.max",
      "args": [
        "$n.pRem2",
        "$n.zero"
      ]
    },
    {
      "id": "pB3",
      "op": "math.min",
      "args": [
        "$n.pRem2Pos",
        "$p.b3WidthTenthOre"
      ]
    },
    {
      "id": "pRem3",
      "op": "math.sub",
      "args": [
        "$n.priorU",
        "$p.t3TenthOre"
      ]
    },
    {
      "id": "pRem3Pos",
      "op": "math.max",
      "args": [
        "$n.pRem3",
        "$n.zero"
      ]
    },
    {
      "id": "pB4",
      "op": "math.min",
      "args": [
        "$n.pRem3Pos",
        "$p.b4WidthTenthOre"
      ]
    },
    {
      "id": "pC1",
      "op": "math.mul",
      "args": [
        "$n.pB1",
        "$n.hundred"
      ]
    },
    {
      "id": "pC2",
      "op": "math.mul",
      "args": [
        "$n.pB2",
        "$n.seventyFive"
      ]
    },
    {
      "id": "pC3",
      "op": "math.mul",
      "args": [
        "$n.pB3",
        "$n.twentyFive"
      ]
    },
    {
      "id": "pC4",
      "op": "math.mul",
      "args": [
        "$n.pB4",
        "$n.ten"
      ]
    },
    {
      "id": "pSumA",
      "op": "math.add",
      "args": [
        "$n.pC1",
        "$n.pC2"
      ]
    },
    {
      "id": "pSumB",
      "op": "math.add",
      "args": [
        "$n.pC3",
        "$n.pC4"
      ]
    },
    {
      "id": "pExactNum",
      "op": "math.add",
      "args": [
        "$n.pSumA",
        "$n.pSumB"
      ]
    },
    {
      "id": "priorPatientPayOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.pExactNum",
        "$n.one",
        "$n.thousand"
      ],
      "mode": "HALF_UP"
    },
    {
      "id": "newU",
      "op": "math.mul",
      "args": [
        "$n.newEligibleGrossOre",
        "$n.ten"
      ]
    },
    {
      "id": "nB1",
      "op": "math.min",
      "args": [
        "$n.newU",
        "$p.t1TenthOre"
      ]
    },
    {
      "id": "nRem1",
      "op": "math.sub",
      "args": [
        "$n.newU",
        "$p.t1TenthOre"
      ]
    },
    {
      "id": "nRem1Pos",
      "op": "math.max",
      "args": [
        "$n.nRem1",
        "$n.zero"
      ]
    },
    {
      "id": "nB2",
      "op": "math.min",
      "args": [
        "$n.nRem1Pos",
        "$p.b2WidthTenthOre"
      ]
    },
    {
      "id": "nRem2",
      "op": "math.sub",
      "args": [
        "$n.newU",
        "$p.t2TenthOre"
      ]
    },
    {
      "id": "nRem2Pos",
      "op": "math.max",
      "args": [
        "$n.nRem2",
        "$n.zero"
      ]
    },
    {
      "id": "nB3",
      "op": "math.min",
      "args": [
        "$n.nRem2Pos",
        "$p.b3WidthTenthOre"
      ]
    },
    {
      "id": "nRem3",
      "op": "math.sub",
      "args": [
        "$n.newU",
        "$p.t3TenthOre"
      ]
    },
    {
      "id": "nRem3Pos",
      "op": "math.max",
      "args": [
        "$n.nRem3",
        "$n.zero"
      ]
    },
    {
      "id": "nB4",
      "op": "math.min",
      "args": [
        "$n.nRem3Pos",
        "$p.b4WidthTenthOre"
      ]
    },
    {
      "id": "nC1",
      "op": "math.mul",
      "args": [
        "$n.nB1",
        "$n.hundred"
      ]
    },
    {
      "id": "nC2",
      "op": "math.mul",
      "args": [
        "$n.nB2",
        "$n.seventyFive"
      ]
    },
    {
      "id": "nC3",
      "op": "math.mul",
      "args": [
        "$n.nB3",
        "$n.twentyFive"
      ]
    },
    {
      "id": "nC4",
      "op": "math.mul",
      "args": [
        "$n.nB4",
        "$n.ten"
      ]
    },
    {
      "id": "nSumA",
      "op": "math.add",
      "args": [
        "$n.nC1",
        "$n.nC2"
      ]
    },
    {
      "id": "nSumB",
      "op": "math.add",
      "args": [
        "$n.nC3",
        "$n.nC4"
      ]
    },
    {
      "id": "nExactNum",
      "op": "math.add",
      "args": [
        "$n.nSumA",
        "$n.nSumB"
      ]
    },
    {
      "id": "newPatientPayOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.nExactNum",
        "$n.one",
        "$n.thousand"
      ],
      "mode": "HALF_UP"
    },
    {
      "id": "adultPurchasePayOre",
      "op": "math.sub",
      "args": [
        "$n.newPatientPayOre",
        "$n.priorPatientPayOre"
      ]
    },
    {
      "id": "thisPurchaseEligiblePayOre",
      "op": "logic.if",
      "args": [
        "$n.isAdult",
        "$n.adultPurchasePayOre",
        "$n.zero"
      ]
    },
    {
      "id": "thisPurchaseSubsidyOre",
      "op": "math.sub",
      "args": [
        "$in.currentEligibleGrossSek",
        "$n.thisPurchaseEligiblePayOre"
      ]
    },
    {
      "id": "extraOutOfPocketOre",
      "op": "math.add",
      "args": [
        "$in.declinedGenericDiffSek",
        "$in.nonBenefitDrugSek"
      ]
    },
    {
      "id": "totalOutOfPocketThisPurchaseOre",
      "op": "math.add",
      "args": [
        "$n.thisPurchaseEligiblePayOre",
        "$n.extraOutOfPocketOre"
      ]
    },
    {
      "id": "frikortReached",
      "op": "logic.gt",
      "args": [
        "$n.newU",
        "$p.t4TenthOre"
      ]
    },
    {
      "id": "roundedCapReached",
      "op": "logic.gte",
      "args": [
        "$n.newPatientPayOre",
        "$p.kostnadstakOre"
      ]
    },
    {
      "id": "rawRemPay",
      "op": "math.sub",
      "args": [
        "$p.kostnadstakOre",
        "$n.newPatientPayOre"
      ]
    },
    {
      "id": "remainingPatientToFrikortOre",
      "op": "math.max",
      "args": [
        "$n.rawRemPay",
        "$n.zero"
      ]
    },
    {
      "id": "rawRemGross",
      "op": "math.sub",
      "args": [
        "$p.t4CeilOre",
        "$n.newEligibleGrossOre"
      ]
    },
    {
      "id": "remainingGrossToFrikortOre",
      "op": "logic.if",
      "args": [
        "$n.frikortReached",
        "$n.zero",
        "$n.rawRemGross"
      ]
    },
    {
      "id": "gtT3",
      "op": "logic.gt",
      "args": [
        "$n.newU",
        "$p.t3TenthOre"
      ]
    },
    {
      "id": "gtT2",
      "op": "logic.gt",
      "args": [
        "$n.newU",
        "$p.t2TenthOre"
      ]
    },
    {
      "id": "gtT1",
      "op": "logic.gt",
      "args": [
        "$n.newU",
        "$p.t1TenthOre"
      ]
    },
    {
      "id": "band1Or2",
      "op": "logic.if",
      "args": [
        "$n.gtT1",
        "$n.two",
        "$n.one"
      ]
    },
    {
      "id": "bandUpTo3",
      "op": "logic.if",
      "args": [
        "$n.gtT2",
        "$n.three",
        "$n.band1Or2"
      ]
    },
    {
      "id": "bandUpTo4",
      "op": "logic.if",
      "args": [
        "$n.gtT3",
        "$n.four",
        "$n.bandUpTo3"
      ]
    },
    {
      "id": "activeBand",
      "op": "logic.if",
      "args": [
        "$n.frikortReached",
        "$n.five",
        "$n.bandUpTo4"
      ]
    },
    {
      "id": "sub1Or2",
      "op": "logic.if",
      "args": [
        "$n.gtT1",
        "$n.twentyFive",
        "$n.zero"
      ]
    },
    {
      "id": "subUpTo3",
      "op": "logic.if",
      "args": [
        "$n.gtT2",
        "$n.seventyFive",
        "$n.sub1Or2"
      ]
    },
    {
      "id": "subUpTo4",
      "op": "logic.if",
      "args": [
        "$n.gtT3",
        "$n.ninety",
        "$n.subUpTo3"
      ]
    },
    {
      "id": "activeSubsidyPct",
      "op": "logic.if",
      "args": [
        "$n.frikortReached",
        "$n.hundred",
        "$n.subUpTo4"
      ]
    }
  ],
  "outputs": [
    {
      "id": "kostnadstakOre",
      "ref": "$p.kostnadstakOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isExemptCategory",
      "ref": "$n.isExemptCategory",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "priorEligibleGrossOre",
      "ref": "$in.priorEligibleGrossSek",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "newEligibleGrossOre",
      "ref": "$n.newEligibleGrossOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "priorPatientPayOre",
      "ref": "$n.priorPatientPayOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "newPatientPayOre",
      "ref": "$n.newPatientPayOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "thisPurchaseEligiblePayOre",
      "ref": "$n.thisPurchaseEligiblePayOre",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "thisPurchaseSubsidyOre",
      "ref": "$n.thisPurchaseSubsidyOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "declinedGenericDiffOre",
      "ref": "$in.declinedGenericDiffSek",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "nonBenefitDrugOre",
      "ref": "$in.nonBenefitDrugSek",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalOutOfPocketThisPurchaseOre",
      "ref": "$n.totalOutOfPocketThisPurchaseOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "frikortReached",
      "ref": "$n.frikortReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "roundedCapReached",
      "ref": "$n.roundedCapReached",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "remainingPatientToFrikortOre",
      "ref": "$n.remainingPatientToFrikortOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "remainingGrossToFrikortOre",
      "ref": "$n.remainingGrossToFrikortOre",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "activeBand",
      "ref": "$n.activeBand",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "activeSubsidyPct",
      "ref": "$n.activeSubsidyPct",
      "type": "integer",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "thisPurchaseEligiblePayOre",
          "thisPurchaseSubsidyOre",
          "remainingPatientToFrikortOre",
          "remainingGrossToFrikortOre"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SE-01",
      "SE-02",
      "SE-03",
      "SE-04",
      "SE-05",
      "SE-06",
      "SE-07",
      "SE-08",
      "SE-09",
      "SE-10",
      "SE-11",
      "SE-12",
      "SE-13",
      "SE-14",
      "SE-15",
      "SE-16",
      "SE-17",
      "SE-18",
      "SE-19",
      "SE-20",
      "SE-21",
      "SE-22",
      "SE-23",
      "SE-24",
      "SE-25",
      "SE-26",
      "SE-27",
      "SE-28",
      "SE-29",
      "SE-30",
      "SE-31",
      "SE-32",
      "SE-33",
      "SE-34"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
