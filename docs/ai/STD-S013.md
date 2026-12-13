---
task: STD-S013
branch: fix/STD-S013-scan-snapshot
status: review
updated: 2026-12-12
completed:
  - scan-private 略過鎖定檔列出的快照檔與 vendor 目錄（.standard-allowlist 照常掃描）
  - Email 比對去掉開頭的引號，允許清單可以放行字串常值中的帳號
  - 新增 consumer/gitleaks.toml，同步為專案根目錄 .gitleaks.toml
remaining:
  - 各引用專案同步 0.8.1（LifeKeep 第一個）
verification:
  passed:
    - npm run check（規範內容檢查與 43 項測試，新增引號 Email 與快照略過測試）
    - LifeKeep 同步 0.8.1 後：check-standard 一致；scan-private 分支範圍 0 筆（原 5 筆）；gitleaks 分支範圍 no leaks found（原 1 筆）
  not_run:
    - GitHub 上 standard-guard 實跑（LifeKeep PR 推送後確認）
blockers: []
next_action: 本人審查後合併，LifeKeep 同步 0.8.1 再推送
---

# STD-S013：掃描不再把工程規範快照判為專案個資

LifeKeep 導入 0.8.0 時，`scan-private --staged` 命中 5 筆、gitleaks 命中 1 筆，全部來自同步進來的規範檔：

- `docs/engineering.md`、vendor 目錄內的文件與測試含範例測試帳號（`operator@test.com` 等）。
- 測試檔內的帳號寫在字串常值 `'operator@test.com\n'` 中，比對結果包含開頭的引號，即使加入允許清單也放行不了。
- vendor 目錄的 `standard.json` 是檔案 SHA-256 清單，gitleaks 判為 generic-api-key。

快照內容由 `check-standard.mjs` 以雜湊驗證與規範 Repo 一致（CI 先跑這一步），規範 Repo 本身也已掃描，因此略過不會漏掉專案自己的資料。`.standard-allowlist` 雖列在鎖定檔中，但它是專案自己維護的內容，照常掃描。
