---
task: STD-S011
branch: feat/STD-S011-knowledge-handoff
status: review
updated: 2026-12-12
completed:
  - 跨專案規則由 AI 記憶搬進 docs/engineering.md
  - 新增任務交接格式（本文件開頭即為範例）
  - known-issues 補上 7 項跨專案的坑
remaining:
  - 產品專屬的記憶搬到各 Repo（見下方對照表「後續」欄）
  - 規劃 AI 記憶改為只留指向 Repo 的連結（合併後執行）
verification:
  passed:
    - npm run check
    - scan-private 搭配私人比對清單掃描本分支變更
    - gitleaks 掃描本分支
  not_run:
    - 引用專案同步 0.7.0（之後每個專案各開 PR）
blockers:
  - 依賴 STD-S010（PR #10）先合併
next_action: 本人審查規則內容後合併；接著做 PORTAL-S027（工作空間入口與 bootstrap／doctor／status／resume）
---

# STD-S011 知識搬家與任務交接格式

用途：讓換電腦、換 AI 工具或開新 Session 時，不必依賴舊電腦的 AI 記憶或聊天紀錄，也能接續工作。

## 記憶對照表

規劃 AI（Claude）本機記憶共 14 份，逐一分類如下。私人值（網域、帳號、密碼）不寫進任何 Repo。

| 記憶內容 | 去處 | 狀態 |
| --- | --- | --- |
| 文件不得含個人資料 | 本規範「私密資料」 | 本任務完成 |
| 範例值用佔位符 | 本規範「私密資料」 | 本任務完成 |
| 測試帳號慣例 | 本規範「私密資料」 | 本任務完成 |
| 不寫死專案數量 | 本規範「文件與交接」 | 本任務完成 |
| PR 照範本寫 | 本規範既有「PR 敘述五段式」＋ known-issues | 本任務完成 |
| 參考只借結構、換色先問 | 本規範「介面設計」 | 本任務完成 |
| 固定預覽埠 | 本規範「本機埠號與環境檔」；埠號表在 infrastructure 的本機服務設定 | 本任務完成 |
| Claude 規劃派工、Codex 實作 | 本規範「多 AI 協作與派工」＋ known-issues | 本任務完成 |
| 網站文案語氣、不要行銷標語、訪客來自履歷 | Portal 的 docs/ | 後續：PORTAL-S027 |
| 網域決定（測試站／正式站） | Portal 決策紀錄，網域以佔位符表示；實際值只放本機與服務後台 | 後續：PORTAL-S027 |
| Office 的願景（跨 Repo 總覽） | Office 的 docs/ | 後續：Office 任務 |
| 最新進度與自主排程授權 | 進度改由各任務交接區塊；授權範圍寫進本規範「多 AI 協作與派工」 | 本任務完成 |
| 用繁體中文溝通 | 各 AI 工具的個人設定，不進 Repo | 不搬 |

## 原始紀錄的處理

Codex 的完整執行紀錄（`.codex-runs/`）與 Repo 外的舊交接檔不進 Git；有價值的結論已寫進 known-issues 或本規範，舊交接檔的進度改由各任務的交接區塊取代。
