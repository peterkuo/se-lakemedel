# AGENTS — `se-lakemedel`

- 使用繁體中文（台灣）與使用者溝通；App 本體採瑞英雙語（`sv` / `en`）。
- 本專案為瑞典 2026 處方藥高費用保護試算器（*Högkostnadsskydd för läkemedel*，`M20`，`calculator-kit v1.1.0`）。
- 修改任何法規計算前必先查核 [docs/LAW-SPEC.md](docs/LAW-SPEC.md)（R0 Truth-First 憲法）。
- 變更後必跑：`node tools/verify.mjs`、`node tools/smoke.mjs`、`node ..\webapp-kit\tools\verify-calc-app.mjs se-lakemedel --smoke --require-law-spec` 與 `node ..\webapp-kit\tools\stability-lint.mjs . --strict`。
