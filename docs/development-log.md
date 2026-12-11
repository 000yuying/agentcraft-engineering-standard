# 開發紀錄

本檔保存 STD-S009 改寫前的 README 原文，內容包含各任務編號的操作說明與限制，未刪減。目前的專案說明見 [README](../README.md)；各任務細節見 [docs/ai/](ai/) 與 [進度](progress.md)。

原文連結已改為相對本檔位置，文字內容未修改。

## STD-S009 前的 README 原文

### AgentCraft 共用工程規範
狀態：STD-S001 獨立維護來源；版本：0.5.0（待人工審查，尚未發布）。既有 0.1.0 規範與 PR 檢查保留。

這份套件讓 PM、工程師與不同 AI Agent 使用相同規範。內容包含繁體中文寫作、任務與版控規則、五段式 PR 及發布原則。它沒有第三方套件依賴，可獨立放到 engineering-standard 工作目錄執行。

### 操作
需要 Node.js 22 以上與 PHP 8.4（本輪已驗證版本）。在本套件目錄執行 `npm run check`，檢查內容雜湊、規範必要項目、PR 規則與測試。雜湊用於發現內容不一致，不是數位簽章或完整資安保證。

審查 PR 草稿可使用：

```sh
node scripts/check.mjs --pr-body /path/to/pr-body.md --pr-title 'feat(PORTAL-S009): 支援網站目錄參數'
```

PR 內文是檔案內容，不解析為 shell 指令。檢查五段順序、第一段使用者故事、實際填寫內容與標題格式；是否有真實測試證據仍需人工與 CI 確認。

### 使用方式
核心文件為 docs/engineering.md；範本為 .github/pull_request_template.md；各工具入口統一指向 AGENTS.md。不要將版本化快照直接修改成不同規範。先修改來源套件、檢查、更新 standard.json 雜湊與版本，再經 PR 更新引用專案的快照與鎖定檔。

本 Repo 為維護來源。引用專案保留 workspace-packages/engineering-standard 版本快照與 engineering-standard.lock.json，不依賴相鄰目錄，也不需要在 CI 存取私人來源 Repo。

在本 Repo 執行 `node scripts/sync-consumer.mjs --target ../office` 可同步規範、PR 範本、專案內套件與校驗器，再於引用專案執行 `node scripts/check-standard.mjs`。預期輸出版本一致；既有內容若偏離雜湊或路徑包含符號連結，會在寫入前拒絕。既有專案的校驗器若不同，先檢查差異並明確遷移，再執行同步。工具不覆寫各專案的 AGENTS.md；入口由各專案維護並指向本機規範。

升版先修改此來源，更新 standard.json，再同步快照與鎖定檔並檢查引用專案。雜湊可偵測差異，不取代 Git 來源審查。不要在引用專案直接改動版本快照。

### 文件
- [工程規範](engineering.md)
- [API 契約（OpenAPI）](quality/api-contract.md)
- [STD-S006 任務紀錄](ai/STD-S006.md)
- [介面設計](design/interface-design.md)
- [STD-S007 任務紀錄](ai/STD-S007.md)
- [本機埠號與環境檔](deployment/local-port-environment.md)
- [STD-S008 任務紀錄](ai/STD-S008.md)
- [版本標記規劃](deployment/automatic-tags.md)
- [本專案進度](progress.md)

### 架構與程式品質治理：STD-S004
本版先追求簡單、可驗證、可交接的工程紀律，不強制大型企業架構。依使用情境選擇分層與模式；工具只有實際執行才列為完成。

- [架構原則](architecture/architecture-principles.md)、[分層](architecture/layering-rules.md)、[模組邊界](architecture/module-boundaries.md)、[設計模式](architecture/design-patterns.md)。
- [程式原則](coding/coding-principles.md)與 docs/coding/language-guides/ 的六種語言補充。
- [品質關卡](quality/quality-gates.md)、[架構測試](quality/architecture-testing.md)、[審查清單](quality/code-review-checklist.md)、[技術債](quality/technical-debt.md)。

