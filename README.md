# AgentCraft 共用工程規範 使用說明

AgentCraft 共用工程規範是 AgentCraft 各專案共用的一套「做事規則」與檢查工具。
給專案負責人、PM、工程師與 AI Agent（會自己寫程式的 AI 助手）使用，讓大家在不同 Repo（每個產品的程式資料夾）用同一套規則寫文件、開分支、提 PR 與驗收。
這個 Repo 是規則的唯一維護來源，各專案只保存一份「快照」（某個版本的複本）。

它可以幫你：

- 查到寫文件、任務編號、分支、commit（一次版本紀錄）與 PR（請別人檢查並合併修改的申請）的共同規則。
- 查到架構、程式寫法、品質關卡、介面設計與本機埠號的共同原則。
- 把規則同步到其他專案，並確認那邊的快照沒有被改過。
- 在送出 PR 前，先自動檢查 PR 標題與內文格式。

> **重要原則：** 規則只在這個 Repo 修改，經本人審查合併後，才同步到其他專案。
> 同步工具發現對方專案的內容被改過時，會整批拒絕，**不會覆蓋**別人的修改。
> 檢查工具只讀取檔案、比對內容，不會執行受檢查的程式，也不會推送或發布任何東西。

---

## 為什麼做這個

多個 AI Agent（Claude、Codex、Gemini、Copilot）同時在多個 Repo 工作，每個工具都有自己的入口檔。
如果各寫一套，規則很快就互相矛盾。
規則若只放在某個專案裡，其他專案也無法確認自己用的是哪一版、有沒有被私下改過。
所以把規則集中在這裡：每份檔案都有版本號與內容指紋，各專案用檢查指令確認自己的快照沒有偏離。

---

## 一、第一次使用要怎麼設定？

開始前，請先確認電腦已經裝好：

| 工具 | 用途 |
| --- | --- |
| Node.js 22 以上 | 執行檢查與同步工具；只用 Node.js 內建功能，不需要安裝任何套件 |
| PHP 8.4 | 執行 PHP 架構邊界檢查的測試 |
| Git | 取得與管理規則的版本 |

### 1. 執行完整檢查

在本 Repo 資料夾執行：

```sh
npm run check
```

這個 Repo 沒有第三方套件，不需要先執行 `npm install`。
看到 `工程規範 <版本>：內容與格式檢查通過。`，接著測試結果的統計顯示 `fail 0`，就代表成功。
本文的 `<版本>` 一律指 `standard.json` 裡的 `version`，畫面上的版本號由檢查工具從該檔讀出，請以它為準。
如果看到 `規範內容與版本清單不一致：<檔名>`，代表那個檔案被改過、但版本清單還沒更新。

### 安全提醒

- 規則、範例與紀錄都會被複製到其他專案，**不能寫入帳號密碼、Token（登入憑證）、個資或本機資料夾路徑**。
- 內容指紋只能發現「內容不一致」，不能證明來源可信，也不是完整的資安檢查。

---

## 二、日常怎麼操作？（常見情境）

### 1. 查規則

先從 `AGENTS.md` 與核心規範開始，再依需要往下讀：

| 想知道什麼 | 看哪裡 |
| --- | --- |
| 文件語言、任務編號、分支、commit、PR 規則 | `docs/engineering.md`、`.github/pull_request_template.md` |
| 架構分層、模組邊界、設計模式、技術方向 | `docs/architecture/` |
| 程式寫法與各語言補充（Go、Kotlin、PHP、Python、Rust、TypeScript） | `docs/coding/` |
| 品質關卡、架構測試、審查清單、技術債、API 契約（OpenAPI 3.1，描述 API 格式的標準文件） | `docs/quality/` |
| 跨專案管理：資料以哪份為準、九種任務狀態、角色與里程碑 | `docs/quality/portfolio-management.md` |
| 介面設計：中性色、狀態色、字級、間距與無障礙底線 | `docs/design/interface-design.md` |
| 本機埠號（網址冒號後面的數字）與環境檔的規則 | `docs/deployment/local-port-environment.md` |
| 版本標記（Tag）與發布流程規劃（尚未實作） | `docs/deployment/automatic-tags.md` |

`CLAUDE.md`、`GEMINI.md`、`.github/copilot-instructions.md` 是不同 AI 工具的入口，內容相同，都只指向 `AGENTS.md`，不各自複製規則。

