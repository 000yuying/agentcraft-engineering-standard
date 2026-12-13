---
task: STD-S016
branch: feat/STD-S016-redact-local-path
status: review
updated: 2026-12-13
completed:
  - STD-S008 交接紀錄的本機絕對路徑改為 `<工作區>` 範例符號
  - 版本 0.8.3，standard.json 更新版本與雜湊
remaining:
  - CookMotion、LifeKeep 同步 0.8.3（CM-S012、LK-S003）
verification:
  - git grep "/Users/" 只剩 STD-S009 掃描說明中的關鍵字本身
  - node scripts/check.mjs、npm run check
---

# STD-S016：移除交接紀錄中的本機路徑

本人 2026-12-13 評估 Repo 公開時，全歷史掃描發現 `docs/ai/STD-S008.md` 第 39 行寫有本機絕對路徑（含電腦使用者名稱），並經規範快照帶進 CookMotion 與 LifeKeep。改為 `<工作區>` 範例符號。舊 commit 中的同一行只露出使用者名稱，風險低，依本人決定不改寫歷史。規則、腳本與檢查行為不變。
