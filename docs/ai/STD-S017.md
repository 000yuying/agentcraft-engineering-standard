---
task: STD-S017
branch: feat/STD-S017-readme
status: review
updated: 2026-12-13
completed:
  - README 的版本號改為指向 standard.json，不再寫死 0.6.0
  - README 改寫私人 Repo 相關敘述（Repo 已公開；分支保護是否啟用由本人決定）
  - README 本機埠號範例補上 8160／8161 CookMotion、8170 LifeKeep、新專案 8180 起
  - README 新增 scripts/agent-usage.mjs 使用說明
  - 版本 0.8.4，standard.json 更新版本與雜湊
remaining:
  - 引用專案同步 0.8.4（只影響 README 快照，可隨下次同步帶入）
  - package.json 的 version 仍為 0.8.0，與 standard.json 不一致，未在本任務處理
verification:
  - npm run check
  - git diff --check
---

# STD-S017：README 跟上現況

README 多處仍寫 0.6.0 版、私人 Repo 與「沒有正式占用 8160」，且沒提到 `scripts/agent-usage.mjs`。本任務只修 README：版本號統一指向 `standard.json`，私人 Repo 敘述改為已公開並保留分支保護未確認啟用的說明，埠號範例改指向正式埠號表，新增派工用量彙整的操作段落。規則、腳本與檢查行為不變。
