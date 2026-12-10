# AgentCraft 共用工程規範

AgentCraft 各專案共用的工程規範與檢查工具。給專案負責人、PM、工程師與 AI Agent 使用，讓不同 Repo、不同 Agent 用同一套規則寫文件、開分支、提 PR 與驗收。

## 為什麼做這個

- 多個 AI Agent（Claude、Codex、Gemini、Copilot）同時在多個 Repo 工作，每個工具各有入口檔；各寫一套，規則很快就不一致。
- 規範若只寫在某個專案裡，其他專案無法確認自己用的是哪一版、有沒有被私下修改。
- 這個 Repo 是規範的唯一維護來源：內容有版本號與雜湊，各專案保存一份快照，並用檢查指令確認快照沒有偏離。

## 主要內容

- 核心工程規範：文件語言、任務編號、分支、Commit 與五段式 PR 規則（`docs/engineering.md`、`.github/pull_request_template.md`）。
- 架構與程式原則：分層、模組邊界、設計模式、技術方向，以及六種語言的補充指南（`docs/architecture/`、`docs/coding/`）。
- 品質與審查：品質關卡、架構測試、審查清單、技術債與 API 契約（OpenAPI 3.1）（`docs/quality/`）。
- 跨專案管理：資料權威來源、九種狀態、角色與里程碑（`docs/quality/portfolio-management.md`）。
- 介面設計：共用中性色、狀態色、字級、間距與無障礙底線（`docs/design/interface-design.md`）。
- 本機埠號與環境檔：預設埠號表、環境檔優先順序與可執行範例（`docs/deployment/local-port-environment.md`、`examples/local-port/`）。
- 版本標記規劃：發布與 Tag 流程的規劃文件，尚未實作（`docs/deployment/automatic-tags.md`）。
- 引用工具：把規範同步到其他專案，並在該專案核對一致性（`scripts/sync-consumer.mjs`、`consumer/check-standard.mjs`）。

## 技術與工具

- Markdown：規範本文。
- Node.js 22 以上：檢查與同步腳本，只用內建模組（`node:test`、`node:crypto` 等），沒有第三方套件。
- PHP 8.4：PHP 架構邊界檢查工具。
- GitHub Actions：PR 與推送時自動執行檢查。
- SHA-256：記錄每個受管檔案的內容雜湊。

## 設計重點

- **版本清單＋內容雜湊**：每個受管檔案的 SHA-256 都登記在版本清單；內容改了卻沒更新清單，檢查就失敗，避免「版本號相同、內容不同」。雜湊只用來發現不一致，不是數位簽章（`standard.json`、`scripts/check.mjs`）。
- **引用專案保存快照與鎖定檔**：同步時把規範複製到引用專案的 `workspace-packages/engineering-standard/`，並寫入 `engineering-standard.lock.json`；引用專案的 CI 不需要存取這個私人 Repo（`scripts/sync-consumer.mjs`、`consumer/check-standard.mjs`）。
- **先全部檢查、再寫入**：引用專案的既有內容若已偏離舊版雜湊，或路徑含符號連結，同步會在寫入任何檔案前整批拒絕，不覆蓋別人的修改（`scripts/sync-consumer.mjs`、`tests/consumer.test.mjs`）。
- **PR 格式可自動檢查**：檢查標題格式、五段順序、使用者故事開頭、未填寫的占位文字與任務編號一致（`scripts/policy.mjs`、`tests/policy.test.mjs`）。
- **一份規範、多個 Agent 入口**：`CLAUDE.md`、`GEMINI.md`、`.github/copilot-instructions.md` 內容相同，都只指向 `AGENTS.md` 與核心規範，不各自複製規則。
- **只解析、不執行的架構檢查**：PHP 工具以 token 解析檢查分層邊界與循環依賴，不載入受檢查的程式（`quality/php-architecture.php`、`tests/architecture.test.mjs`）。

## 使用方式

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
# 到引用專案目錄執行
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

## 檢查

- `npm run check`：核對版本清單內所有檔案的雜湊，再執行全部測試（`node --test`）。需要 Node.js 22 以上與 PHP 8.4。
- `npm test`：只執行測試。
- CI：`.github/workflows/check.yml` 在 PR，以及推送到 `feat/**`、`fix/**`、`docs/**`、`chore/**`、`develop` 時執行 `npm run check`。

## 狀態與限制

- 目前版本 0.5.1，待本人審查；0.2.0 起各版本都還沒發布，Repo 內沒有任何 Tag（`CHANGELOG.md`）。
- 雜湊只能發現內容不一致，不能證明來源可信，也不是完整的資安檢查。
- PR 檢查只看格式；測試證據是否真實，仍需人工與 CI 確認。
- 架構靜態檢查目前只有 PHP；其他語言的工具尚未導入。
- 自動版本標記只有規劃文件，還沒有對應的 workflow。
- 私人 Repo 的分支保護受帳號方案限制，未啟用（`docs/ai/STD-S003.md`）。
- 升版不會自動套用到引用專案；各專案要自行同步並驗證。

## 開發方式

本專案以 AI Agent 協作開發，每次變更經本人審查內容與檢查結果後才合併。詳細紀錄見 [開發紀錄](docs/development-log.md)、[進度](docs/progress.md) 與 [docs/ai/](docs/ai/) 的任務紀錄。