### 2. 送出 PR 前先檢查格式

把 PR 內文存成一個檔案，再執行：

```sh
node scripts/check.mjs --pr-body <PR 內文檔案> --pr-title 'feat(PORTAL-S009): 支援網站目錄參數'
```

看到 `工程規範 <版本>：內容與格式檢查通過。` 就代表格式正確。
PR 內文只會被當成文字讀取，不會被當成指令執行。

**會被擋下的情況：**

- 標題不是「類型(任務編號): 中文說明」的格式，例如類型不在 `feat`、`fix`、`docs`、`refactor`、`test`、`chore` 之中。
- 內文不是剛好五段、段落名稱或順序和範本不同。
- 第一段不是以「作為…，我希望…，以便…」的使用者故事開頭。
- 有段落空白，或還留著「待填」「待補」等占位文字。
- 最後一段「備註與相關連結」沒有寫到和標題相同的任務編號。

這個檢查只看格式；測試證據是不是真的，仍要靠人工與 CI（每次修改後自動跑的檢查）確認。

### 3. 修改規則

1. 在本 Repo 開新分支修改規則。
2. 更新 `standard.json` 中被修改檔案的內容指紋（SHA-256 雜湊）與版本號。
3. 執行 `npm run check`，確認通過。
4. 經 PR 由本人審查合併後，才同步到各專案。

**會被擋下的情況：** 只改內容、沒更新 `standard.json`，`npm run check` 就會失敗並指出是哪個檔案。

### 4. 把規則同步到其他專案

在本 Repo 執行（`<專案>` 換成目標專案的資料夾名稱）：

```sh
node scripts/sync-consumer.mjs --target ../<專案>
```

看到 `已同步工程規範 <版本> 的專案內快照。` 就代表同步完成。
規則會被複製到該專案的 `workspace-packages/engineering-standard/`，並寫入鎖定檔 `engineering-standard.lock.json`（記錄用的是哪一版）。

接著到目標專案的資料夾執行：

```sh
node scripts/check-standard.mjs
```

看到 `工程規範引用 <版本>：一致。` 就代表該專案的快照與鎖定檔一致（這裡的版本是該專案鎖定檔記錄的版本）。

**會被擋下的情況：**

- 目標專案的快照已被人改過（和舊版指紋不同）：整批拒絕，一個檔案都不寫入，並顯示 `既有內容不同，拒絕覆蓋：<檔名>`。
- 目標路徑含有符號連結（指向別處的捷徑檔），或超出目標專案範圍：拒絕寫入。
- 目標專案就是本 Repo：拒絕同步。

同步工具不會覆寫各專案自己的 `AGENTS.md`。
不要在其他專案直接修改快照；要改規則，請回到本 Repo 修改。

### 5. 新專案一鍵繼承

在本 Repo 執行：

```sh
node scripts/init-consumer.mjs --target <新專案完整路徑> --name '產品名稱' --prefix CM
```

先同步快照，再建立 AI 入口、進度、踩過的坑、允許清單與忽略檔。看到「已建立／已存在略過」清單代表完成；檔案已存在一律不動，也不建立或覆寫產品 README。既有 .gitignore 請自行確認包含 .env 與 .local/。

**會被擋下的情況：** 目標是本 Repo、包含 `..` 的越界路徑或專案符號連結；快照已被自行修改也會整批拒絕同步。系統的暫存目錄別名可使用。

### 6. 提交前掃描與 CI 護欄

同步後會有 `.github/workflows/standard-guard.yml`、`scripts/scan-private.mjs` 與 `.gitleaks.toml`。在引用專案執行：

```sh
node scripts/scan-private.mjs --staged
node scripts/scan-private.mjs --range <base>..<head>
```

只掃已暫存或指定範圍的新增／修改行；結束碼 0 代表未命中，1 代表命中，2 代表操作錯誤。公開 IPv4 與 Email 必定檢查；私人／文件保留網段、範例與 GitHub noreply 信箱依規則排除。測試只用 example.test、198.51.100.0/24、203.0.113.0/24 等保留值，需命中時動態組字串。

