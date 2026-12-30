# Högkostnadsskydd för läkemedel 2026 (`se-lakemedel`)

Offline-first, zero-float (`BigInt` integer öre / tenth-öre) statutory calculator for Sweden's 2026 prescription drug high-cost protection (*Högkostnadsskydd för läkemedel*) under **Lag (2002:160) om läkemedelsförmåner m.m.** (`5 §` as amended by `Lag (2025:578)`, `18 §`, `19 §`, `21 §`, `21 a §`), **Förordning (2002:687)** (`2 §`, `11 §`), and **Förordning (2025:872)** (`2026` *prisbasbelopp* `SEK 59,200` → `SEK 3,800` annual cap).

- Bilingual Swedish (`sv`) & English (`en`) UI
- Exact 2025-07-01 reformed staircase (`0%` / `25%` / `75%` / `90%` / `100%` *Frikort* subsidy)
- Separate strict statutory *Frikort* threshold (`> SEK 7,116.716` → `SEK 7,116.72`) vs rounded patient cap (`SEK 3,800.00`)
- Supports `< 18` free medicines, `< 21` free contraceptives, `18 § 3` free consumables, voluntary generic substitution refusal (*mellanskillnad*), non-benefit drugs, and optional 12-month rolling period validation
- 100% client-side, opt-in local storage, CSV export, A4 print, and standalone SHA-256 CSP `offline.html`
