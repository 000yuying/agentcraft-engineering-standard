---
task: STD-S021
branch: docs/STD-S021-commit-squash
status: review
updated: 2026-12-24
completed:
  - 工程規範新增「Commit 整理與合併方式」，審查清單新增對應檢查項目
  - 明定 PR 以一個動作流程為單位，附三個判斷問題
  - 版本升為 0.12.0；CHANGELOG、progress、standard.json 雜湊同步
remaining:
  - 本人到各 Repo 將 Squash 預設訊息改為 PR 標題與說明
  - 各產品同步快照（隨下一個相關 PR）
verification:
  passed:
    - npm run check
  not_run:
    - 未同步任何引用專案，未發布版本
blockers: []
next_action: 本人審查 PR
---

# STD-S021：Commit 整理與合併方式

## 背景

本人 2026-12-24 指出 Commit 切得太細。盤點 9 個專案 12 月進到 develop 的 674 個 Commit：

- 247 個是合併紀錄。
- 419 個一般 Commit 中，212 個是同一張工單的後續 Commit，81 個只改文件，71 個只改 10 行以內（後三項會重疊）。

各專案每個 PR 的 Commit 中位數為 1 到 2.5 個，所以問題主要在補文件、小修正與同步紀錄，不是功能切得太細。

## 決定

本人 2026-12-24 同意：推送前整理 Commit；一般 PR 使用 Squash and merge；大型或高風險 PR 可保留多個整理好的 Commit。過去的紀錄不改寫。

同日本人指出以功能為單位的 PR 偏大，同意微調定義：一個 PR 是一個動作流程。已開啟的大型整合 PR 不重新拆分，合併時保留合併紀錄。

原定寫入 STD-S020 的 PR #20，但該 PR 已先合併，因此另開本任務。