`.standard-allowlist` 每行一個刻意公開的完整 IPv4 或 Email，可加 `#` 註解；私人清單以完整項目相符放行。放行只影響個資掃描，不影響 gitleaks。`PRIVATE_DENYLIST` 每行一個私人比對字串、不分大小寫，請放在 GitHub Secret，不能寫進 Repo。未設定會顯示「未設定私人比對清單，只做一般規則」，照常檢查。

PR 與 push 到 develop/main 時，CI 會檢查快照、掃描本次 commit 的密鑰，再掃本次 diff 的個資；新分支首次推送以空樹比對個資，密鑰掃描該分支所有可達 commit。gitleaks 固定 8.24.2，在 ubuntu-latest 上下載 linux_x64 版本，先以 workflow 內固定的 SHA-256（取自官方 checksums.txt）驗證後才解壓執行。GitHub 上尚未實跑，第一個導入的專案 PR 會是第一次實跑。

**規範快照不掃描：** 鎖定檔列出的快照檔（例如 `docs/engineering.md`）與 `workspace-packages/engineering-standard/` 由 `check-standard.mjs` 以雜湊驗證與規範一致，個資掃描會略過；`.gitleaks.toml` 沿用 gitleaks 預設規則，只略過 vendor 目錄（`standard.json` 的雜湊會被誤判為 API 金鑰）。`.standard-allowlist` 與專案自己的檔案照常掃描。字串常值中以引號包住的 Email（例如 `'a@b.c'`）會先去掉引號再比對允許清單。

**會被擋下的情況：** 密鑰／個資命中、下載或雜湊驗證失敗、Git 範圍錯誤、快照偏離。掃描命中只印檔名、行號與規則名稱，gitleaks 原始輸出不送進 CI log；不代表完整資安保證。PR 來自 fork 時通常無私人 Secret，仍執行一般規則。

### 7. 共用踩過的坑與版本提醒

每個 Repo 在 `docs/known-issues.md` 以「狀況、原因、正確做法、狀態」四欄維護經驗，AGENTS.md 連到它。任務開始先讀、結束前補充本人糾正與會再發生的坑，經本人審查合併後所有 AI 共用；缺少檔案或入口會提醒，不失敗。

```sh
node scripts/check-standard.mjs
node scripts/check-standard.mjs --strict
```

除了一致性檢查，會依序從 `AGENTCRAFT_STANDARD_DIR` 指定目錄，或專案旁的 `../engineering-standard`、`../agentcraft-engineering-standard` 讀取 standard.json。工作空間採多個產品與規範 Repo 並排；使用獨立 worktree、不同配置時請設定環境變數。只讀本機資料，不連網，也不把 vendored 快照當成最新來源。

看到「已是最新」代表版本相同；「目前 …，最新 …，落後」預設只提醒，`--strict` 才會擋下落後版本。找不到來源顯示「無法取得最新版本（未比對）」，即使 strict 也不會因此失敗。本機來源可能尚未發布，請依人工審查結果決定何時同步。

### 8. 試跑本機埠號範例

需要 Node.js 22.9 以上。在 `examples/local-port/` 資料夾執行：

```sh
node --env-file=.env.example --env-file-if-exists=.env config.mjs
```

畫面會印出一行 JSON（結構化資料），包含 `"appPort":8160` 與 `"apiPort":8161` 等推算出的網址設定，就代表成功。
還沒建立 `.env` 時，前面會多一行 `.env not found. Continuing without it.`，這是正常提示。
如果另外建立 `.env` 或在指令前設定 `APP_PORT`，會覆蓋範例值。

**會被擋下的情況：** 埠號不是 1～65535 的整數，或前後端埠號相同，會直接顯示錯誤並停止。
這個範例只是沿用 8160 作示範；正式分配以 `docs/deployment/local-port-environment.md` 的埠號表為準：8160／8161 已分配給 CookMotion、8170 給 LifeKeep，新專案從 8180 起登記。

### 9. 彙整實作 AI 的派工用量

在本 Repo 執行（`<派工紀錄資料夾>` 換成存放派工紀錄的資料夾）：

```sh
node scripts/agent-usage.mjs --dir <派工紀錄資料夾>
```

畫面會印出一張表，依派工模式（A／B／C）列出完成次數，以及未快取輸入、輸出、指令次數等中位數、快取率與樣本是否足夠。加上 `--json` 改為輸出結構化資料；加上 `--include-archive` 會一併計入紀錄資料夾內 `archive-limit/` 的封存紀錄。只讀取 `<名稱>.jsonl` 與同名的 `<名稱>-prompt.md`，不輸出指令內容與檔案內容。怎麼解讀數字（例如樣本少於 5 筆標「樣本不足」）見 `docs/engineering.md` 的派工預算段落。

