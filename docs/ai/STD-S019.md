---
task: STD-S019
branch: docs/STD-S019-ui-decisions
status: review
updated: 2026-12-15
completed:
  - 依本人 2026-12-15 決定，把 STD-S018 列出的 15 項衝突結論寫入 interface-design.md、ui-components.md 與 engineering.md
  - 版本升為 0.10.0；CHANGELOG、progress、standard.json 雜湊同步
remaining:
  - 各產品同步快照到 0.10.0（另開產品工單）
  - 各產品自帶思源黑體與調整字重、陰影、摘要卡（列入各產品 UI 遷移批次，新增字型套件須本人核准）
verification:
  passed:
    - npm run check
  not_run:
    - 未同步任何引用專案，未發布版本
blockers: []
next_action: 本人審查 PR；合併後同步四個產品快照
---

# STD-S019：UI 規範衝突的決定寫入規範

本人 2026-12-15 接受 STD-S018「待本人決定」15 項的建議，第 1 項中文字型改為思源黑體（Noto Sans TC），不再使用台北黑體。

## 決定摘要

見 [介面設計規範「已確認決定（2026-12-15）」](../design/interface-design.md#已確認決定2026-12-15)。

## 變更

- `docs/design/interface-design.md`：字型（Inter 加思源黑體、JetBrains Mono 適用範圍）、字型授權、字重 400 到 700、圓角上限、管理後台卡片不加陰影、元件狀態以元件庫行為為準、主題變數對應、共用元件範圍、改版範圍、狀態表示範例；新增「已確認決定（2026-12-15）」；2026-12-07 決定加註後續修改。
- `docs/design/ui-components.md`：移除「待本人決定」說法，補入共用元件範圍、整組核准、字型、圖示庫適用範圍與分批遷移。
- `docs/engineering.md`：介面設計節改為 Inter 加思源黑體，並指向新決定。
- `docs/ai/STD-S018.md`：標註已決定。

## 對產品的影響

產品現有字型設定寫的是 `"Inter", "Taipei Sans TC", "Noto Sans TC", ...`，但都沒有自帶中文字型，實際顯示為系統字。同步本版後，各產品在 UI 遷移批次中加入思源黑體（例如 `@fontsource-variable/noto-sans-tc`，OFL 1.1，須本人核准），並移除字型設定中的台北黑體。