實作工具為 quality/php-architecture.php；正負向測試包含於 npm run check。Office 為第一個標準實作與結果使用者；其他語言工具尚未全面導入。0.2.0 是待審快照，不是已發布版本。

最新正式選型集中於 [技術方向](architecture/technology-baseline.md)；例如 MiniMarket 改 Spring Boot，但 Ktor 驗證保留為歷史，不把新框架自動標為已安裝。

STD-S005：新增[跨專案管理治理](quality/portfolio-management.md)，定義權威來源、九狀態、角色、里程碑及分層閱讀；0.2.1 為待審快照，不宣稱已發布或人工核准。

STD-S008：本機主要入口使用 `APP_PORT`，前後端分離另使用 `API_PORT`；環境變數優先於本機檔，網址與安全來源統一推算。0.5.0 為待審版，本次只修改共用套件，各產品另行導入。可執行範例位於 `examples/local-port/`（需 Node.js 22.9 以上），從該目錄執行 `node --env-file=.env.example --env-file-if-exists=.env config.mjs`；複製 `.env.example` 為 `.env` 並修改埠號後重跑，即可查看衍生值，缺少 `.env` 仍可執行。

## STD-S009 第一版 README（專案說明版）原文

以下保存 STD-S009 第二次修改、改寫為「使用說明（新手友善版）」前的 README 全文，內容未刪改；標題降兩級，相對連結原以 Repo 根目錄為基準，已改為相對本檔位置。

### AgentCraft 共用工程規範

AgentCraft 各專案共用的工程規範與檢查工具。給專案負責人、PM、工程師與 AI Agent 使用，讓不同 Repo、不同 Agent 用同一套規則寫文件、開分支、提 PR 與驗收。

#### 為什麼做這個

- 多個 AI Agent（Claude、Codex、Gemini、Copilot）同時在多個 Repo 工作，每個工具各有入口檔；各寫一套，規則很快就不一致。
- 規範若只寫在某個專案裡，其他專案無法確認自己用的是哪一版、有沒有被私下修改。
- 這個 Repo 是規範的唯一維護來源：內容有版本號與雜湊，各專案保存一份快照，並用檢查指令確認快照沒有偏離。

#### 主要內容

- 核心工程規範：文件語言、任務編號、分支、Commit 與五段式 PR 規則（`docs/engineering.md`、`.github/pull_request_template.md`）。
- 架構與程式原則：分層、模組邊界、設計模式、技術方向，以及六種語言的補充指南（`docs/architecture/`、`docs/coding/`）。
- 品質與審查：品質關卡、架構測試、審查清單、技術債與 API 契約（OpenAPI 3.1）（`docs/quality/`）。
- 跨專案管理：資料權威來源、九種狀態、角色與里程碑（`docs/quality/portfolio-management.md`）。
- 介面設計：共用中性色、狀態色、字級、間距與無障礙底線（`docs/design/interface-design.md`）。
- 本機埠號與環境檔：預設埠號表、環境檔優先順序與可執行範例（`docs/deployment/local-port-environment.md`、`examples/local-port/`）。
- 版本標記規劃：發布與 Tag 流程的規劃文件，尚未實作（`docs/deployment/automatic-tags.md`）。
- 引用工具：把規範同步到其他專案，並在該專案核對一致性（`scripts/sync-consumer.mjs`、`consumer/check-standard.mjs`）。

#### 技術與工具

- Markdown：規範本文。
- Node.js 22 以上：檢查與同步腳本，只用內建模組（`node:test`、`node:crypto` 等），沒有第三方套件。
- PHP 8.4：PHP 架構邊界檢查工具。
- GitHub Actions：PR 與推送時自動執行檢查。
- SHA-256：記錄每個受管檔案的內容雜湊。

#### 設計重點

