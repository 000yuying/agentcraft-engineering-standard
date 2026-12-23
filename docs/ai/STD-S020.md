---
task: STD-S020
branch: docs/STD-S020-pr-scope
status: review
updated: 2026-12-23
completed:
  - 工程規範新增「PR 範圍與數量」，審查清單新增對應檢查項目
  - 版本升為 0.11.0；CHANGELOG、progress、standard.json 雜湊同步
remaining:
  - 各產品同步快照到 0.11.0（併入各產品下一個功能 PR，不為此單獨開 PR）
verification:
  passed:
    - npm run check
  not_run:
    - 未同步任何引用專案，未發布版本
blockers: []
next_action: 本人審查 PR
---

# STD-S020：PR 範圍與數量

## 背景

2026-12-21 至 12-23 一張工單開一個 PR，前後端也分開，同時待審的 PR 最多到 58 個。結果是：

- PocketPOS 每合併一個 PR，其他 PR 就再次衝突，最後 6 個合成一個整合 PR。
- 只有後端的 PR 沒有畫面，本人不容易驗收，也分不清「審查過」與「驗收過」。
- 重複審查與檢查用掉額度。

既有的「PR 積壓」規則已要求超過 5 個就暫停，但沒有被遵守，因此補上 PR 範圍的定義與派工前的檢查。

## 決定

本人 2026-12-23 同意寫入規範：一個 PR 是一個可操作的完整功能，附驗收方式，驗收後才合併；同一產品最多同時開 3 個。