---

## 三、目前狀態與限制

- 目前版本以 `standard.json` 的 `version` 為準，各版本內容見 `CHANGELOG.md`；0.2.0 起的各版本都標示「待審」、還沒發布，Repo 內沒有任何 Tag。
- PR 檢查只看格式，不判斷測試證據的真假。
- 架構靜態檢查目前只有 PHP；其他語言的工具尚未導入。
- 自動版本標記只有規劃文件，還沒有對應的自動化流程。
- 本 Repo 已改為公開。私人時期分支保護（防止直接改主線的設定）受帳號方案限制而未啟用（`docs/ai/STD-S003.md`）；公開後是否啟用由本人決定，本文不代表已啟用。
- 升版不會自動套用到其他專案；各專案要自行同步並驗證。

---

## 四、給開發者：技術組成與設計重點

### 技術組成

| 用途 | 使用技術 |
| --- | --- |
| 規則本文 | Markdown |
| 檢查與同步工具 | Node.js 22 以上，只用內建模組（`node:test`、`node:crypto` 等），沒有第三方套件 |
| PHP 架構邊界檢查 | PHP 8.4 |
| 內容指紋 | SHA-256 |
| 自動檢查 | GitHub Actions |

### 設計重點

| 要解決的問題 | 做法 | 相關檔案 |
| --- | --- | --- |
| 版本號相同、內容卻不同 | 每個受管檔案的 SHA-256 都登記在版本清單；內容改了沒更新清單，檢查就失敗。雜湊只用來發現不一致，不是數位簽章 | `standard.json`、`scripts/check.mjs` |
| 其他專案的 CI 不應依賴即時讀取本 Repo（本 Repo 早期為私人，對方無法存取；公開後也要避免規則被動態改動） | 同步時把規則複製進對方專案並寫入鎖定檔，對方只核對自己的快照 | `scripts/sync-consumer.mjs`、`consumer/check-standard.mjs` |
| 同步時蓋掉別人的修改 | 先全部檢查、再寫入；任一檔案已偏離舊版指紋或路徑含符號連結，就整批拒絕 | `scripts/sync-consumer.mjs`、`tests/consumer.test.mjs` |
| PR 格式靠人工檢查容易漏 | 自動檢查標題格式、五段順序、使用者故事開頭、未填的占位文字與任務編號一致 | `scripts/policy.mjs`、`tests/policy.test.mjs` |
| 不同 AI 工具各讀一套規則 | 各工具入口檔內容相同，只指向 `AGENTS.md` 與核心規範 | `CLAUDE.md`、`GEMINI.md`、`.github/copilot-instructions.md` |
| 架構檢查不能執行受檢查的程式 | PHP 工具只解析程式碼的語法單元（token），檢查分層邊界與循環依賴，不載入受檢查的程式 | `quality/php-architecture.php`、`tests/architecture.test.mjs` |

---

## 五、驗證與測試

| 指令 | 檢查什麼 |
| --- | --- |
| `npm run check` | 核對版本清單內所有檔案的內容指紋，再執行全部測試；需要 Node.js 22 以上與 PHP 8.4；YAML 結構測試使用 Ruby 標準函式庫，缺少時會標示略過 |
| `npm test` | 只執行測試（`node --test`） |

自動檢查：`.github/workflows/check.yml` 會在 PR，以及推送到 `feat/**`、`fix/**`、`docs/**`、`chore/**`、`develop` 分支時執行 `npm run check`。

**README 也受版本清單管理：** 修改本檔後，要同步更新 `standard.json` 中 `README.md` 的雜湊，否則 `npm run check` 會失敗。

---

## 六、開發方式與詳細紀錄

本專案由 AI Agent 協作開發，每次修改都經過本人檢查內容與檢查結果後才合併。

- 各任務的原始操作說明：[開發紀錄](docs/development-log.md)
- 每項任務的交接紀錄：[docs/ai/](docs/ai/)
- 專案進度：[docs/progress.md](docs/progress.md)
- 版本變更：[CHANGELOG.md](CHANGELOG.md)
