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
