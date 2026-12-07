# AgentCraft 共用工程規範
狀態：STD-S001 獨立維護來源；版本：0.1.2（待人工審查，尚未發布）。既有 0.1.0 規範與 PR 檢查保留。

這份套件讓 PM、工程師與不同 AI Agent 使用相同規範。內容包含繁體中文寫作、任務與版控規則、五段式 PR 及發布原則。它沒有第三方套件依賴，可獨立放到 engineering-standard 工作目錄執行。

## 操作
需要 Node.js 22 以上。在本套件目錄執行 `npm run check`，檢查內容雜湊、規範必要項目、PR 規則與測試。雜湊用於發現內容不一致，不是數位簽章或完整資安保證。

審查 PR 草稿可使用：

```sh
node scripts/check.mjs --pr-body /path/to/pr-body.md --pr-title 'feat(PORTAL-S009): 支援網站目錄參數'
```

PR 內文是檔案內容，不解析為 shell 指令。檢查五段順序、第一段使用者故事、實際填寫內容與標題格式；是否有真實測試證據仍需人工與 CI 確認。

## 使用方式
核心文件為 docs/engineering.md；範本為 .github/pull_request_template.md；各工具入口統一指向 AGENTS.md。不要將版本化快照直接修改成不同規範。先修改來源套件、檢查、更新 standard.json 雜湊與版本，再經 PR 更新引用專案的快照與鎖定檔。

本 Repo 為維護來源。引用專案保留 workspace-packages/engineering-standard 版本快照與 engineering-standard.lock.json，不依賴相鄰目錄，也不需要在 CI 存取私人來源 Repo。

在本 Repo 執行 `node scripts/sync-consumer.mjs --target ../office` 可同步規範、PR 範本、專案內套件與校驗器，再於引用專案執行 `node scripts/check-standard.mjs`。預期輸出版本一致；既有內容若偏離雜湊或路徑包含符號連結，會在寫入前拒絕。既有專案的校驗器若不同，先檢查差異並明確遷移，再執行同步。工具不覆寫各專案的 AGENTS.md；入口由各專案維護並指向本機規範。

升版先修改此來源，更新 standard.json，再同步快照與鎖定檔並檢查引用專案。雜湊可偵測差異，不取代 Git 來源審查。不要在引用專案直接改動版本快照。

## 文件
- [工程規範](docs/engineering.md)
- [版本標記規劃](docs/deployment/automatic-tags.md)
- [本專案進度](docs/progress.md)
