---
task: STD-S018
branch: feat/STD-S018-ui-guidelines
status: review
updated: 2026-12-15
completed:
  - 新增 docs/design/ui-components.md：12 點元件與圖示原則、技術架構對照表（原樣收錄）、引用範例、本 Repo 技術組合、UI 改版工單標準流程與 UI 盤點範本
  - docs/engineering.md「介面設計」節與 docs/design/interface-design.md 加入指向新文件的連結，既有規定未改
  - 逐項比對 interface-design.md 與新規範，衝突與適用疑義列於下方「待本人決定」
  - 版本升為 0.9.0（package.json 同步），CHANGELOG.md、docs/progress.md 已更新
  - standard.json 更新版本與全部異動檔案雜湊，並登記 ui-components.md 與本交接檔
remaining:
  - 待本人決定下列衝突項目
  - 各產品 AGENTS.md 引用本文件，須待本版審查合併並同步快照後由各產品工單處理
verification:
  passed:
    - npm run check（結果見下方「驗證結果」）
  not_run:
    - 未同步任何引用專案，未發布版本，未連外網
blockers: []
next_action: 本人回覆「待本人決定」各項後，另開任務調整 interface-design.md 或新規範，再同步引用專案
---

# STD-S018：UI 元件與圖示規範

## 內容

把本人 2026-12-15 制定的「UI 元件與圖示規範」寫入共用工程規範，各產品之後以一行引用方式共用，不再各自在 AGENTS.md 重複全文。

- 新增 `docs/design/ui-components.md`。
- `docs/engineering.md`「介面設計」節與 `docs/design/interface-design.md` 開頭加入連結。
- 只改文件與版本相關檔案，沒有改程式、沒有安裝套件。

## 待本人決定

> 2026-12-15 本人已全部決定（第 1 項改用思源黑體），結論見 [STD-S019](STD-S019.md) 與介面設計規範「已確認決定（2026-12-15）」。

以下為 `interface-design.md`（含 2026-12-07 已確認決定）與新規範的衝突或適用疑義。既有規定一律未改，等本人決定。

1. **主字體**：既有規定網頁與桌面產品統一台北黑體，設計流程也寫「主字體固定台北黑體」；新規範寫字型自帶 Inter、JetBrains Mono，中文使用系統字或 Noto Sans TC。須決定拉丁字母、數字與中文各用哪套字型、是否仍以台北黑體為主。
2. **等寬字型**：既有 `--ac-font-family-mono` 為系統等寬字型堆疊；新規範指定自帶 JetBrains Mono。
3. **字重**：既有只用 300／400／700，不用 500／600；Inter 與 JetBrains Mono 為可變字重，須決定是否沿用此限制。
4. **字型來源與授權**：既有要求台北黑體隨附授權檔並記錄 SHA-256；新規範的 Inter 等 OFL 字型是否適用同一做法。
5. **圓角基準**：既有按鈕與卡片 8px、對話框 12px；新規範要求避免大圓角，但未給數值，須決定是否調降或維持。shadcn/ui、Filament 預設圓角也與此不同。
6. **陰影基準**：既有保留 `--ac-shadow-sm`（卡片）與 `--ac-shadow-lg`（對話框、下拉選單）兩層；新規範要求避免過多陰影，須決定管理後台是否取消卡片陰影。
7. **版面方向**：2026-12-07 已確認「側欄＋頂列＋摘要卡＋資料表」；新規範要求避免所有內容都用卡片並依工作流程選呈現方式。須決定摘要卡的保留範圍。
8. **元件狀態表現**：既有由本規範統一載入、空資料、錯誤、停用、焦點（2px 外框、間隔 2px）與按鈕三級；新規範要求優先採用套件標準實作。須決定套件預設狀態與焦點樣式是否需覆寫為既有規格，或以套件為準。
9. **共用元件庫**：既有「不建立共用元件庫或 npm 套件」；新規範要求共用元件集中管理並採用 shadcn/ui 等套件。須決定「共用」限於各產品 Repo 內，還是可抽出跨產品套件。
10. **設計變數對應**：既有禁止元件內直接寫色碼與魔術數字；shadcn/ui、Filament 自帶一組主題變數。須決定是否一律映射到 `--ac-*`，以及 Filament 無法覆寫的元件如何記錄差異。
11. **圖示庫與適用範圍**：新規範對照表 Filament 用 Heroicons、其餘用 Lucide，未涵蓋 MiniMarket（Compose Android）與 Portal（靜態網頁）。須決定這兩者適用或豁免，以及 Office 與 Livewire 產品同站混用 Heroicons 與 Lucide 的界線。
12. **文字符號表達狀態**：既有範例「✓ 已儲存」以文字符號輔助狀態；新規範禁止文字符號模擬 Icon。須決定範例改為圖示加文字。
13. **新增套件核准**：新規範新增套件需本人核准；shadcn/ui 以複製元件原始碼方式引入、Radix UI 為套件依賴，須決定是否一次核准整組，或逐項核准。
14. **既有畫面範圍**：既有規定「新畫面與本次修改到的畫面須符合，其餘列技術債」；新規範的 UI 改版工單要求盤點整個產品。須決定盤點與遷移是否取代此漸進原則。
15. **規範優先順序**：2026-12-07 已確認決定與 2026-12-15 新規範衝突時，以何者為準。

## 驗證結果

`npm run check` 通過：輸出「工程規範 0.9.0：內容與格式檢查通過。」，測試 43 項、pass 43、fail 0。`standard.json` 雜湊以與 `scripts/check.mjs` 相同的 SHA-256 算法（Node 內建 crypto，對檔案位元組計算）重新計算。

