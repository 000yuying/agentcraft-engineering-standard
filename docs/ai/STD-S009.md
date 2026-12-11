# STD-S009：README 改寫為專案說明

目的：原 README 是給 Agent 看的任務操作紀錄（例如「架構與程式品質治理：STD-S004」），看不出專案目的。改寫成技術主管看得懂的說明：這是什麼、為什麼要有、解決什麼問題、怎麼用。

分支：`docs/STD-S009-readme`，起點 `origin/develop`（`b6a907c`）；開始時工作目錄乾淨。本任務只修改本 Repo。

## 修改

- `README.md`：改為「一句話說明、為什麼做這個、主要內容、技術與工具、設計重點、使用方式、檢查、狀態與限制、開發方式」九段。保留原 README 中正確的指令：`npm run check`、PR 草稿檢查、`sync-consumer.mjs --target`、`check-standard.mjs` 與本機埠號範例。同步目標改用 `../<專案>` 標示。
- `docs/development-log.md`：新增，保存改寫前 README 原文，未刪減；只把標題降一級、相對連結改為相對 `docs/` 的位置。
- `standard.json`：更新 README、`docs/progress.md`、`package.json` 的雜湊；新增 `docs/development-log.md` 與本檔的雜湊（README 連到開發紀錄，納入清單後引用專案的快照連結才不會斷）。
- `package.json`、`standard.json`：版本 0.5.0 → 0.5.1。
- `CHANGELOG.md`、`docs/progress.md`：新增 STD-S009 紀錄。
- 未修改規範本文、程式、測試、PR 範本或工作流程。

## 版本與雜湊處理（說明）

README 列在 `standard.json` 雜湊清單內，內容改變後 `npm run check` 會失敗，所以必須更新雜湊。依 `docs/deployment/automatic-tags.md` 的版本規則，0.x 階段「純修正增加修訂版本」；這次只改說明文件、不改規範要求，因此升為 0.5.1，而不是 0.6.0。若本人判斷文件改寫不需升版，可改回 0.5.0，只保留雜湊更新（見「待本人決定」）。

## 驗證結果

執行環境：Node.js v25.8.2、PHP 8.4.21；未安裝新套件。日期：2026-12-10。

- 改寫前基準：`npm run check` 通過，25 項測試全數通過。
- `npm run check`（改寫後）：輸出「工程規範 0.5.1：內容與格式檢查通過。」；25 項測試通過，0 失敗／取消／略過／待辦。
- `git diff --check`：結束碼 0。
- 開發紀錄保真：把 `docs/development-log.md` 原文段落還原標題層級與連結後，與 `git show HEAD:README.md` 比對，`diff` 無差異。
- 連結檢查：README、開發紀錄與進度中的相對連結逐一確認檔案存在，無斷連結。
- 同步試跑：在暫存空目錄執行 `node scripts/sync-consumer.mjs --target <暫存目錄>`，輸出已同步 0.5.1；在該目錄執行 `node scripts/check-standard.mjs`，輸出「工程規範引用 0.5.1：一致。」，開發紀錄與本檔都已複製。暫存目錄不在 Repo 內。
- 關鍵字搜尋 `/Users/`、密碼、Token 與禁用形容詞：只命中說明文字中的「token 解析」與本檔的掃描說明，無帳密或本機絕對路徑。

## 限制

- 未同步到任何引用專案；各專案目前鎖定版本不變，是否同步 0.5.1 另行處理。
- README 所列技術說法都對應 Repo 內檔案；分支保護狀態沿用 `docs/ai/STD-S003.md` 的紀錄，本輪未重新查詢 GitHub。
- 未執行專用敏感資訊掃描工具；以人工檢視與關鍵字搜尋確認無帳密、Token 與本機絕對路徑。
- 未建立 Commit、未推送、未開 PR。

## 待本人決定

- 版本號採 0.5.1 或維持 0.5.0（只更新雜湊）。
- 是否把 `docs/development-log.md` 與本檔留在版本清單（目前已納入，會隨同步複製到引用專案）。

## 第二次修改：README 改為「使用說明（新手友善版）」（2026-12-11）

依本人 2026-12-11 的 README 新寫法，把第一版專案說明再改為由淺到深的使用說明：開頭與重要原則、為什麼做這個、第一次使用、常見情境（查規則、PR 格式檢查、修改規則、同步到其他專案、本機埠號範例，各附會被擋下的情況）、狀態與限制、技術組成與設計重點、驗證與測試、開發方式。

- 修改：`README.md`；`docs/development-log.md` 追加第一版專案說明 README 全文（標題降兩級、連結改為相對本檔）；本檔與 `docs/progress.md` 新增紀錄；`standard.json` 更新上述四個檔案的雜湊。版本維持 0.5.1，不再升版。規範本文、程式、測試未修改。
- 查證：成功訊息對照 `scripts/check.mjs`（`工程規範 <版本>：內容與格式檢查通過。`）、`scripts/sync-consumer.mjs`（`已同步工程規範 <版本> 的專案內快照。`、`既有內容不同，拒絕覆蓋`、符號連結與越界拒絕）、`consumer/check-standard.mjs`（`工程規範引用 <版本>：一致。`）；PR 擋下條件逐條對照 `scripts/policy.mjs`；本機埠號範例輸出對照 `examples/local-port/config.mjs` 與 `.env.example`（8160／8161）。

| 指令（2026-12-11 實際執行） | 結果 |
| --- | --- |
| `npm run check` | 輸出「工程規範 0.5.1：內容與格式檢查通過。」；25 項測試通過，0 失敗 |
| `git diff --check` | 退出碼 0 |
| `examples/local-port` 範例指令 | 印出含 `"appPort":8160`、`"apiPort":8161` 的 JSON；沒有 `.env` 時 Node 先提示 `.env not found. Continuing without it.`，已寫入 README |
| README 與開發紀錄相對連結 | 以腳本逐一確認檔案存在，無斷連結 |

未同步到任何引用專案；未提交、未推送。