- **版本清單＋內容雜湊**：每個受管檔案的 SHA-256 都登記在版本清單；內容改了卻沒更新清單，檢查就失敗，避免「版本號相同、內容不同」。雜湊只用來發現不一致，不是數位簽章（`standard.json`、`scripts/check.mjs`）。
- **引用專案保存快照與鎖定檔**：同步時把規範複製到引用專案的 `workspace-packages/engineering-standard/`，並寫入 `engineering-standard.lock.json`；引用專案的 CI 不需要存取這個私人 Repo（`scripts/sync-consumer.mjs`、`consumer/check-standard.mjs`）。
- **先全部檢查、再寫入**：引用專案的既有內容若已偏離舊版雜湊，或路徑含符號連結，同步會在寫入任何檔案前整批拒絕，不覆蓋別人的修改（`scripts/sync-consumer.mjs`、`tests/consumer.test.mjs`）。
- **PR 格式可自動檢查**：檢查標題格式、五段順序、使用者故事開頭、未填寫的占位文字與任務編號一致（`scripts/policy.mjs`、`tests/policy.test.mjs`）。
- **一份規範、多個 Agent 入口**：`CLAUDE.md`、`GEMINI.md`、`.github/copilot-instructions.md` 內容相同，都只指向 `AGENTS.md` 與核心規範，不各自複製規則。
- **只解析、不執行的架構檢查**：PHP 工具以 token 解析檢查分層邊界與循環依賴，不載入受檢查的程式（`quality/php-architecture.php`、`tests/architecture.test.mjs`）。

#### 使用方式

在本 Repo 檢查規範與測試：

```sh
npm run check
```

審查 PR 草稿（PR 內文只當作檔案讀取，不會當成 shell 指令執行）：

```sh
node scripts/check.mjs --pr-body <PR 內文檔案> --pr-title 'feat(PORTAL-S009): 支援網站目錄參數'
```

同步規範到引用專案，再到該專案核對：

```sh
node scripts/sync-consumer.mjs --target ../<專案>
### 到引用專案目錄執行
node scripts/check-standard.mjs
```

預期輸出兩邊版本一致。既有校驗器若不同，先檢查差異再明確遷移。同步工具不覆寫各專案自己的 `AGENTS.md`。

修改規範的順序：

1. 在本 Repo 修改規範。
2. 更新 `standard.json` 的雜湊與版本，執行 `npm run check`。
3. 經 PR 合併後，再同步到各引用專案，更新快照與鎖定檔。
4. 不要在引用專案直接修改快照。

本機埠號範例（需要 Node.js 22.9 以上），在 `examples/local-port/` 執行：

```sh
node --env-file=.env.example --env-file-if-exists=.env config.mjs
```

#### 檢查

- `npm run check`：核對版本清單內所有檔案的雜湊，再執行全部測試（`node --test`）。需要 Node.js 22 以上與 PHP 8.4。
- `npm test`：只執行測試。
- CI：`.github/workflows/check.yml` 在 PR，以及推送到 `feat/**`、`fix/**`、`docs/**`、`chore/**`、`develop` 時執行 `npm run check`。

#### 狀態與限制

- 目前版本 0.5.1，待本人審查；0.2.0 起各版本都還沒發布，Repo 內沒有任何 Tag（`CHANGELOG.md`）。
- 雜湊只能發現內容不一致，不能證明來源可信，也不是完整的資安檢查。
- PR 檢查只看格式；測試證據是否真實，仍需人工與 CI 確認。
- 架構靜態檢查目前只有 PHP；其他語言的工具尚未導入。
- 自動版本標記只有規劃文件，還沒有對應的 workflow。
- 私人 Repo 的分支保護受帳號方案限制，未啟用（`docs/ai/STD-S003.md`）。
- 升版不會自動套用到引用專案；各專案要自行同步並驗證。

#### 開發方式

本專案以 AI Agent 協作開發，每次變更經本人審查內容與檢查結果後才合併。詳細紀錄見 [開發紀錄](development-log.md)、[進度](progress.md) 與 [docs/ai/](ai/) 的任務紀錄。
